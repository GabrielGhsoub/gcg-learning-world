/** The Solar System: voxel planets lit by the Sun, fly-to, gravity tools, Kepler check, challenges and quiz. */
import * as THREE from 'three';
import type { SceneContext, ScienceScene } from '../types';
import { OrbitRig } from '../rig';
import { sphereShell, instanced, starfield, disposeScene, brandBackground, roundLambert } from '../voxels';
import { BODIES, EARTH_G, DROP_H, QUIZ, type Body } from './data';
import { progress, badgeName } from '../../core/progress';
import { tr } from '../../core/i18n';
import { PLANET_IDS, SOLAR_CHALLENGES } from '../../core/ids';
import { settings } from '../../core/settings';
import { fmt, clamp } from '../../core/util';
import { glowSprite } from '../../hub/props';
import { el, announce } from '../../ui/dom';
import { ICON } from '../../ui/icons';
import { mountQuiz } from '../../ui/quiz';
import { goalHtml } from '../../ui/panel';
import { toast } from '../../ui/toast';

const SUN_R = 7;
const KEPLER_TITLE = tr('Kepler’s third law', 'Troisième loi de Kepler');
const YEAR_SECONDS = 40;

interface BodyObj {
  body: Body;
  group: THREE.Group;
  spinner: THREE.Object3D;
  visR: number;
  trueScale: number;
  orbitR: number;
  angle0: number;
  label: HTMLElement;
}

export default function createSolar(ctx: SceneContext): ScienceScene {
  const scene = new THREE.Scene();
  scene.background = brandBackground();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 2000);
  const rig = new OrbitRig(camera);
  rig.minRadius = 0.6;
  rig.maxRadius = 260;
  rig.autoRotate = 0.03;

  scene.add(starfield(1800, 800));
  scene.add(new THREE.AmbientLight(0x6a6ac8, 0.55));
  const sunLight = new THREE.PointLight(0xfff1d6, 3.6, 0, 0);
  scene.add(sunLight);

  const objs: BodyObj[] = [];
  const orbitMat = new THREE.LineBasicMaterial({ color: 0xba9d6c, transparent: true, opacity: 0.28 });
  let earthObj: BodyObj | null = null;

  for (const body of BODIES) {
    const isSun = body.id === 'sun';
    const visR = isSun ? SUN_R : Math.sqrt(body.diameterKm / 12756);
    const n = isSun ? 14 : clamp(Math.round(visR / 0.17), 6, 14);
    const size = visR / n;
    const vox = sphereShell(n, body.color);
    const mat = isSun ? new THREE.MeshBasicMaterial() : roundLambert();
    const mesh = instanced(vox, size, mat);
    const group = new THREE.Group();
    const tilt = new THREE.Group();
    tilt.rotation.z = THREE.MathUtils.degToRad(Math.min(body.tiltDeg, 180));
    const spinner = new THREE.Group();
    spinner.add(mesh);
    tilt.add(spinner);
    group.add(tilt);
    if (body.id === 'saturn') tilt.add(saturnRings(visR));
    if (isSun) {
      group.add(glowSprite(0xfbb61b, SUN_R * 5, 0.55), glowSprite(0xffe08a, SUN_R * 2.8, 0.6));
    }
    const orbitR = body.au ? 10 + 18 * Math.sqrt(body.au) : body.id === 'moon' ? 2.1 : 0;
    const trueR = (body.diameterKm / BODIES[0].diameterKm) * SUN_R;
    const label = el('div', { class: 'wlabel' }, body.short);
    ctx.labels.appendChild(label);
    const o: BodyObj = { body, group, spinner, visR, trueScale: isSun ? 1 : trueR / visR, orbitR, angle0: (body.order ?? 3) * 2.399, label };
    objs.push(o);
    if (body.id === 'earth') earthObj = o;
    if (body.au) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 128; i++) {
        const a = (i / 128) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * orbitR, 0, Math.sin(a) * orbitR));
      }
      scene.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), orbitMat));
    }
    scene.add(group);
  }

  // ---- State ----
  let simTime = 0;
  let playing = !settings.reducedMotion;
  let trueSizes = false;
  let sizeK = 0; // 0 squeezed, 1 true
  let selected: BodyObj | null = null;
  let mass = 60;
  const tmpV = new THREE.Vector3();

  const effR = (o: BodyObj) => o.visR * (1 + (o.trueScale - 1) * sizeK);

  function place(o: BodyObj) {
    if (o.body.id === 'sun') return;
    if (o.body.id === 'moon' && earthObj) {
      const a = (simTime / ((o.body.periodDays! / 365.25) * YEAR_SECONDS)) * Math.PI * 2;
      const r = effR(earthObj) + 1.1 + sizeK * -0.4;
      o.group.position.set(earthObj.group.position.x + Math.cos(a) * r, 0, earthObj.group.position.z + Math.sin(a) * r);
      return;
    }
    const a = o.angle0 + (simTime / ((o.body.periodDays! / 365.25) * YEAR_SECONDS)) * Math.PI * 2;
    o.group.position.set(Math.cos(a) * o.orbitR, 0, -Math.sin(a) * o.orbitR);
  }

  function overview() {
    selected = null;
    rig.follow = null;
    rig.flyTo(new THREE.Vector3(0, 0, 0), 175, 0.35, 0.95);
    renderCard();
    updateLabels();
  }

  function select(o: BodyObj, fromUser = true) {
    selected = o;
    rig.follow = () => o.group.position;
    const r = Math.max(effR(o) * 4.2, 1.2);
    // Look from the Sun's side so the planet is mostly lit.
    const p = o.group.position;
    const theta = o.body.id === 'sun' ? rig.theta : Math.atan2(-p.x, -p.z) + 0.75;
    rig.flyTo(null, o.body.id === 'sun' ? 30 : r, theta, 1.2);
    const first = progress.find(`solar:${o.body.id}`);
    if (first && fromUser) announce(tr(`${o.body.name}. First visit.`, `${o.body.name}. Première visite.`));
    renderChips();
    renderCard();
    renderChallenges();
    updateGoal();
    ctx.panel.updateCounts();
  }

  // ---- Picking in screen space ----
  function pickAt(x: number, y: number): BodyObj | null {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const f = h / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    let best: BodyObj | null = null;
    let bestD = Infinity;
    for (const o of objs) {
      tmpV.copy(o.group.position).project(camera);
      if (tmpV.z > 1) continue;
      const sx = (tmpV.x * 0.5 + 0.5) * w;
      const sy = (-tmpV.y * 0.5 + 0.5) * h;
      const dist = camera.position.distanceTo(o.group.position);
      const pr = (effR(o) * f) / dist;
      const d = Math.hypot(sx - x, sy - y);
      if (d < Math.max(pr * 1.15, 18) && dist < bestD) {
        best = o;
        bestD = dist;
      }
    }
    return best;
  }
  const offTap = ctx.input.onTap((x, y) => {
    const o = pickAt(x, y);
    if (o) select(o);
  });
  const offHover = ctx.input.onHover((x, y) => {
    ctx.canvas.style.cursor = pickAt(x, y) ? 'pointer' : '';
  });

  // ---- Labels ----
  function updateLabels() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (const o of objs) {
      tmpV.copy(o.group.position);
      tmpV.y += effR(o) + 0.3;
      tmpV.project(camera);
      const px = (tmpV.x * 0.5 + 0.5) * w;
      const py = (-tmpV.y * 0.5 + 0.5) * h;
      const visible = tmpV.z < 1 && Math.abs(tmpV.x) < 1.1 && Math.abs(tmpV.y) < 1.1 && ctx.engine.inView(px, py);
      // Hide the Moon's label from far away so it doesn't sit on Earth's.
      const tooFar = o.body.id === 'moon' && camera.position.distanceTo(o.group.position) > 40;
      o.label.style.display = visible && !tooFar ? '' : 'none';
      if (visible) o.label.style.transform = `translate(${px}px, ${py}px) translate(-50%, -100%)`;
      o.label.classList.toggle('sel', o === selected);
      o.label.classList.toggle('done', progress.isFound(`solar:${o.body.id}`));
    }
  }

  // ---- Panel ----
  let chipsEl: HTMLElement;
  let cardEl: HTMLElement;
  let playBtn: HTMLButtonElement;
  let chalEl: HTMLElement;

  const planetsFound = () => PLANET_IDS.filter((id) => progress.isFound(`solar:${id}`)).length;
  const chalDone = () => SOLAR_CHALLENGES.filter((id) => progress.isDone(`solar:${id}`)).length;

  function updateGoal() {
    const p = planetsFound();
    const c = chalDone();
    let html: string;
    const next = tr('Next', 'Ensuite');
    if (p < 8)
      html = goalHtml(
        next,
        tr(`Visit all eight planets (${p}/8). Pick one below or tap it.`, `Visitez les huit planètes (${p}/8). Choisissez-en une ci-dessous ou touchez-la.`),
      );
    else if (c < 4) html = goalHtml(next, tr(`Solve the challenges (${c}/4).`, `Réussissez les défis (${c}/4).`));
    else if (!progress.hasBadge('gravity-guru'))
      html = goalHtml(next, tr(`Take the quiz to earn ${badgeName('gravity-guru')}.`, `Faites le quiz pour gagner le badge ${badgeName('gravity-guru')}.`));
    else
      html = goalHtml(
        tr('Done', 'Terminé'),
        tr(
          'All three Solar System badges earned. Press Esc to go back to the island.',
          'Les trois badges du Système solaire sont gagnés. Appuyez sur Échap pour revenir à l’île.',
        ),
      );
    ctx.panel.setGoal(html);
  }

  function renderChips() {
    if (!chipsEl) return;
    chipsEl.innerHTML = '';
    for (const o of objs) {
      const b = el(
        'button',
        { class: `chip ${progress.isFound(`solar:${o.body.id}`) ? 'found' : ''}`, type: 'button', 'aria-pressed': String(o === selected), 'data-body': o.body.id },
        `<span class="dot" style="background:${o.body.dot}"></span>${o.body.short}`,
      );
      b.addEventListener('click', () => select(o));
      chipsEl.appendChild(b);
    }
  }

  function renderCard() {
    if (!cardEl) return;
    if (!selected) {
      cardEl.innerHTML = `<div class="card"><h3>${tr('Pick a world', 'Choisissez un astre')}</h3><p class="muted">${tr(
        'Choose one above, or tap it in space. The camera flies there and shows its numbers. Turn with the arrow keys or by dragging; zoom with + and −.',
        'Choisissez-en un ci-dessus, ou touchez-le dans l’espace. La caméra s’y rend et affiche ses données. Tournez avec les flèches ou en glissant ; zoomez avec + et −.',
      )}</p></div>`;
      return;
    }
    const b = selected.body;
    const rel = b.diameterKm / 12756;
    const gRel = b.gravity / EARTH_G;
    const years = b.periodDays ? b.periodDays / 365.25 : 0;
    const xEarth = tr('× Earth', '× la Terre');
    const stats: [string, string, string][] = [
      [tr('Diameter', 'Diamètre'), `${fmt(b.diameterKm)} km`, `${rel >= 10 ? fmt(rel, 0) : fmt(rel, 2)} ${xEarth}`],
      [tr('Surface gravity', 'Pesanteur à la surface'), `${fmt(b.gravity, 1)} m/s²`, `${fmt(gRel, 2)} ${xEarth}`],
    ];
    if (b.au) stats.push([tr('From the Sun', 'Distance au Soleil'), `${fmt(b.au, 3)} ${tr('AU', 'UA')}`, `${fmt(b.au * 149.6, 0)} ${tr('million km', 'millions de km')}`]);
    if (b.id === 'moon') stats.push([tr('From Earth', 'Distance à la Terre'), tr('384,400 km', '384 400 km'), tr('about 30 Earths', 'environ 30 Terres')]);
    if (b.periodDays)
      stats.push([
        b.id === 'moon' ? tr('One orbit', 'Une orbite') : tr('Year', 'Année'),
        years >= 2 ? `${fmt(years, 1)} ${tr('Earth years', 'années terrestres')}` : `${fmt(b.periodDays, 1)} ${tr('days', 'jours')}`,
        b.id === 'moon' ? tr('round Earth', 'autour de la Terre') : '',
      ]);
    stats.push([
      b.id === 'sun' ? tr('Spins once in', 'Un tour sur lui-même en') : tr('Day', 'Jour'),
      b.dayHours > 72 ? `${fmt(b.dayHours / 24, 0)} ${tr('Earth days', 'jours terrestres')}` : `${fmt(b.dayHours, 1)} ${tr('hours', 'heures')}`,
      b.retro ? tr('spins backwards', 'tourne à l’envers') : '',
    ]);
    stats.push([b.id === 'sun' ? tr('Surface', 'Surface') : tr('Mean temperature', 'Température moyenne'), `${fmt(b.tempC)} °C`, '']);
    if (b.moons) stats.push([tr('Known moons', 'Lunes connues'), b.moons, b.moons.includes('+') ? tr('still rising', 'en hausse') : '']);

    const kepler =
      b.au && b.periodDays
        ? `<p class="small" style="margin-top:10px">${tr(
            `<b class="ui">Kepler check:</b> a³ = ${fmt(b.au ** 3, 2)} and T² = ${fmt(years ** 2, 2)} <span class="muted">(a in AU, T in years). They match: T² = a³.</span>`,
            `<b class="ui">Vérification de Kepler :</b> a³ = ${fmt(b.au ** 3, 2)} et T² = ${fmt(years ** 2, 2)} <span class="muted">(a en UA, T en années). Les deux valeurs concordent : T² = a³.</span>`,
          )}</p>`
        : '';
    const kind = b.kind === 'Star' ? tr('Star', 'Étoile') : b.kind === 'Planet' ? tr('Planet', 'Planète') : tr('Moon', 'Satellite');

    cardEl.innerHTML = `<div class="card">
      <h3>${b.name}<span class="tag">${kind}${b.order ? ` ${b.order}` : ''}</span></h3>
      <p>${b.fact}</p>
      <div class="stats">${stats.map(([k, v, e]) => `<div class="stat"><small>${k}</small><b>${v}</b>${e ? `<em>${e}</em>` : ''}</div>`).join('')}</div>
      ${kepler}
    </div>
    <div class="card">
      <h3 style="font-size:1rem">${tr('Your weight here', 'Votre poids ici')}</h3>
      <div class="range-row"><label for="mass" class="small">${tr('Mass', 'Masse')}</label><input id="mass" type="range" min="30" max="120" step="1" value="${mass}"><output for="mass" class="ui" id="mass-out">${mass} kg</output></div>
      <p class="small" id="weight-out"></p>
    </div>
    <div class="card">
      <h3 style="font-size:1rem">${tr(`Drop a ball from ${DROP_H} m`, `Lâchez une balle de ${DROP_H} m de haut`)}</h3>
      <p class="small" id="drop-out"></p>
      <button class="btn btn-sm" type="button" id="drop-btn">${ICON.play} ${tr('Drop it', 'Lâcher')}</button>
      <canvas class="drop-canvas" id="drop-canvas" width="600" height="240" aria-hidden="true"></canvas>
    </div>`;
    const massIn = cardEl.querySelector<HTMLInputElement>('#mass')!;
    const upd = () => {
      mass = Number(massIn.value);
      cardEl.querySelector('#mass-out')!.textContent = `${mass} kg`;
      const W = mass * b.gravity;
      cardEl.querySelector('#weight-out')!.innerHTML = tr(
        `<span class="eq">W = m·g = ${mass} × ${fmt(b.gravity, 1)} = ${fmt(W)} N</span><br>On Earth: ${fmt(mass * EARTH_G)} N. Here it would feel like carrying <b>${fmt(W / EARTH_G)} kg</b> on Earth. Your mass is still ${mass} kg.`,
        `<span class="eq">P = m·g = ${mass} × ${fmt(b.gravity, 1)} = ${fmt(W)} N</span><br>Sur Terre : ${fmt(mass * EARTH_G)} N. Ici, vous auriez l’impression de porter <b>${fmt(W / EARTH_G)} kg</b> sur Terre. Votre masse reste ${mass} kg.`,
      );
    };
    massIn.addEventListener('input', upd);
    upd();
    const t = Math.sqrt((2 * DROP_H) / b.gravity);
    const tE = Math.sqrt((2 * DROP_H) / EARTH_G);
    cardEl.querySelector('#drop-out')!.innerHTML = `<span class="eq">t = √(2h/g) = √(2 × ${DROP_H} ÷ ${fmt(b.gravity, 1)}) = ${fmt(t, 2)} s</span><br>${tr(
      `On Earth it takes ${fmt(tE, 2)} s.`,
      `Sur Terre, il faut ${fmt(tE, 2)} s.`,
    )}`;
    const canvas = cardEl.querySelector<HTMLCanvasElement>('#drop-canvas')!;
    drawDrop(canvas, b, 0);
    cardEl.querySelector('#drop-btn')!.addEventListener('click', () => animateDrop(canvas, b));
  }

  let dropRaf = 0;
  function drawDrop(c: HTMLCanvasElement, b: Body, time: number) {
    const g = c.getContext('2d')!;
    const W = c.width;
    const H = c.height;
    g.clearRect(0, 0, W, H);
    const top = 30;
    const floor = H - 24;
    const lanes: [string, number, string][] = [
      [tr('Earth', 'Terre'), EARTH_G, '#5fd0d3'],
      [b.short, b.gravity, b.dot],
    ];
    lanes.forEach(([name, gv, col], i) => {
      const x = W * (0.3 + i * 0.4);
      const tEnd = Math.sqrt((2 * DROP_H) / gv);
      const tt = Math.min(time, tEnd);
      const fall = 0.5 * gv * tt * tt;
      const y = top + (fall / DROP_H) * (floor - top - 14);
      g.fillStyle = 'rgba(255,255,255,0.12)';
      g.fillRect(x - 40, floor, 80, 4);
      g.beginPath();
      g.arc(x, y, 14, 0, Math.PI * 2);
      g.fillStyle = col;
      g.fill();
      g.fillStyle = '#e6e8f4';
      g.font = '700 22px "Nunito Sans", sans-serif';
      g.textAlign = 'center';
      g.fillText(name, x, 22);
      g.font = '700 20px "Nunito Sans", sans-serif';
      g.fillStyle = time >= tEnd ? '#4fd18b' : '#b3b8da';
      g.fillText(`${fmt(tt, 2)} s`, x + 74, Math.min(y + 6, floor));
    });
  }
  function animateDrop(c: HTMLCanvasElement, b: Body) {
    cancelAnimationFrame(dropRaf);
    const tMax = Math.max(Math.sqrt((2 * DROP_H) / EARTH_G), Math.sqrt((2 * DROP_H) / b.gravity));
    if (settings.reducedMotion) {
      drawDrop(c, b, tMax);
      return;
    }
    const start = performance.now();
    const step = () => {
      const t = (performance.now() - start) / 1000;
      drawDrop(c, b, t);
      if (t < tMax + 0.05 && c.isConnected) dropRaf = requestAnimationFrame(step);
    };
    step();
  }

  // ---- Challenges ----
  interface FindChallenge {
    id: (typeof SOLAR_CHALLENGES)[number];
    title: string;
    text: string;
    accept: string[];
    right: string;
    wrong: (picked: Body) => string;
  }
  const finds: FindChallenge[] = [
    {
      id: 'weigh',
      title: tr('Mystery weigh-in', 'Pesée mystère'),
      text: tr(
        'A 60 kg student stands on a scale and it reads 222 N. Which world are they on? Fly there, then check.',
        'Un élève de 60 kg monte sur une balance qui indique 222 N. Sur quel astre se trouve-t-il ? Allez-y, puis vérifiez.',
      ),
      accept: ['mercury', 'mars'],
      right: tr(
        'Yes: g = W ÷ m = 222 ÷ 60 = 3.7 m/s². Mercury and Mars both have g = 3.7 m/s²: Mars is wider but less dense.',
        'Oui : g = P ÷ m = 222 ÷ 60 = 3,7 m/s². Mercure et Mars ont toutes deux g = 3,7 m/s² : Mars est plus large mais moins dense.',
      ),
      wrong: (p) =>
        tr(
          `Not there: ${p.at}, 60 kg weighs ${fmt(60 * p.gravity)} N. Work out g = W ÷ m first.`,
          `Pas ici : ${p.at}, 60 kg pèsent ${fmt(60 * p.gravity)} N. Calculez d’abord g = P ÷ m.`,
        ),
    },
    {
      id: 'drop',
      title: tr('Slow fall', 'Chute lente'),
      text: tr('A ball dropped from 2 m takes 1.58 s to land. Where are you?', 'Une balle lâchée de 2 m met 1,58 s à toucher le sol. Où êtes-vous ?'),
      accept: ['moon'],
      right: tr('Right: g = 2h ÷ t² = 4 ÷ 1.58² ≈ 1.6 m/s², the Moon.', 'Exact : g = 2h ÷ t² = 4 ÷ 1,58² ≈ 1,6 m/s², c’est la Lune.'),
      wrong: (p) =>
        tr(
          `Not quite: there it would take ${fmt(Math.sqrt(4 / p.gravity), 2)} s. Rearrange t = √(2h/g) to get g = 2h ÷ t².`,
          `Pas tout à fait : là-bas, il faudrait ${fmt(Math.sqrt(4 / p.gravity), 2)} s. Transformez t = √(2h/g) pour obtenir g = 2h ÷ t².`,
        ),
    },
    {
      id: 'longday',
      title: tr('A day longer than a year', 'Un jour plus long qu’une année'),
      text: tr(
        'On one planet, a day (sunrise to sunrise) lasts longer than its year. Find it.',
        'Sur une planète, un jour (d’un lever de Soleil au suivant) dure plus longtemps que son année. Trouvez-la.',
      ),
      accept: ['mercury'],
      right: tr(
        'Yes: Mercury’s day is 176 Earth days and its year only 88. Venus is close, but its day (117 days) is still shorter than its year (225 days).',
        'Oui : sur Mercure, le jour dure 176 jours terrestres et l’année seulement 88. Vénus n’en est pas loin, mais son jour (117 jours) reste plus court que son année (225 jours).',
      ),
      wrong: (p) => {
        const days = tr('days', 'jours');
        const day = p.dayHours > 72 ? `${fmt(p.dayHours / 24)} ${days}` : `${fmt(p.dayHours, 1)} ${tr('hours', 'heures')}`;
        const year = p.periodDays ? `${fmt(p.periodDays)} ${days}` : tr('n/a', 'sans objet');
        return tr(
          `${p.short}: day ${day}, year ${year}. Compare the two in each card.`,
          `${p.short} : jour ${day}, année ${year}. Comparez les deux dans chaque fiche.`,
        );
      },
    },
  ];

  function renderChallenges() {
    if (!chalEl) return;
    chalEl.innerHTML = `<p class="muted small">${tr(
      'Use the numbers in the Explore cards. For the first three, fly to your answer and press Check.',
      'Servez-vous des données des fiches de l’onglet Explorer. Pour les trois premiers, allez sur votre réponse et appuyez sur Vérifier.',
    )}</p>`;
    finds.forEach((c, i) => {
      const done = progress.isDone(`solar:${c.id}`);
      const card = el(
        'div',
        { class: `challenge ${done ? 'done' : ''}` },
        `<div class="num">${done ? '✓' : i + 1}</div><div><h4>${c.title}</h4><p>${c.text}</p><div class="fb" aria-live="polite"></div></div>`,
      );
      const inner = card.children[1] as HTMLElement;
      const fb = card.querySelector('.fb') as HTMLElement;
      if (done) fb.innerHTML = `<div class="feedback ok"><strong>${tr('Solved.', 'Réussi.')}</strong> ${c.right}</div>`;
      else {
        const btn = el('button', { class: 'btn btn-sm btn-teal', type: 'button' }, selected ? tr(`Check: is it ${selected.body.the}?`, `Vérifier : est-ce ${selected.body.the} ?`) : tr('Pick a world first', 'Choisissez d’abord un astre'));
        btn.disabled = !selected;
        btn.addEventListener('click', () => {
          if (!selected) return;
          if (c.accept.includes(selected.body.id)) {
            progress.complete(`solar:${c.id}`);
            toast({ title: tr('Challenge solved', 'Défi réussi'), body: c.title, icon: ICON.check, duration: 3500 });
            renderChallenges();
            updateGoal();
            ctx.panel.updateCounts();
          } else fb.innerHTML = `<div class="feedback bad"><strong>${tr('Try again.', 'Réessayez.')}</strong> ${c.wrong(selected.body)}</div>`;
        });
        inner.insertBefore(btn, fb);
      }
      chalEl.appendChild(card);
    });

    // Kepler calculation.
    const kDone = progress.isDone('solar:kepler');
    const k = el(
      'div',
      { class: `challenge ${kDone ? 'done' : ''}` },
      `<div class="num">${kDone ? '✓' : 4}</div><div><h4>${KEPLER_TITLE}</h4>
       <p>${tr(
         'Mars is 1.524 AU from the Sun. Use T² = a³ (T in Earth years, a in AU) to find the length of its year, to 2 decimals.',
         'Mars est à 1,524 UA du Soleil. Utilisez T² = a³ (T en années terrestres, a en UA) pour trouver la durée de son année, à 2 décimales près.',
       )}</p>
       <div class="row"><label class="sr-only" for="kep">${tr('Mars year in Earth years', 'Année de Mars en années terrestres')}</label><input id="kep" class="num-input" type="number" step="0.01" inputmode="decimal" placeholder="${tr('years', 'années')}" ${kDone ? 'value="1.88" disabled' : ''}>
       <button class="btn btn-sm btn-teal" type="button" id="kep-btn" ${kDone ? 'disabled' : ''}>${tr('Check', 'Vérifier')}</button></div>
       <div class="fb" aria-live="polite">${
         kDone
           ? `<div class="feedback ok"><strong>${tr('Solved.', 'Réussi.')}</strong> ${tr(
               'T = 1.524^1.5 ≈ 1.88 years, which is 687 days: exactly NASA’s value.',
               'T = 1,524^1,5 ≈ 1,88 an, soit 687 jours : exactement la valeur de la NASA.',
             )}</div>`
           : ''
       }</div></div>`,
    );
    chalEl.appendChild(k);
    if (!kDone) {
      const input = k.querySelector<HTMLInputElement>('#kep')!;
      const fb = k.querySelector('.fb') as HTMLElement;
      const check = () => {
        const v = parseFloat(input.value.replace(',', '.'));
        if (Number.isNaN(v)) {
          fb.innerHTML = `<div class="feedback bad">${tr('Type a number of years first.', 'Saisissez d’abord un nombre d’années.')}</div>`;
          return;
        }
        if (v >= 1.85 && v <= 1.91) {
          progress.complete('solar:kepler');
          toast({ title: tr('Challenge solved', 'Défi réussi'), body: KEPLER_TITLE, icon: ICON.check, duration: 3500 });
          renderChallenges();
          updateGoal();
          ctx.panel.updateCounts();
        } else if (Math.abs(v - 3.54) < 0.1) {
          fb.innerHTML = `<div class="feedback bad"><strong>${tr('Nearly.', 'Presque.')}</strong> ${tr(
            '3.54 is a³, which equals T². Now take the square root.',
            '3,54 est a³, qui est égal à T². Prenez maintenant la racine carrée.',
          )}</div>`;
        } else {
          fb.innerHTML = `<div class="feedback bad"><strong>${tr('Not yet.', 'Pas encore.')}</strong> ${tr(
            'Cube 1.524, then take the square root: T = √(a³).',
            'Élevez 1,524 au cube, puis prenez la racine carrée : T = √(a³).',
          )}</div>`;
        }
      };
      k.querySelector('#kep-btn')!.addEventListener('click', check);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') check();
      });
    }
  }

  ctx.panel.open([
    {
      id: 'explore',
      label: tr('Explore', 'Explorer'),
      count: () => `${planetsFound()}/8`,
      build: (body) => {
        body.innerHTML = `<div class="note">${tr(
          '<b class="ui">Not to scale.</b> Sizes and distances are squeezed so everything fits. For real: if Earth were a 1 cm marble, the Sun would be 1.09 m wide and 117 m away, and Neptune 3.5 km away.',
          '<b class="ui">Pas à l’échelle.</b> Les tailles et les distances sont resserrées pour que tout tienne à l’écran. En vrai : si la Terre était une bille de 1 cm, le Soleil ferait 1,09 m de large et serait à 117 m, et Neptune à 3,5 km.',
        )}</div>`;
        const tools = el('div', { class: 'row' });
        const seg = el(
          'div',
          { class: 'seg', role: 'group', 'aria-label': tr('Planet sizes', 'Taille des planètes') },
          `<button type="button" aria-pressed="true" data-v="0">${tr('Squeezed sizes', 'Tailles resserrées')}</button><button type="button" aria-pressed="false" data-v="1">${tr('True to the Sun', 'À l’échelle du Soleil')}</button>`,
        );
        seg.querySelectorAll('button').forEach((b) =>
          b.addEventListener('click', () => {
            trueSizes = b.dataset.v === '1';
            seg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
            announce(
              trueSizes
                ? tr(
                    'True sizes: planets shown at their real size compared with the Sun.',
                    'Tailles réelles : les planètes sont montrées à leur vraie taille par rapport au Soleil.',
                  )
                : tr('Squeezed sizes.', 'Tailles resserrées.'),
            );
            if (selected && selected.body.id !== 'sun') {
              const s = trueSizes ? selected.trueScale : 1;
              rig.flyTo(null, Math.max(selected.visR * s * 4.2, 0.9));
            }
            if (trueSizes)
              toast({
                title: tr('True sizes', 'Tailles réelles'),
                body: tr(
                  'Planets now have their real size compared with the Sun. Earth is 109 times narrower than the Sun.',
                  'Les planètes ont maintenant leur vraie taille par rapport au Soleil. La Terre est 109 fois moins large que le Soleil.',
                ),
                duration: 5000,
              });
          }),
        );
        playBtn = el('button', { class: 'btn btn-sm', type: 'button' }) as HTMLButtonElement;
        const syncPlay = () =>
          (playBtn.innerHTML = playing ? `${ICON.pause} ${tr('Pause orbits', 'Mettre les orbites en pause')}` : `${ICON.play} ${tr('Play orbits', 'Lancer les orbites')}`);
        syncPlay();
        playBtn.addEventListener('click', () => {
          playing = !playing;
          syncPlay();
        });
        const ov = el('button', { class: 'btn btn-sm', type: 'button' }, `${ICON.target} ${tr('Whole system', 'Vue d’ensemble')}`);
        ov.addEventListener('click', () => {
          overview();
          renderChips();
          renderChallenges();
        });
        tools.append(seg, playBtn, ov);
        body.appendChild(tools);
        chipsEl = el('div', { class: 'chips', role: 'group', 'aria-label': tr('Worlds', 'Astres') });
        body.appendChild(chipsEl);
        cardEl = el('div', { 'aria-live': 'polite' });
        body.appendChild(cardEl);
        renderChips();
        renderCard();
      },
    },
    {
      id: 'challenges',
      label: tr('Challenges', 'Défis'),
      count: () => `${chalDone()}/4`,
      build: (body) => {
        chalEl = body;
        renderChallenges();
      },
    },
    {
      id: 'quiz',
      label: tr('Quiz', 'Quiz'),
      count: () => (progress.hasBadge('gravity-guru') ? '✓' : ''),
      build: (body) =>
        mountQuiz(body, 'solar', QUIZ, () => {
          updateGoal();
          ctx.panel.updateCounts();
        }),
    },
  ]);
  updateGoal();

  rig.set(new THREE.Vector3(0, 0, 0), 175, 0.35, 0.95);
  objs.forEach(place);

  return {
    scene,
    camera,
    update(dt: number) {
      if (playing) simTime += dt * (selected ? 0.12 : 1);
      // Ease the size toggle.
      const goal = trueSizes ? 1 : 0;
      sizeK += (goal - sizeK) * (settings.reducedMotion ? 1 : Math.min(1, dt * 3));
      if (Math.abs(goal - sizeK) < 0.001) sizeK = goal;
      for (const o of objs) {
        place(o);
        const s = 1 + (o.trueScale - 1) * sizeK;
        o.group.scale.setScalar(s);
        if (playing && !settings.reducedMotion) {
          const spinSeconds = clamp((o.body.dayHours / 24) * 6, 3, 400);
          o.spinner.rotation.y += ((o.body.retro ? -1 : 1) * (Math.PI * 2 * dt)) / spinSeconds;
        }
      }
      rig.update(dt, ctx.input);
      updateLabels();
    },
    dispose() {
      offTap();
      offHover();
      cancelAnimationFrame(dropRaf);
      ctx.canvas.style.cursor = '';
      disposeScene(scene);
    },
  };
}

function saturnRings(r: number): THREE.InstancedMesh {
  const pos: number[] = [];
  const col: number[] = [];
  const size = r / 14;
  const inner = Math.round((r * 1.25) / size);
  const outer = Math.round((r * 2.3) / size);
  for (let x = -outer; x <= outer; x++)
    for (let z = -outer; z <= outer; z++) {
      const d = Math.hypot(x, z);
      if (d < inner || d > outer) continue;
      const t = (d - inner) / (outer - inner);
      if (t > 0.62 && t < 0.68) continue; // a gap, like the Cassini Division
      if ((x * 7 + z * 13) % 3 === 0 && t > 0.85) continue;
      pos.push(x, 0, z);
      col.push(t < 0.3 ? 0xc9b48a : t < 0.62 ? 0xefe0b8 : 0xd9c69c);
    }
  const m = instanced({ pos, col }, size, new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.92 }));
  m.scale.y = 0.35;
  return m;
}
