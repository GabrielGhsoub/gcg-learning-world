/** Helpers to build objects out of small cubes, drawn with one InstancedMesh each. */
import * as THREE from 'three';

export interface Voxels {
  pos: number[];
  col: number[];
}

/** Cubes on the shell of a sphere of radius n (in cube units). The colour callback gets the unit normal; return -1 to skip. */
export function sphereShell(n: number, color: (x: number, y: number, z: number) => number, thickness = 1.7): Voxels {
  const out: Voxels = { pos: [], col: [] };
  const r = Math.ceil(n);
  for (let x = -r; x <= r; x++)
    for (let y = -r; y <= r; y++)
      for (let z = -r; z <= r; z++) {
        const d = Math.hypot(x, y, z);
        if (d > n || d <= n - thickness) continue;
        const c = color(x / d, y / d, z / d);
        if (c < 0) continue;
        out.pos.push(x, y, z);
        out.col.push(c);
      }
  return out;
}

/** Solid ellipsoid of cubes. */
export function ellipsoid(rx: number, ry: number, rz: number, color: (x: number, y: number, z: number) => number, shellOnly = false): Voxels {
  const out: Voxels = { pos: [], col: [] };
  const ax = Math.ceil(rx);
  const ay = Math.ceil(ry);
  const az = Math.ceil(rz);
  for (let x = -ax; x <= ax; x++)
    for (let y = -ay; y <= ay; y++)
      for (let z = -az; z <= az; z++) {
        const d = (x / rx) ** 2 + (y / ry) ** 2 + (z / rz) ** 2;
        if (d > 1) continue;
        if (shellOnly) {
          const inner = (x / (rx - 1.1)) ** 2 + (y / (ry - 1.1)) ** 2 + (z / (rz - 1.1)) ** 2;
          if (inner < 1) continue;
        }
        const c = color(x, y, z);
        if (c < 0) continue;
        out.pos.push(x, y, z);
        out.col.push(c);
      }
  return out;
}

/**
 * Lambert material for a ball of cubes: each cube is lit by its direction from the ball's centre,
 * mixed with a little of its own face normal. The ball reads as round instead of speckled,
 * and the cubes still show.
 */
export function roundLambert(faceMix = 0.35, params?: THREE.MeshLambertMaterialParameters) {
  const m = new THREE.MeshLambertMaterial(params);
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <beginnormal_vertex>',
      `#include <beginnormal_vertex>
#ifdef USE_INSTANCING
  objectNormal = normalize(normalize(instanceMatrix[3].xyz + vec3(0.0, 1e-4, 0.0)) + normal * ${faceMix.toFixed(2)});
#endif`,
    );
  };
  m.customProgramCacheKey = () => `round-${faceMix}`;
  return m;
}

const geoCache = new Map<number, THREE.BoxGeometry>();
function box(size: number) {
  let g = geoCache.get(size);
  if (!g) {
    g = new THREE.BoxGeometry(size, size, size);
    geoCache.set(size, g);
  }
  return g;
}

export function instanced(v: Voxels, size: number, material?: THREE.Material, gap = 1): THREE.InstancedMesh {
  const count = v.col.length;
  const mesh = new THREE.InstancedMesh(box(size * gap), material ?? new THREE.MeshLambertMaterial(), count);
  const m = new THREE.Matrix4();
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    m.makeTranslation(v.pos[i * 3] * size, v.pos[i * 3 + 1] * size, v.pos[i * 3 + 2] * size);
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, c.setHex(v.col[i]));
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  return mesh;
}

/** Starfield on a big sphere. */
export function starfield(count = 1600, radius = 600): THREE.Points {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const c = new THREE.Color();
  let s = 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < count; i++) {
    const u = rnd() * 2 - 1;
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(1 - u * u);
    pos.set([Math.cos(a) * r * radius, u * radius, Math.sin(a) * r * radius], i * 3);
    const tone = rnd();
    c.setHex(tone > 0.9 ? 0xefe3c8 : tone > 0.8 ? 0xbfd4ff : 0xffffff).multiplyScalar(0.3 + rnd() * 0.7);
    col.set([c.r, c.g, c.b], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ size: 1.5, sizeAttenuation: false, vertexColors: true, depthWrite: false }));
}

/** Free GPU memory of everything in a scene. */
export function disposeScene(scene: THREE.Scene) {
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.geometry && !(m.geometry instanceof THREE.BoxGeometry && [...geoCache.values()].includes(m.geometry))) m.geometry.dispose();
    const mat = m.material as THREE.Material | THREE.Material[] | undefined;
    if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
    else mat?.dispose();
  });
}

/** Background gradient in GCG blues, used behind every science scene. */
export function brandBackground(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#1d1b6e');
  grad.addColorStop(0.55, '#07075b');
  grad.addColorStop(1, '#04043a');
  g.fillStyle = grad;
  g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
