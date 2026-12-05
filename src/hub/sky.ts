/** Dusk sky in GCG blues with a warm horizon, faint stars and slow voxel clouds. */
import * as THREE from 'three';
import { mulberry32 } from '../core/util';

export const HORIZON = new THREE.Color(0xe9b98f);
export const FOG = new THREE.Color(0xc9a3a8);

export function createSky(sunDir: THREE.Vector3): THREE.Mesh {
  const geo = new THREE.SphereGeometry(450, 32, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uSun: { value: sunDir.clone().normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun;
      varying vec3 vDir;
      vec3 srgb(vec3 c) { return pow(c, vec3(2.2)); }
      void main() {
        float h = vDir.y;
        vec3 horizon = srgb(vec3(0.914, 0.725, 0.561));
        vec3 low = srgb(vec3(0.608, 0.486, 0.733));
        vec3 mid = srgb(vec3(0.165, 0.165, 0.549));
        vec3 high = srgb(vec3(0.027, 0.027, 0.357));
        vec3 top = srgb(vec3(0.016, 0.016, 0.227));
        vec3 c = horizon;
        c = mix(c, low, smoothstep(0.0, 0.12, h));
        c = mix(c, mid, smoothstep(0.1, 0.32, h));
        c = mix(c, high, smoothstep(0.3, 0.6, h));
        c = mix(c, top, smoothstep(0.6, 1.0, h));
        // Below the horizon: fade into the fog colour over the sea.
        vec3 fogc = srgb(vec3(0.788, 0.639, 0.659));
        c = mix(c, fogc, smoothstep(0.02, -0.08, h));
        float s = max(dot(normalize(vDir), uSun), 0.0);
        c += srgb(vec3(1.0, 0.78, 0.45)) * (pow(s, 12.0) * 0.55 + pow(s, 600.0) * 3.0);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return mesh;
}

export function createStars(): THREE.Points {
  const rnd = mulberry32(7);
  const n = 700;
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const u = rnd();
    const y = 0.25 + u * 0.75;
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(1 - y * y);
    pos.set([Math.cos(a) * r * 420, y * 420, Math.sin(a) * r * 420], i * 3);
    c.setHex(rnd() > 0.85 ? 0xefe3c8 : 0xffffff).multiplyScalar(0.35 + 0.65 * u);
    col.set([c.r, c.g, c.b], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, depthWrite: false });
  const pts = new THREE.Points(g, m);
  pts.renderOrder = -9;
  pts.frustumCulled = false;
  return pts;
}

/** A few flat, blocky clouds merged into one mesh. */
export function createClouds(): THREE.Mesh {
  const rnd = mulberry32(99);
  const boxes: THREE.BufferGeometry[] = [];
  for (let c = 0; c < 9; c++) {
    const a = rnd() * Math.PI * 2;
    const r = 40 + rnd() * 70;
    const cx = 32 + Math.cos(a) * r;
    const cz = 32 + Math.sin(a) * r;
    const cy = 30 + rnd() * 14;
    const parts = 3 + Math.floor(rnd() * 4);
    for (let i = 0; i < parts; i++) {
      const w = 5 + Math.floor(rnd() * 8);
      const d = 4 + Math.floor(rnd() * 6);
      const b = new THREE.BoxGeometry(w, 1.6 + Math.floor(rnd() * 2), d);
      b.translate(cx + (rnd() - 0.5) * 12, cy + Math.floor(rnd() * 2), cz + (rnd() - 0.5) * 8);
      boxes.push(b);
    }
  }
  const merged = mergeBoxes(boxes);
  const m = new THREE.MeshLambertMaterial({ color: 0xfff2ee, emissive: 0x3a2a55, transparent: true, opacity: 0.92 });
  return new THREE.Mesh(merged, m);
}

function mergeBoxes(list: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let vCount = 0;
  let iCount = 0;
  for (const g of list) {
    vCount += g.attributes.position.count;
    iCount += g.index!.count;
  }
  const pos = new Float32Array(vCount * 3);
  const nor = new Float32Array(vCount * 3);
  const idx = new Uint32Array(iCount);
  let vo = 0;
  let io = 0;
  for (const g of list) {
    pos.set(g.attributes.position.array as Float32Array, vo * 3);
    nor.set(g.attributes.normal.array as Float32Array, vo * 3);
    const gi = g.index!.array;
    for (let i = 0; i < gi.length; i++) idx[io + i] = gi[i] + vo;
    vo += g.attributes.position.count;
    io += gi.length;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  out.computeBoundingSphere();
  return out;
}

export { mergeBoxes };
