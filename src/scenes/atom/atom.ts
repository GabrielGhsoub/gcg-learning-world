/** Inside an atom: build any atom or ion from elements 1 to 20 and watch every representation update together. */
import * as THREE from 'three';
import type { SceneContext, ScienceScene } from '../types';
import { OrbitRig } from '../rig';
import { disposeScene, brandBackground } from '../voxels';
import { ELEMENTS, SPECIAL, BUILDS, QUIZ, shells, ionSymbol, groupHint, isotope, SHELL_CAP } from './data';
import { progress, badgeName } from '../../core/progress';
import { tr, count } from '../../core/i18n';
import { ATOM_BUILDS, ATOM_ELEMENTS_NEEDED } from '../../core/ids';
import { settings } from '../../core/settings';
import { mulberry32 } from '../../core/util';
import { glowSprite } from '../../hub/props';
import { el, announce, gameHasFocus } from '../../ui/dom';
import { ICON } from '../../ui/icons';
import { mountQuiz } from '../../ui/quiz';
import { goalHtml } from '../../ui/panel';
import { toast } from '../../ui/toast';

const MAX_P = 20;
const MAX_N = 30;
const MAX_E = 20;
const SHELL_R = [3.4, 5.2, 7.0, 8.8];
const NUC = 0.55; // spacing of nucleon cubes
const SHELL_NAMES = SHELL_R.map((_, i) => tr(`Shell ${i + 1}:`, `Couche ${i + 1} :`));

/**
 * Where each nucleon sits, in the order they fill the nucleus. Each new one goes a little further
 * out (so the volume grows with the count) in a well-spread direction (golden-angle spiral),
 * which keeps any nucleus round. Each cube gets a small tilt so it reads as a pile, not a brick.
 */
const SLOTS: THREE.Vector3[] = [];
const TILTS: THREE.Quaternion[] = [];
(() => {
  const rand = mulberry32(7);
  const e = new THREE.Euler();
  for (let i = 0; i < MAX_P + MAX_N; i++) {
    const r = i === 0 ? 0 : Math.cbrt((3 * (i + 0.5)) / (4 * Math.PI)) * 1.08;
    const y = 1 - 2 * ((i * 0.6180339887) % 1);
    const a = i * 2.399963;
    const s = Math.sqrt(Math.max(0, 1 - y * y));
    SLOTS.push(new THREE.Vector3(Math.cos(a) * s * r, y * r, Math.sin(a) * s * r));
    e.set((rand() - 0.5) * 0.5, (rand() - 0.5) * 0.5, (rand() - 0.5) * 0.5);
    TILTS.push(new THREE.Quaternion().setFromEuler(e));
  }
})();
/** The slots in "farthest point first" order: taking every other one gives a spread-out half, which mixes protons and neutrons. */
const MIX: number[] = (() => {
  const left = SLOTS.map((_, i) => i);
  const out = [left.shift()!];
  const near = SLOTS.map((v) => v.distanceToSquared(SLOTS[0]));
  while (left.length) {
    let bi = 0;
    for (let k = 1; k < left.length; k++) if (near[left[k]] > near[left[bi]]) bi = k;
    const [pick] = left.splice(bi, 1);
    out.push(pick);
    for (const i of left) near[i] = Math.min(near[i], SLOTS[i].distanceToSquared(SLOTS[pick]));
  }
  return out;
})();

export default function createAtom(ctx: SceneContext): ScienceScene {
  const scene = new THREE.Scene();
  scene.background = brandBackground();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 500);
  const rig = new OrbitRig(camera);
  rig.minRadius = 4;
  rig.maxRadius = 60;
  rig.autoRotate = 0;

  scene.add(new THREE.HemisphereLight(0xdfe3ff, 0x2a2a8c, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(5, 8, 10);
  scene.add(key);

  // Nucleus: one instanced mesh of cubes, gold protons and lavender-grey neutrons.
  const nucGeo = new THREE.BoxGeometry(NUC * 0.92, NUC * 0.92, NUC * 0.92);
  const nucMesh = new THREE.InstancedMesh(nucGeo, new THREE.MeshLambertMaterial(), MAX_P + MAX_N);
  nucMesh.count = 0;
  scene.add(nucMesh);
  const nucGlow = glowSprite(0xfbb61b, 3, 0.35);
  scene.add(nucGlow);

  // Shells and electrons.
  const shellGroup = new THREE.Group();
  scene.add(shellGroup);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x5fd0d3, transparent: true, opacity: 0.35 });
  const rings = SHELL_R.map((r) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 6, 120), ringMat);
    shellGroup.add(m);
    return m;
  });
  const eGeo = new THREE.BoxGeometry(0.34, 0.34, 0.34);
  const eMat = new THREE.MeshBasicMaterial({ color: 0x7fe6ea });
  const electrons: THREE.Group[] = [];
  for (let i = 0; i < MAX_E; i++) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(eGeo, eMat), glowSprite(0x5fd0d3, 1.4, 0.7));
    g.visible = false;
    shellGroup.add(g);
    electrons.push(g);
  }

  // Electron-cloud view: fuzzy shells of points.
  const CLOUD_PER_E = 260;
  const cloudGeo = new THREE.BufferGeometry();
  cloudGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX_E * CLOUD_PER_E * 3), 3));
  const cloud = new THREE.Points(
    cloudGeo,
    new THREE.PointsMaterial({ color: 0x5fd0d3, size: 0.09, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  cloud.visible = false;
  scene.add(cloud);

  // Labels.
  const nucLabel = el('div', { class: 'wlabel' }, tr('Nucleus', 'Noyau'));
  const shellLabels = SHELL_R.map((_, i) => el('div', { class: 'wlabel' }, tr(`Shell ${i + 1}`, `Couche ${i + 1}`)));
  ctx.labels.append(nucLabel, ...shellLabels);

  // ---- State ----
  let p = 0;
  let n = 0;
  let e = 0;
  let model: 'shells' | 'cloud' = 'shells';
  const pop = new Float32Array(MAX_P + MAX_N).fill(1);
  let lastA = 0;
  let time = 0;
  const m4 = new THREE.Matrix4();
  const sc = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const colP = new THREE.Color(0xfbb61b);
  const colN = new THREE.Color(0xc9cce0);

  function layoutNucleus() {
    const A = p + n;
    for (let i = lastA; i < A; i++) pop[i] = settings.reducedMotion ? 1 : 0;
    lastA = A;
    nucMesh.count = A;
    // Spread the protons evenly along a shuffled order of the slots, so they mix with the neutrons.
    const order = MIX.filter((i) => i < A);
    order.forEach((slot, k) => {
      const isP = Math.floor(((k + 1) * p) / A) > Math.floor((k * p) / A);
      nucMesh.setColorAt(slot, isP ? colP : colN);
    });
    if (nucMesh.instanceColor) nucMesh.instanceColor.needsUpdate = true;
    nucGlow.visible = A > 0;
    nucGlow.scale.setScalar(1.6 + Math.cbrt(A) * 1.1);
  }

  function placeNucleons(dt: number) {
    const A = p + n;
    const jiggle = settings.reducedMotion ? 0 : 0.03;
    for (let i = 0; i < A; i++) {
      if (pop[i] < 1) pop[i] = Math.min(1, pop[i] + dt * 5);
      const s = pop[i] < 1 ? 1 - Math.pow(1 - pop[i], 3) : 1;
      const base = SLOTS[i];
      tmp.copy(base).multiplyScalar(NUC);
      if (jiggle) tmp.addScalar(Math.sin(time * 7 + i * 1.7) * jiggle);
      sc.setScalar(s);
      m4.compose(tmp, TILTS[i], sc);
      nucMesh.setMatrixAt(i, m4);
    }
    nucMesh.instanceMatrix.needsUpdate = true;
  }

  function placeElectrons() {
    const sh = shells(e);
    let k = 0;
    const spin = settings.reducedMotion ? 0 : time;
    sh.forEach((count, si) => {
      for (let j = 0; j < count; j++) {
        const a = (j / count) * Math.PI * 2 + spin * (0.9 / (si + 1)) + si * 0.4;
        electrons[k].position.set(Math.cos(a) * SHELL_R[si], Math.sin(a) * SHELL_R[si], 0);
        electrons[k].visible = model === 'shells';
        k++;
      }
    });
    for (; k < MAX_E; k++) electrons[k].visible = false;
    rings.forEach((r, i) => (r.visible = model === 'shells' && i < Math.max(sh.length, 1)));
  }

  function buildCloud() {
    const sh = shells(e);
    const arr = cloudGeo.attributes.position.array as Float32Array;
    let idx = 0;
    let seed = 17;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    sh.forEach((count, si) => {
      for (let j = 0; j < count * CLOUD_PER_E; j++) {
        // Gaussian spread around the shell radius, in every direction.
        const g = Math.sqrt(-2 * Math.log(rnd() + 1e-6)) * Math.cos(2 * Math.PI * rnd());
        const r = Math.max(0.3, SHELL_R[si] + g * (0.55 + si * 0.15));
        const u = rnd() * 2 - 1;
        const a = rnd() * Math.PI * 2;
        const s = Math.sqrt(1 - u * u);
        arr[idx++] = Math.cos(a) * s * r;
        arr[idx++] = u * r;
        arr[idx++] = Math.sin(a) * s * r;
      }
    });
    cloudGeo.setDrawRange(0, idx / 3);
    cloudGeo.attributes.position.needsUpdate = true;
    cloudGeo.computeBoundingSphere();
    cloud.visible = model === 'cloud';
  }

  // ---- Readouts ----
  const elem = () => (p >= 1 ? ELEMENTS[p - 1] : null);
  const A = () => p + n;

  function stability(): { cls: 'ok' | 'warn' | 'bad'; label: string; note: string } {
    const E = elem();
    if (!E) {
      if (n > 0)
        return {
          cls: 'warn',
          label: tr('No element yet', 'Pas encore d’élément'),
          note: tr(
            'Just neutrons. A lone neutron decays in about 15 minutes. Add a proton to make an element.',
            'Seulement des neutrons. Un neutron isolé se désintègre en 15 minutes environ. Ajoutez un proton pour former un élément.',
          ),
        };
      return {
        cls: 'warn',
        label: tr('Empty', 'Vide'),
        note:
          e > 0
            ? tr('Electrons alone are not an atom. Add a proton.', 'Des électrons seuls ne font pas un atome. Ajoutez un proton.')
            : tr('Add a proton to start.', 'Ajoutez un proton pour commencer.'),
      };
    }
    const key = `${E.sym}-${A()}`;
    const iso = isotope(E.name, A());
    if (E.stable.includes(A()))
      return {
        cls: 'ok',
        label: tr('Stable nucleus', 'Noyau stable'),
        note: SPECIAL[key] ?? tr(`${iso} is one of the stable forms ${E.of}.`, `${iso} : l’une des formes stables ${E.of}.`),
      };
    if (SPECIAL[key]) return { cls: 'warn', label: tr('Radioactive', 'Radioactif'), note: SPECIAL[key] };
    const best = E.stable.reduce((a, b) => (Math.abs(b - A()) < Math.abs(a - A()) ? b : a));
    const want = best - p;
    const counts = E.stable.map((m) => m - p).join(tr(' or ', ' ou '));
    return {
      cls: 'bad',
      label: tr('Unstable nucleus', 'Noyau instable'),
      note: tr(
        `This nucleus would fall apart or decay. Stable forms ${E.of} have ${counts} neutrons: try ${want}.`,
        `Ce noyau se briserait ou se désintégrerait. Les formes stables ${E.of} ont ${counts} neutrons : essayez ${want}.`,
      ),
    };
  }

  function chargeText() {
    const qn = p - e;
    if (p === 0) return '';
    if (qn === 0) return tr('Neutral atom: protons = electrons.', 'Atome neutre : protons = électrons.');
    return qn > 0
      ? tr(
          `Positive ion (cation): ${qn} more proton${qn > 1 ? 's' : ''} than electrons, charge ${qn}+.`,
          `Ion positif (cation) : ${qn} proton${qn > 1 ? 's' : ''} de plus que d’électrons, charge ${qn}+.`,
        )
      : tr(
          `Negative ion (anion): ${-qn} more electron${qn < -1 ? 's' : ''} than protons, charge ${-qn}−.`,
          `Ion négatif (anion) : ${-qn} électron${qn < -1 ? 's' : ''} de plus que de protons, charge ${-qn}−.`,
        );
  }

  let tileEl: HTMLElement;
  let readEl: HTMLElement;
  let ptEl: HTMLElement;
  let countEls: Record<'p' | 'n' | 'e', HTMLOutputElement> = {} as never;
  let btns: Record<string, HTMLButtonElement> = {};
  let buildsEl: HTMLElement;

  function render() {
    const E = elem();
    const qn = p - e;
    if (tileEl) {
      if (E) {
        tileEl.className = 'el-tile';
        tileEl.innerHTML = `<span class="z">${p}</span><span class="a">${A()}</span><span class="sym">${ionSymbol(E.sym, qn)}</span><span class="nm">${E.name}</span>`;
      } else {
        tileEl.className = 'el-tile empty';
        tileEl.innerHTML = `<span class="sym">?</span><span class="nm">${tr('no element', 'aucun élément')}</span>`;
      }
    }
    if (readEl) {
      const st = stability();
      const sh = shells(e);
      readEl.innerHTML = `
        <div class="big">${E ? `<span class="nuc"><sup>${A()}</sup><sub>${p}</sub></span>${ionSymbol(E.sym, qn)}` : '?'}</div>
        <div>${E ? isotope(E.name, A()) : tr('Add protons to choose an element', 'Ajoutez des protons pour choisir un élément')}</div>
        <div><span class="status-pill ${st.cls}">${st.label}</span></div>
        <div class="small muted">Z = ${count(p, 'proton', 'protons', 'proton', 'protons')} · A = ${A()} · N = ${count(n, 'neutron', 'neutrons', 'neutron', 'neutrons')}</div>`;
      const info = document.getElementById('atom-info');
      if (info)
        info.innerHTML = `<p class="small">${st.note}</p>
          ${E ? `<p class="small">${chargeText()}</p>` : ''}
          <p class="small"><b class="ui">${tr('Electron shells:', 'Couches électroniques :')}</b> ${sh.length ? sh.join(', ') : tr('none', 'aucune')}${
            e > 0 && p === e ? ` (${tr(`${sh[sh.length - 1]} in the outer shell`, `${sh[sh.length - 1]} sur la couche externe`)})` : ''
          }.${E && p === e ? ` ${groupHint(p)}.` : ''}</p>`;
    }
    if (countEls.p) {
      countEls.p.value = String(p);
      countEls.n.value = String(n);
      countEls.e.value = String(e);
      btns['p-'].disabled = p === 0;
      btns['n-'].disabled = n === 0;
      btns['e-'].disabled = e === 0;
      btns['p+'].disabled = p === MAX_P;
      btns['n+'].disabled = n === MAX_N;
      btns['e+'].disabled = e === MAX_E;
    }
    if (ptEl) {
      ptEl.innerHTML = '';
      const layout: (number | null)[] = [1, null, null, null, null, null, null, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, null, null, null, null, null, null];
      layout.forEach((z) => {
        if (z === null) {
          ptEl.appendChild(el('span', { class: 'gap', 'aria-hidden': 'true' }));
          return;
        }
        const E2 = ELEMENTS[z - 1];
        const found = progress.isFound(`atom:el:${z}`);
        ptEl.appendChild(
          el(
            'span',
            {
              class: `${found ? 'found' : ''} ${z === p ? 'cur' : ''}`,
              title: `${E2.name}${found ? tr(' (built)', ' (construit)') : ''}`,
              'aria-label': `${E2.name}${found ? tr(', built', ', construit') : ''}${z === p ? tr(', current', ', actuel') : ''}`,
            },
            E2.sym,
          ),
        );
      });
    }
  }

  function changed(what: string, silent = false) {
    layoutNucleus();
    placeElectrons();
    if (model === 'cloud') buildCloud();
    // Discoveries and builds (not for the helium atom shown on arrival).
    const E = elem();
    if (!silent && E && p === e && E.stable.includes(A())) {
      if (progress.find(`atom:el:${p}`)) {
        const got = progress.countFound('atom:el:');
        toast({
          title: tr(`New element: ${E.name}`, `Nouvel élément : ${E.name}`),
          body: tr(
            `${isotope(E.name, A())} is stable and neutral. ${got} of ${ATOM_ELEMENTS_NEEDED} for ${badgeName('element-collector')}.`,
            `${isotope(E.name, A())} est stable et neutre. ${got} sur ${ATOM_ELEMENTS_NEEDED} pour le badge ${badgeName('element-collector')}.`,
          ),
          duration: 4000,
        });
      }
    }
    for (const b of BUILDS) {
      if (!silent && p === b.p && n === b.n && e === b.e && progress.complete(`atom:${b.id}`)) {
        toast({ title: tr(`Build complete: ${b.title}`, `Construction réussie : ${b.title}`), body: b.done, icon: ICON.check, duration: 6500 });
        renderBuilds();
      }
    }
    render();
    updateGoal();
    ctx.panel.updateCounts();
    const st = stability();
    if (!silent)
      announce(`${what}. ${E ? `${isotope(E.name, A())}${p !== e ? `, charge ${p - e > 0 ? '+' : ''}${p - e}` : ''}` : tr('No element', 'Aucun élément')}. ${st.label}.`);
  }

  function adjust(kind: 'p' | 'n' | 'e', d: number) {
    if (kind === 'p') p = Math.max(0, Math.min(MAX_P, p + d));
    if (kind === 'n') n = Math.max(0, Math.min(MAX_N, n + d));
    if (kind === 'e') e = Math.max(0, Math.min(MAX_E, e + d));
    if (kind === 'p' || kind === 'n') lastA = Math.min(lastA, p + n);
    const en = kind === 'p' ? 'a proton' : kind === 'n' ? 'a neutron' : 'an electron';
    const fr = kind === 'p' ? 'Un proton' : kind === 'n' ? 'Un neutron' : 'Un électron';
    changed(tr(`${d > 0 ? 'Added' : 'Removed'} ${en}`, `${fr} ${d > 0 ? 'ajouté' : 'retiré'}`));
  }

  function setState(np: number, nn: number, ne: number, silent = false) {
    p = np;
    n = nn;
    e = ne;
    lastA = 0;
    changed(tr('Atom set', 'Atome défini'), silent);
  }

  const offPress = ctx.input.onPress((code, ev) => {
    if (!gameHasFocus()) return;
    const shift = !!ev?.shiftKey;
    if (code === 'KeyP') adjust('p', shift ? -1 : 1);
    if (code === 'KeyN') adjust('n', shift ? -1 : 1);
    if (code === 'KeyE') adjust('e', shift ? -1 : 1);
  });

  const buildsDone = () => ATOM_BUILDS.filter((id) => progress.isDone(`atom:${id}`)).length;
  function updateGoal() {
    const f = progress.countFound('atom:el:');
    const b = buildsDone();
    let html: string;
    const next = tr('Next', 'Ensuite');
    if (p === 0)
      html = goalHtml(
        tr('Start', 'Départ'),
        tr('Add a proton. The number of protons decides the element.', 'Ajoutez un proton. C’est le nombre de protons qui détermine l’élément.'),
      );
    else if (f < ATOM_ELEMENTS_NEEDED && !progress.hasBadge('element-collector'))
      html = goalHtml(
        next,
        tr(
          `Build stable, neutral atoms of different elements (${f}/${ATOM_ELEMENTS_NEEDED}).`,
          `Construisez des atomes stables et neutres d’éléments différents (${f}/${ATOM_ELEMENTS_NEEDED}).`,
        ),
      );
    else if (b < BUILDS.length)
      html = goalHtml(next, tr(`Try the builds in Challenges (${b}/${BUILDS.length}).`, `Essayez les constructions de l’onglet Défis (${b}/${BUILDS.length}).`));
    else if (!progress.hasBadge('atomic-ace'))
      html = goalHtml(next, tr(`Take the quiz to earn ${badgeName('atomic-ace')}.`, `Faites le quiz pour gagner le badge ${badgeName('atomic-ace')}.`));
    else
      html = goalHtml(
        tr('Done', 'Terminé'),
        tr(
          'All three atom badges earned. Press Esc to go back to the island.',
          'Les trois badges de l’atome sont gagnés. Appuyez sur Échap pour revenir à l’île.',
        ),
      );
    ctx.panel.setGoal(html);
  }

  function renderBuilds() {
    if (!buildsEl) return;
    buildsEl.innerHTML = `<p class="muted small">${tr(
      'Use the counters in Build. A challenge completes as soon as your atom matches.',
      'Utilisez les compteurs de l’onglet Construire. Un défi est réussi dès que votre atome correspond.',
    )}</p>`;
    BUILDS.forEach((b, i) => {
      const done = progress.isDone(`atom:${b.id}`);
      const c = el(
        'div',
        { class: `challenge ${done ? 'done' : ''}` },
        `<div class="num">${done ? '✓' : i + 1}</div><div><h4>${b.title}</h4><p>${b.text}</p>${done ? `<div class="feedback ok"><strong>${tr('Done.', 'Réussi.')}</strong> ${b.done}</div>` : ''}</div>`,
      );
      if (!done) {
        const hint = el('button', { class: 'btn btn-sm', type: 'button' }, tr('Show me how many', 'Montrez-moi combien'));
        hint.addEventListener('click', () => {
          const parts = [
            count(b.p, 'proton', 'protons', 'proton', 'protons'),
            count(b.n, 'neutron', 'neutrons', 'neutron', 'neutrons'),
            count(b.e, 'electron', 'electrons', 'électron', 'électrons'),
          ].join(', ');
          hint.replaceWith(el('p', { class: 'small muted' }, tr(`${parts}. Now build it.`, `${parts}. À vous de le construire.`)));
        });
        c.children[1].appendChild(hint);
      }
      buildsEl.appendChild(c);
    });
  }

  ctx.panel.open([
    {
      id: 'build',
      label: tr('Build', 'Construire'),
      count: () => `${Math.min(progress.countFound('atom:el:'), ATOM_ELEMENTS_NEEDED)}/${ATOM_ELEMENTS_NEEDED}`,
      build: (body) => {
        const wrap = el('div', { class: 'el-wrap' });
        tileEl = el('div', { class: 'el-tile empty', 'aria-hidden': 'true' });
        readEl = el('div', { class: 'readout', 'aria-live': 'polite' });
        wrap.append(tileEl, readEl);
        body.appendChild(wrap);
        const counters = el('div', { class: 'counters' });
        const rows: ['p' | 'n' | 'e', string, string, string, string][] = [
          ['p', tr('Protons', 'Protons'), 'proton', tr('Decide the element (Z). Key P', 'Déterminent l’élément (Z). Touche P'), '#fbb61b'],
          ['n', tr('Neutrons', 'Neutrons'), 'neutron', tr('Change the isotope. Key N', 'Changent l’isotope. Touche N'), '#c9cce0'],
          ['e', tr('Electrons', 'Électrons'), tr('electron', 'électron'), tr('Change the charge. Key E', 'Changent la charge. Touche E'), '#7fe6ea'],
        ];
        rows.forEach(([k, name, one, sub, color]) => {
          const row = el('div', { class: 'counter' });
          row.innerHTML = `<span class="dot" style="background:${color}"></span><div><b>${name}</b><small>${sub}</small></div>`;
          const minus = el('button', { type: 'button', 'data-act': `${k}-`, 'aria-label': tr(`Remove one ${one}`, `Retirer un ${one}`) }, '−');
          const out = el('output', { 'aria-label': name }) as HTMLOutputElement;
          const plus = el('button', { type: 'button', 'data-act': `${k}+`, 'aria-label': tr(`Add one ${one}`, `Ajouter un ${one}`) }, '+');
          minus.addEventListener('click', () => adjust(k, -1));
          plus.addEventListener('click', () => adjust(k, 1));
          row.append(minus, out, plus);
          counters.appendChild(row);
          countEls[k] = out;
          btns[`${k}-`] = minus;
          btns[`${k}+`] = plus;
        });
        body.appendChild(counters);
        body.appendChild(el('div', { id: 'atom-info', 'aria-live': 'polite' }));
        const tools = el('div', { class: 'row', style: 'margin:10px 0' });
        const seg = el(
          'div',
          { class: 'seg', role: 'group', 'aria-label': tr('Electron model', 'Modèle des électrons') },
          `<button type="button" aria-pressed="true" data-v="shells">${tr('Shell model', 'Modèle en couches')}</button><button type="button" aria-pressed="false" data-v="cloud">${tr('Electron cloud', 'Nuage électronique')}</button>`,
        );
        seg.querySelectorAll('button').forEach((b) =>
          b.addEventListener('click', () => {
            model = b.dataset.v as 'shells' | 'cloud';
            seg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
            placeElectrons();
            if (model === 'cloud') buildCloud();
            else cloud.visible = false;
            announce(
              model === 'cloud'
                ? tr('Electron cloud: where electrons are likely to be found.', 'Nuage électronique : là où l’on a des chances de trouver les électrons.')
                : tr('Shell model.', 'Modèle en couches.'),
            );
          }),
        );
        const reset = el('button', { class: 'btn btn-sm', type: 'button' }, `${ICON.reset} ${tr('Empty', 'Vider')}`);
        reset.addEventListener('click', () => setState(0, 0, 0));
        tools.append(seg, reset);
        body.appendChild(tools);
        body.appendChild(el('p', { class: 'small muted', style: 'margin:12px 0 0' }, tr('Elements you have built (stable and neutral):', 'Éléments que vous avez construits (stables et neutres) :')));
        ptEl = el('div', { class: 'ptable' });
        body.appendChild(ptEl);
        body.appendChild(
          el(
            'div',
            { class: 'note' },
            tr(
              '<b class="ui">A model, not a photo.</b> Real electrons are not tiny planets on rings: they form fuzzy clouds (orbitals). The shell picture still counts them correctly: 2, then 8, then 8. And the nucleus is drawn far too big: it is 10,000 to 100,000 times smaller than the atom, like a pea in the middle of a stadium, yet holds over 99.9% of the mass.',
              '<b class="ui">Un modèle, pas une photo.</b> Les vrais électrons ne sont pas de petites planètes sur des anneaux : ils forment des nuages flous (les orbitales). Le modèle en couches les compte quand même correctement : 2, puis 8, puis 8. Et le noyau est dessiné bien trop gros : il est 10 000 à 100 000 fois plus petit que l’atome, comme un petit pois au milieu d’un stade, et contient pourtant plus de 99,9 % de la masse.',
            ),
          ),
        );
        render();
      },
    },
    {
      id: 'challenges',
      label: tr('Challenges', 'Défis'),
      count: () => `${buildsDone()}/${BUILDS.length}`,
      build: (body) => {
        buildsEl = body;
        renderBuilds();
      },
    },
    {
      id: 'quiz',
      label: tr('Quiz', 'Quiz'),
      count: () => (progress.hasBadge('atomic-ace') ? '✓' : ''),
      build: (body) =>
        mountQuiz(body, 'atom', QUIZ, () => {
          updateGoal();
          ctx.panel.updateCounts();
        }),
    },
  ]);

  rig.set(new THREE.Vector3(0, 0, 0), 19, 0.35, 1.25);
  // Start with a helium atom so there is something to look at.
  setState(2, 2, 2, true);
  updateGoal();

  function placeLabels() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const show = (node: HTMLElement, pos: THREE.Vector3, on: boolean) => {
      tmp.copy(pos).project(camera);
      const px = (tmp.x * 0.5 + 0.5) * w;
      const py = (-tmp.y * 0.5 + 0.5) * h;
      const vis = on && tmp.z < 1 && ctx.engine.inView(px, py);
      node.style.display = vis ? '' : 'none';
      if (vis) node.style.transform = `translate(${px}px, ${py}px) translate(-50%, -100%)`;
    };
    const r = Math.cbrt(Math.max(A(), 1)) * NUC * 0.9 + 0.5;
    show(nucLabel, tmp.set(0, r, 0).clone(), A() > 0);
    const sh = shells(e);
    shellLabels.forEach((lbl, i) => {
      lbl.textContent = `${SHELL_NAMES[i]} ${sh[i] ?? 0}/${SHELL_CAP[i]}`;
      show(lbl, new THREE.Vector3(SHELL_R[i] * 0.707, SHELL_R[i] * 0.707 + 0.2, 0), model === 'shells' && i < sh.length);
    });
  }

  return {
    scene,
    camera,
    update(dt: number) {
      time += dt;
      placeNucleons(dt);
      placeElectrons();
      if (model === 'cloud' && !settings.reducedMotion) cloud.rotation.y += dt * 0.15;
      rig.update(dt, ctx.input);
      placeLabels();
    },
    dispose() {
      offPress();
      disposeScene(scene);
    },
  };
}
