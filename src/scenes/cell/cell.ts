/** Inside a cell: a cut-away voxel animal cell with parts to find, a protein pathway to order, and a quiz. */
import * as THREE from 'three';
import type { SceneContext, ScienceScene } from '../types';
import { OrbitRig } from '../rig';
import { disposeScene, brandBackground } from '../voxels';
import { PARTS, FINDS, PATHWAY, QUIZ, type Part } from './data';
import { progress, badgeName } from '../../core/progress';
import { tr } from '../../core/i18n';
import { CELL_PARTS, CELL_CHALLENGES } from '../../core/ids';
import { settings } from '../../core/settings';
import { hash3, mulberry32, shuffle } from '../../core/util';
import { glowSprite } from '../../hub/props';
import { el, announce } from '../../ui/dom';
import { ICON } from '../../ui/icons';
import { mountQuiz } from '../../ui/quiz';
import { goalHtml } from '../../ui/panel';
import { toast } from '../../ui/toast';

const V = 0.5; // world size of one voxel
const RX = 16;
const RY = 12;
const RZ = 14;
const NUC = new THREE.Vector3(-4, 0, -2);
const NUC_R = 5.5;
const GOLGI = new THREE.Vector3(6, 2, -6);
/** A point (world units) in the open quarter of the cell; close-ups look in from this side. */
const CUT_WINDOW = new THREE.Vector3(5, 4, 5);

interface PartBuild {
  pos: number[];
  col: number[];
  size: number;
}

export default function createCell(ctx: SceneContext): ScienceScene {
  const scene = new THREE.Scene();
  scene.background = brandBackground();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 500);
  const rig = new OrbitRig(camera);
  rig.minRadius = 2.5;
  rig.maxRadius = 45;
  rig.autoRotate = 0.04;

  scene.add(new THREE.HemisphereLight(0xe6e2ff, 0x3a2a6a, 1.9));
  const key = new THREE.DirectionalLight(0xfff0dd, 2.0);
  key.position.set(8, 12, 10);
  scene.add(key);

  // ---- Build the voxel cell ----
  const occupied = new Set<number>();
  const keyOf = (x: number, y: number, z: number) => x + 64 + (y + 64) * 128 + (z + 64) * 16384;
  const builds = new Map<string, PartBuild[]>();
  const add = (part: string, x: number, y: number, z: number, color: number, size = 1, force = false) => {
    const k = keyOf(x, y, z);
    if (!force && occupied.has(k)) return false;
    if (!force) occupied.add(k);
    let list = builds.get(part);
    if (!list) builds.set(part, (list = []));
    let b = list.find((q) => q.size === size);
    if (!b) list.push((b = { pos: [], col: [], size }));
    b.pos.push(x, y, z);
    b.col.push(color);
    return true;
  };
  const inside = (x: number, y: number, z: number, k = 0.86) => (x / RX) ** 2 + (y / RY) ** 2 + (z / RZ) ** 2 < k * k;
  const cutCell = (x: number, z: number) => x > 0 && z > 0;
  const rnd = mulberry32(4242);

  // Nucleus: envelope with pores, cut open to show the nucleolus and chromatin.
  for (let x = -10; x <= 2; x++)
    for (let y = -6; y <= 6; y++)
      for (let z = -8; z <= 4; z++) {
        const d = Math.hypot(x - NUC.x, y - NUC.y, z - NUC.z);
        const cut = x - NUC.x > 0 && z - NUC.z > 0;
        if (d <= NUC_R && d > NUC_R - 1.1 && !cut) {
          if (hash3(x, y, z) < 0.07) continue; // nuclear pores
          add('nucleus', x, y, z, hash3(x + 3, y, z) > 0.5 ? 0x7b5fb5 : 0x6b4fa0);
        }
      }
  for (let x = -7; x <= -1; x++)
    for (let y = -3; y <= 3; y++)
      for (let z = -5; z <= 1; z++) {
        const d = Math.hypot(x - (NUC.x + 0.5), y - 0.5, z - (NUC.z + 0.5));
        if (d < 1.9) add('nucleolus', x, y, z, 0x3d2a70);
      }
  for (let i = 0; i < 90; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(rnd() * (NUC_R - 1.6)).add(NUC);
    add('nucleus', Math.round(v.x), Math.round(v.y), Math.round(v.z), 0xa58ad8);
  }

  // Rough ER: two folded sheets around the nucleus, studded with ribosomes.
  const erLayers: [number, number][] = [
    [7, 7.9],
    [9, 9.9],
  ];
  for (let x = -16; x <= 6; x++)
    for (let y = -6; y <= 6; y++)
      for (let z = -14; z <= 8; z++) {
        const rx = x - NUC.x;
        const rz = z - NUC.z;
        if (!(rx < 1 || rz < -1)) continue;
        const d = Math.hypot(rx, y - NUC.y, rz);
        const layer = erLayers.find(([a, b]) => d >= a && d < b);
        if (!layer || !inside(x, y, z, 0.84)) continue;
        const ang = Math.atan2(rz, rx);
        if (Math.sin(ang * 5 + y * 0.7) > 0.72 || hash3(x, y, z) < 0.08) continue;
        if (add('rough-er', x, y, z, hash3(x, y, z + 1) > 0.5 ? 0x1fa2a6 : 0x23b3b4) && hash3(x, y + 7, z) < 0.3) {
          const out = new THREE.Vector3(rx, y - NUC.y, rz).normalize().multiplyScalar(0.75);
          add('ribosome', x + out.x, y + out.y, z + out.z, 0xfbb61b, 0.45, true);
        }
      }

  // Golgi: a stack of curved, flattened sacs facing the nucleus.
  {
    const a = GOLGI.clone().sub(NUC).normalize();
    const b = new THREE.Vector3(0, 1, 0).cross(a).normalize();
    const c = a.clone().cross(b).normalize();
    const cols = [0xf0a35e, 0xf5b56f, 0xe8954f, 0xf7c27f];
    for (let k = 0; k < 4; k++) {
      const R = 4.2 - k * 0.45;
      for (let u = -R; u <= R; u += 0.5)
        for (let v = -R * 0.8; v <= R * 0.8; v += 0.5) {
          if ((u / R) ** 2 + (v / (R * 0.8)) ** 2 > 1) continue;
          const p = GOLGI.clone()
            .addScaledVector(a, k * 1.3 + 0.07 * (u * u + v * v))
            .addScaledVector(b, u)
            .addScaledVector(c, v);
          const x = Math.round(p.x);
          const y = Math.round(p.y);
          const z = Math.round(p.z);
          if (inside(x, y, z, 0.9)) add('golgi', x, y, z, cols[k]);
        }
    }
  }

  // Mitochondria: striped capsules.
  const mitos: [THREE.Vector3, THREE.Euler][] = [
    [new THREE.Vector3(7, -4, 3), new THREE.Euler(0.3, 0.6, 0.4)],
    [new THREE.Vector3(-2, 6, 6), new THREE.Euler(0.1, -0.8, 0.2)],
    [new THREE.Vector3(4, -7, -3), new THREE.Euler(0.5, 0.2, -0.3)],
    [new THREE.Vector3(10, 3, 3), new THREE.Euler(-0.2, 1.3, 0.6)],
    [new THREE.Vector3(-9, -5, 6), new THREE.Euler(0.4, 0.4, 1.1)],
  ];
  for (const [c, e] of mitos) {
    const inv = new THREE.Quaternion().setFromEuler(e).invert();
    const l = new THREE.Vector3();
    for (let x = -4; x <= 4; x++)
      for (let y = -4; y <= 4; y++)
        for (let z = -4; z <= 4; z++) {
          l.set(x, y, z).applyQuaternion(inv);
          if ((l.x / 3.3) ** 2 + (l.y / 1.6) ** 2 + (l.z / 1.6) ** 2 > 1) continue;
          const stripe = Math.floor((l.x + 10) / 1.1) % 2 === 0;
          add('mitochondrion', c.x + x, c.y + y, c.z + z, stripe ? 0xf07a52 : 0xff9f74);
        }
  }

  // Smooth ER: winding tubes.
  for (let t = 0; t < 3; t++) {
    const base = new THREE.Vector3(-3 + t * 1.5, -8 + t, 6 - t);
    for (let s = 0; s < 40; s++) {
      const a = s * 0.25;
      const p = base.clone().add(new THREE.Vector3(Math.cos(a + t) * 3, Math.sin(a * 0.7) * 1.2, Math.sin(a + t * 2) * 2.5));
      const x = Math.round(p.x);
      const y = Math.round(p.y);
      const z = Math.round(p.z);
      if (inside(x, y, z, 0.88)) add('smooth-er', x, y, z, hash3(x, y, z) > 0.5 ? 0x7fd8cf : 0x92e2da);
    }
  }

  // Lysosomes.
  for (const c of [new THREE.Vector3(3, 6, -2), new THREE.Vector3(-10, 4, 6), new THREE.Vector3(10, -2, -3)])
    for (let x = -2; x <= 2; x++)
      for (let y = -2; y <= 2; y++)
        for (let z = -2; z <= 2; z++) if (Math.hypot(x, y, z) <= 1.45) add('lysosome', c.x + x, c.y + y, c.z + z, hash3(x, y, z) > 0.5 ? 0xd1477a : 0xe0628f);

  // Vesicles near the Golgi and the membrane.
  const vesicleSpots = [
    [9, 5, -6],
    [8, -1, -8],
    [11, 1, -4],
    [4, 4, -9],
    [12, 4, -1],
    [13, -3, 0],
    [6, 7, -5],
  ];
  for (const [vx, vy, vz] of vesicleSpots)
    for (const [dx, dy, dz] of [
      [0, 0, 0],
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ])
      add('vesicle', vx + dx, vy + dy, vz + dz, 0xffd36b);

  // Centrosome: two short cylinders at right angles.
  for (let i = 0; i < 4; i++) {
    add('centrosome', 3 + i, -2, 6, 0x9aa0b8);
    add('centrosome', 3, -1 + i, 8, 0xb3b8da);
  }

  // Free ribosomes.
  for (let i = 0, n = 0; i < 600 && n < 90; i++) {
    const x = Math.round((rnd() * 2 - 1) * RX);
    const y = Math.round((rnd() * 2 - 1) * RY);
    const z = Math.round((rnd() * 2 - 1) * RZ);
    if (!inside(x, y, z, 0.82) || occupied.has(keyOf(x, y, z))) continue;
    if (Math.hypot(x - NUC.x, y - NUC.y, z - NUC.z) < NUC_R + 0.5) continue;
    add('ribosome', x, y, z, 0xfbb61b, 0.45, true);
    n++;
  }

  // Membrane: a two-layer shell, with a quarter cut away so you can see in.
  for (let x = -RX; x <= RX; x++)
    for (let y = -RY; y <= RY; y++)
      for (let z = -RZ; z <= RZ; z++) {
        const d = (x / RX) ** 2 + (y / RY) ** 2 + (z / RZ) ** 2;
        if (d > 1 || cutCell(x, z)) continue;
        const di = (x / (RX - 1.1)) ** 2 + (y / (RY - 1.1)) ** 2 + (z / (RZ - 1.1)) ** 2;
        const dii = (x / (RX - 2.1)) ** 2 + (y / (RY - 2.1)) ** 2 + (z / (RZ - 2.1)) ** 2;
        if (di >= 1) add('membrane', x, y, z, hash3(x, y, z) > 0.5 ? 0xc9a3e0 : 0xbb93d8);
        else if (dii >= 1) add('membrane', x, y, z, 0xe8d8f2);
      }

  // Turn the builds into instanced meshes, one material per part so it can glow when selected.
  const meshes: THREE.InstancedMesh[] = [];
  const mats = new Map<string, THREE.MeshLambertMaterial>();
  const centers = new Map<string, { c: THREE.Vector3; r: number }>();
  const m4 = new THREE.Matrix4();
  const col = new THREE.Color();
  for (const [part, list] of builds) {
    const mat = new THREE.MeshLambertMaterial();
    mats.set(part, mat);
    const sum = new THREE.Vector3();
    let count = 0;
    for (const b of list) {
      const n = b.col.length;
      const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(V * b.size, V * b.size, V * b.size), mat, n);
      for (let i = 0; i < n; i++) {
        m4.makeTranslation(b.pos[i * 3] * V, b.pos[i * 3 + 1] * V, b.pos[i * 3 + 2] * V);
        mesh.setMatrixAt(i, m4);
        mesh.setColorAt(i, col.setHex(b.col[i]));
        sum.x += b.pos[i * 3] * V;
        sum.y += b.pos[i * 3 + 1] * V;
        sum.z += b.pos[i * 3 + 2] * V;
        count++;
      }
      mesh.computeBoundingSphere();
      mesh.userData.part = part;
      meshes.push(mesh);
      scene.add(mesh);
    }
    const c = sum.multiplyScalar(1 / count);
    centers.set(part, { c, r: 6 });
  }
  // Hand-tuned camera targets for parts spread around the cell.
  centers.set('membrane', { c: new THREE.Vector3(0, 0, 0), r: 22 });
  centers.set('nucleus', { c: NUC.clone().multiplyScalar(V), r: 12 });
  centers.set('nucleolus', { c: NUC.clone().multiplyScalar(V), r: 7 });
  centers.set('mitochondrion', { c: mitos[0][0].clone().multiplyScalar(V), r: 9 });
  centers.set('lysosome', { c: new THREE.Vector3(10, -2, -3).multiplyScalar(V), r: 8 });
  centers.set('golgi', { c: GOLGI.clone().multiplyScalar(V), r: 8 });
  centers.set('ribosome', { c: new THREE.Vector3(-6, 3, 2).multiplyScalar(V), r: 8 });
  centers.set('rough-er', { c: new THREE.Vector3(-8, 0, -5).multiplyScalar(V), r: 12 });
  centers.set('centrosome', { c: new THREE.Vector3(3.5, -1, 7).multiplyScalar(V), r: 6.5 });
  centers.set('vesicle', { c: new THREE.Vector3(9, 3, -5).multiplyScalar(V), r: 8 });

  // Cytoskeleton: thin fibres criss-crossing the cell.
  {
    const pts: THREE.Vector3[] = [];
    const r = mulberry32(77);
    for (let i = 0; i < 26; i++) {
      const a = new THREE.Vector3((r() * 2 - 1) * RX, (r() * 2 - 1) * RY, (r() * 2 - 1) * RZ).multiplyScalar(0.8 * V);
      const b = new THREE.Vector3((r() * 2 - 1) * RX, (r() * 2 - 1) * RY, (r() * 2 - 1) * RZ).multiplyScalar(0.8 * V);
      pts.push(a, b);
    }
    const lines = new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0xb3b8da, transparent: true, opacity: 0.35 }),
    );
    lines.userData.part = 'cytoskeleton';
    scene.add(lines);
    mats.set('cytoskeleton', lines.material as unknown as THREE.MeshLambertMaterial);
    centers.set('cytoskeleton', { c: new THREE.Vector3(0, 0, 0), r: 16 });
  }

  // Protein pathway: a gold trail from the nucleus to the membrane.
  const trailPts = [
    NUC.clone(),
    NUC.clone().add(new THREE.Vector3(4, 1, -3)),
    new THREE.Vector3(-1, 2, -8.5),
    new THREE.Vector3(3, 2, -7),
    GOLGI.clone().add(new THREE.Vector3(2.5, 0.5, 0)),
    new THREE.Vector3(11, 3, -3),
    new THREE.Vector3(14.5, 3, -1),
  ].map((v) => v.multiplyScalar(V));
  const curve = new THREE.CatmullRomCurve3(trailPts);
  const trail = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.06, 6, false), new THREE.MeshBasicMaterial({ color: 0xfbb61b }));
  trail.visible = false;
  const runner = glowSprite(0xfbb61b, 1.4, 0.95);
  runner.visible = false;
  scene.add(trail, runner);

  // ---- State ----
  let selected: Part | null = null;
  let showAll = false;
  let time = 0;
  let trailT = -1;
  const raycaster = new THREE.Raycaster();
  raycaster.params.Line = { threshold: 0.12 };
  const ndc = new THREE.Vector2();
  const tmp = new THREE.Vector3();

  const labels = new Map<string, HTMLElement>();
  for (const p of PARTS) {
    const l = el('div', { class: 'wlabel' }, p.name);
    l.style.display = 'none';
    ctx.labels.appendChild(l);
    labels.set(p.id, l);
  }

  function pickAt(x: number, y: number): string | null {
    ndc.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(meshes, false);
    return hits.length ? (hits[0].object.userData.part as string) : null;
  }

  /** While a part is in focus the rest of the cell fades, so nothing hides it. "Whole cell" clears it. */
  let focus: string | null = null;
  const FADED = 0.14;
  /** Parts that stay (partly) visible with another: the nucleolus sits in the nucleus, bound ribosomes on the rough ER. */
  const PARTNERS: Record<string, Record<string, number>> = {
    nucleus: { nucleolus: 1 },
    nucleolus: { nucleus: 0.35 },
    ribosome: { 'rough-er': 0.35 },
    'rough-er': { ribosome: 1 },
  };
  function updateFocus(dt: number) {
    const k = settings.reducedMotion ? 1 : Math.min(1, dt * 6);
    for (const [pid, mat] of mats) {
      if (pid === 'cytoskeleton' || !('emissive' in mat)) continue;
      const goal = !focus || pid === focus ? 1 : (PARTNERS[focus]?.[pid] ?? FADED);
      if (Math.abs(mat.opacity - goal) < 0.005) {
        if (goal === 1 && mat.transparent) {
          mat.opacity = 1;
          mat.transparent = false;
          mat.depthWrite = true;
          mat.needsUpdate = true;
        }
        continue;
      }
      if (!mat.transparent) {
        mat.transparent = true;
        mat.depthWrite = false;
        mat.needsUpdate = true;
      }
      mat.opacity += (goal - mat.opacity) * k;
    }
  }

  function select(id: string, fly = true) {
    const part = PARTS.find((p) => p.id === id);
    if (!part) return;
    selected = part;
    for (const [pid, mat] of mats) if ('emissive' in mat) mat.emissive.setHex(pid === id ? 0x2e2a40 : 0x000000);
    focus = fly && id !== 'membrane' && id !== 'cytoskeleton' ? id : null;
    const t = centers.get(id);
    if (fly && t) {
      rig.follow = null;
      if (id === 'membrane' || id === 'cytoskeleton') rig.flyTo(t.c, t.r, 0.75, 1.05);
      else {
        // Look from the part towards a point in the cut-away quarter, so the membrane is never in the way.
        const d = CUT_WINDOW.clone().sub(t.c);
        rig.flyTo(t.c, t.r, Math.atan2(d.x, d.z), Math.acos(d.y / d.length()));
      }
    }
    if (progress.find(`cell:${id}`)) announce(tr(`${part.name}: new part found.`, `${part.name} : nouvel élément trouvé.`));
    renderList();
    renderCard();
    renderChallenges();
    updateGoal();
    ctx.panel.updateCounts();
  }

  const offTap = ctx.input.onTap((x, y) => {
    const id = pickAt(x, y);
    if (id) select(id, false);
  });
  let hoverAt = 0;
  const offHover = ctx.input.onHover((x, y) => {
    const now = performance.now();
    if (now - hoverAt < 90) return;
    hoverAt = now;
    ctx.canvas.style.cursor = pickAt(x, y) ? 'pointer' : '';
  });

  // ---- Panel ----
  let listEl: HTMLElement;
  let cardEl: HTMLElement;
  let chalEl: HTMLElement;
  const found = () => CELL_PARTS.filter((id) => progress.isFound(`cell:${id}`)).length;
  const chalDone = () => CELL_CHALLENGES.filter((id) => progress.isDone(`cell:${id}`)).length;

  function updateGoal() {
    const f = found();
    const c = chalDone();
    let html: string;
    const next = tr('Next', 'Ensuite');
    if (f < CELL_PARTS.length)
      html = goalHtml(
        next,
        tr(
          `Find every part of the cell (${f}/${CELL_PARTS.length}). Tap a part, or pick it below.`,
          `Trouvez tous les éléments de la cellule (${f}/${CELL_PARTS.length}). Touchez un élément, ou choisissez-le ci-dessous.`,
        ),
      );
    else if (c < CELL_CHALLENGES.length)
      html = goalHtml(next, tr(`Solve the challenges (${c}/${CELL_CHALLENGES.length}).`, `Réussissez les défis (${c}/${CELL_CHALLENGES.length}).`));
    else if (!progress.hasBadge('cell-scholar'))
      html = goalHtml(next, tr(`Take the quiz to earn ${badgeName('cell-scholar')}.`, `Faites le quiz pour gagner le badge ${badgeName('cell-scholar')}.`));
    else
      html = goalHtml(
        tr('Done', 'Terminé'),
        tr(
          'All three cell badges earned. Press Esc to go back to the island.',
          'Les trois badges de la cellule sont gagnés. Appuyez sur Échap pour revenir à l’île.',
        ),
      );
    ctx.panel.setGoal(html);
  }

  function renderList() {
    if (!listEl) return;
    listEl.innerHTML = '';
    for (const p of PARTS) {
      const b = el(
        'button',
        { class: `chip ${progress.isFound(`cell:${p.id}`) ? 'found' : ''}`, type: 'button', 'aria-pressed': String(selected?.id === p.id), 'data-part': p.id },
        `<span class="dot" style="background:${p.dot}"></span>${p.name}`,
      );
      b.addEventListener('click', () => select(p.id));
      listEl.appendChild(b);
    }
  }

  function renderCard() {
    if (!cardEl) return;
    if (!selected) {
      cardEl.innerHTML = `<div class="card"><h3>${tr('Tap a part of the cell', 'Touchez un élément de la cellule')}</h3><p class="muted">${tr(
        'A quarter of the cell is cut away so you can see inside. Tap any coloured part, or pick one above. Drag to turn, pinch or + − to zoom.',
        'Un quart de la cellule est découpé pour que vous puissiez voir l’intérieur. Touchez un élément coloré, ou choisissez-en un ci-dessus. Glissez pour tourner, pincez ou utilisez + − pour zoomer.',
      )}</p></div>`;
      return;
    }
    const p = selected;
    const faded = tr(
      'The rest of the cell is faded so nothing hides this part. <b class="ui">Whole cell</b> shows everything again.',
      'Le reste de la cellule est estompé pour que rien ne cache cet élément. <b class="ui">Cellule entière</b> réaffiche tout.',
    );
    cardEl.innerHTML = `<div class="card"><h3>${p.name}</h3><p><b class="ui">${tr('Job:', 'Rôle :')}</b> ${p.job}</p><p class="muted">${p.more}</p>
      <div class="stats"><div class="stat"><small>${tr('Real size', 'Taille réelle')}</small><b>${p.size}</b></div><div class="stat"><small>${tr('Colour here', 'Couleur ici')}</small><b><span class="dot" style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${p.dot}"></span> ${
        p.dot === '#b3b8da' ? tr('thin lines', 'lignes fines') : tr('blocks', 'blocs')
      }</b></div></div>${focus ? `<p class="small muted" style="margin-top:10px">${faded}</p>` : ''}</div>`;
  }

  function renderChallenges() {
    if (!chalEl) return;
    chalEl.innerHTML = `<p class="muted small">${tr(
      'For the first four, select a part (tap it or use the Explore list), then press Check.',
      'Pour les quatre premiers, sélectionnez un élément (touchez-le ou utilisez la liste de l’onglet Explorer), puis appuyez sur Vérifier.',
    )}</p>`;
    FINDS.forEach((f, i) => {
      const done = progress.isDone(`cell:${f.id}`);
      const card = el(
        'div',
        { class: `challenge ${done ? 'done' : ''}` },
        `<div class="num">${done ? '✓' : i + 1}</div><div><h4>${f.title}</h4><p>${f.text}</p><div class="fb" aria-live="polite">${done ? `<div class="feedback ok"><strong>${tr('Solved.', 'Réussi.')}</strong> ${f.right}</div>` : ''}</div></div>`,
      );
      if (!done) {
        const fb = card.querySelector('.fb') as HTMLElement;
        const btn = el('button', { class: 'btn btn-sm btn-teal', type: 'button' }, selected ? tr(`Check: ${selected.name}`, `Vérifier : ${selected.name}`) : tr('Select a part first', 'Sélectionnez d’abord un élément'));
        btn.disabled = !selected;
        btn.addEventListener('click', () => {
          if (!selected) return;
          if (selected.id === f.answer) {
            progress.complete(`cell:${f.id}`);
            toast({ title: tr('Challenge solved', 'Défi réussi'), body: f.title, icon: ICON.check, duration: 3500 });
            renderChallenges();
            updateGoal();
            ctx.panel.updateCounts();
          } else {
            const job = selected.job.charAt(0).toLowerCase() + selected.job.slice(1);
            const hint =
              f.near?.[selected.id] ??
              tr(`The ${selected.name.toLowerCase()}: ${job} Try another part.`, `${selected.name} : ${job} Essayez un autre élément.`);
            fb.innerHTML = `<div class="feedback bad"><strong>${tr('Not this one.', 'Pas celui-ci.')}</strong> ${hint}</div>`;
          }
        });
        card.children[1].insertBefore(btn, fb);
      }
      chalEl.appendChild(card);
    });
    renderPathway();
  }

  let order: number[] = shuffle(PATHWAY.map((_, i) => i), mulberry32(Date.now() % 100000));
  if (order.every((v, i) => v === i)) order = [1, 0, 3, 2, 5, 4];
  function renderPathway() {
    const done = progress.isDone('cell:pathway');
    const card = el(
      'div',
      { class: `challenge ${done ? 'done' : ''}` },
      `<div class="num">${done ? '✓' : 5}</div><div><h4>${tr('Make and export a protein', 'Fabriquer et exporter une protéine')}</h4><p>${tr(
        'Put the steps in order, from the gene to outside the cell. Use the arrows to move a step.',
        'Remettez les étapes dans l’ordre, du gène jusqu’à l’extérieur de la cellule. Utilisez les flèches pour déplacer une étape.',
      )}</p></div>`,
    );
    const inner = card.children[1] as HTMLElement;
    const list = el('ol', { class: 'order-list', 'aria-label': tr('Steps, in your order', 'Étapes, dans votre ordre') });
    const seq = done ? PATHWAY.map((_, i) => i) : order;
    seq.forEach((stepIdx, pos) => {
      const li = el('li', {}, `<span class="n">${pos + 1}</span><span>${PATHWAY[stepIdx]}</span>`);
      if (!done) {
        const mv = el('span', { class: 'mv' });
        const up = el('button', { type: 'button', 'aria-label': tr(`Move step up: ${PATHWAY[stepIdx]}`, `Monter l’étape : ${PATHWAY[stepIdx]}`) }, ICON.up);
        const down = el('button', { type: 'button', 'aria-label': tr(`Move step down: ${PATHWAY[stepIdx]}`, `Descendre l’étape : ${PATHWAY[stepIdx]}`) }, ICON.down);
        up.disabled = pos === 0;
        down.disabled = pos === seq.length - 1;
        const move = (d: number) => {
          const j = pos + d;
          [order[pos], order[j]] = [order[j], order[pos]];
          renderChallenges();
          // Keep focus on the moved step's matching button.
          const btns = chalEl.querySelectorAll<HTMLButtonElement>('.order-list li .mv button');
          const target = btns[j * 2 + (d < 0 ? 0 : 1)];
          (target && !target.disabled ? target : btns[j * 2 + (d < 0 ? 1 : 0)])?.focus();
          announce(tr(`Moved to position ${j + 1}.`, `Déplacée en position ${j + 1}.`));
        };
        up.addEventListener('click', () => move(-1));
        down.addEventListener('click', () => move(1));
        mv.append(up, down);
        li.appendChild(mv);
      } else li.classList.add('right');
      list.appendChild(li);
    });
    inner.appendChild(list);
    const fb = el('div', { 'aria-live': 'polite' });
    if (done) {
      fb.innerHTML = `<div class="feedback ok"><strong>${tr('Solved.', 'Réussi.')}</strong> ${tr(
        'Gene → mRNA → ribosome on the rough ER → vesicle → Golgi → vesicle → out of the cell.',
        'Gène → ARNm → ribosome du RE rugueux → vésicule → Golgi → vésicule → extérieur de la cellule.',
      )}</div>`;
      const replay = el('button', { class: 'btn btn-sm', type: 'button', style: 'margin-top:8px' }, `${ICON.play} ${tr('Show the path in 3D', 'Montrer le trajet en 3D')}`);
      replay.addEventListener('click', showTrail);
      fb.appendChild(replay);
    } else {
      const check = el('button', { class: 'btn btn-sm btn-teal', type: 'button' }, tr('Check my order', 'Vérifier mon ordre'));
      check.addEventListener('click', () => {
        const right = order.filter((v, i) => v === i).length;
        if (right === PATHWAY.length) {
          progress.complete('cell:pathway');
          toast({
            title: tr('Pathway complete', 'Trajet réussi'),
            body: tr('Watch the protein travel through the cell.', 'Regardez la protéine voyager dans la cellule.'),
            icon: ICON.check,
            duration: 4000,
          });
          renderChallenges();
          updateGoal();
          ctx.panel.updateCounts();
          showTrail();
        } else {
          list.querySelectorAll('li').forEach((li, i) => li.classList.toggle('right', order[i] === i));
          fb.innerHTML = `<div class="feedback bad">${tr(
            `<strong>${right} of ${PATHWAY.length} in the right place</strong> (marked green). Start from the DNA in the nucleus.`,
            `<strong>${right} sur ${PATHWAY.length} à la bonne place</strong> (en vert). Partez de l’ADN, dans le noyau.`,
          )}</div>`;
        }
      });
      fb.appendChild(check);
    }
    inner.appendChild(fb);
    chalEl.appendChild(card);
  }

  function showTrail() {
    trail.visible = true;
    rig.flyTo(new THREE.Vector3(2, 1, -3), 20, 0.25, 1.0);
    if (settings.reducedMotion) {
      runner.visible = false;
      trailT = -1;
    } else {
      trailT = 0;
      runner.visible = true;
    }
  }

  ctx.panel.open([
    {
      id: 'explore',
      label: tr('Explore', 'Explorer'),
      count: () => `${found()}/${CELL_PARTS.length}`,
      build: (body) => {
        body.innerHTML = `<div class="note">${tr(
          '<b class="ui">A typical animal cell</b> is about 10 to 30 µm across. Real cells are crowded and come in many shapes: a nerve cell can be over a metre long, and red blood cells have no nucleus at all.',
          '<b class="ui">Une cellule animale typique</b> mesure environ 10 à 30 µm. Les vraies cellules sont très encombrées et ont des formes très variées : une cellule nerveuse peut dépasser un mètre de long, et les globules rouges n’ont pas de noyau du tout.',
        )}</div>`;
        const tools = el('div', { class: 'row' });
        const lbl = el('button', { class: 'btn btn-sm', type: 'button', 'aria-pressed': 'false' }, tr('Show all labels', 'Afficher toutes les étiquettes'));
        lbl.addEventListener('click', () => {
          showAll = !showAll;
          lbl.setAttribute('aria-pressed', String(showAll));
          lbl.textContent = showAll ? tr('Hide labels', 'Masquer les étiquettes') : tr('Show all labels', 'Afficher toutes les étiquettes');
        });
        const ov = el('button', { class: 'btn btn-sm', type: 'button' }, `${ICON.target} ${tr('Whole cell', 'Cellule entière')}`);
        ov.addEventListener('click', () => {
          focus = null;
          renderCard();
          rig.flyTo(new THREE.Vector3(0, 0, 0), 24, 0.75, 1.05);
        });
        tools.append(lbl, ov);
        body.appendChild(tools);
        listEl = el('div', { class: 'chips', role: 'group', 'aria-label': tr('Parts of the cell', 'Éléments de la cellule') });
        body.appendChild(listEl);
        cardEl = el('div', { 'aria-live': 'polite' });
        body.appendChild(cardEl);
        renderList();
        renderCard();
      },
    },
    {
      id: 'challenges',
      label: tr('Challenges', 'Défis'),
      count: () => `${chalDone()}/${CELL_CHALLENGES.length}`,
      build: (body) => {
        chalEl = body;
        renderChallenges();
      },
    },
    {
      id: 'quiz',
      label: tr('Quiz', 'Quiz'),
      count: () => (progress.hasBadge('cell-scholar') ? '✓' : ''),
      build: (body) =>
        mountQuiz(body, 'cell', QUIZ, () => {
          updateGoal();
          ctx.panel.updateCounts();
        }),
    },
  ]);
  updateGoal();
  rig.set(new THREE.Vector3(0, 0, 0), 24, 0.75, 1.05);

  function placeLabels() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (const p of PARTS) {
      const l = labels.get(p.id)!;
      const on = showAll || selected?.id === p.id;
      const c = centers.get(p.id);
      if (!on || !c) {
        l.style.display = 'none';
        continue;
      }
      tmp.copy(c.c);
      if (p.id === 'membrane') tmp.set(-RX * V * 0.55, RY * V * 0.85, 0);
      if (p.id === 'cytoskeleton') tmp.set(-2, -4, 3);
      if (p.id === 'nucleolus') tmp.y += 1.2;
      tmp.project(camera);
      const px = (tmp.x * 0.5 + 0.5) * w;
      const py = (-tmp.y * 0.5 + 0.5) * h;
      const vis = tmp.z < 1 && ctx.engine.inView(px, py);
      l.style.display = vis ? '' : 'none';
      l.classList.toggle('sel', selected?.id === p.id);
      if (vis) l.style.transform = `translate(${px}px, ${py}px) translate(-50%, -100%)`;
    }
  }

  return {
    scene,
    camera,
    update(dt: number) {
      time += dt;
      if (selected && !settings.reducedMotion) {
        const mat = mats.get(selected.id);
        if (mat && 'emissive' in mat) mat.emissive.setScalar(0.12 + Math.sin(time * 4) * 0.08);
      }
      updateFocus(dt);
      if (trailT >= 0) {
        trailT += dt / 6;
        if (trailT > 1) trailT = 0;
        runner.position.copy(curve.getPointAt(trailT));
      }
      rig.update(dt, ctx.input);
      placeLabels();
    },
    dispose() {
      offTap();
      offHover();
      ctx.canvas.style.cursor = '';
      disposeScene(scene);
    },
  };
}
