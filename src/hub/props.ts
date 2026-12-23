/** Island props: portal surfaces, floating topic icons, signs, fact sparks and the atom monument. */
import * as THREE from 'three';
import type { SceneId } from '../core/progress';

let glowTex: THREE.Texture | null = null;
export function glowTexture(): THREE.Texture {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  glowTex.colorSpace = THREE.SRGBColorSpace;
  return glowTex;
}

export function glowSprite(color: number, size: number, opacity = 0.8): THREE.Sprite {
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  s.scale.setScalar(size);
  return s;
}

export const TOPIC_COLORS: Record<SceneId, [number, number, number]> = {
  solar: [0x07075b, 0x2a2a8c, 0xfbb61b],
  atom: [0x0b5d73, 0x1fa2a6, 0xefe3c8],
  cell: [0x2f6b4f, 0x6cc59a, 0xfbb61b],
};

export function portalMaterial(id: SceneId): THREE.ShaderMaterial {
  const [a, b, c] = TOPIC_COLORS[id];
  return new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uA: { value: new THREE.Color(a) },
      uB: { value: new THREE.Color(b) },
      uC: { value: new THREE.Color(c) },
      uStars: { value: id === 'solar' ? 1 : 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform float uStars;
      varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        p.x *= 0.83;
        float r = length(p);
        float a = atan(p.y, p.x);
        float sw = sin(a * 3.0 + r * 7.0 - uTime * 1.4) * 0.5 + 0.5;
        float rings = sin(r * 16.0 - uTime * 2.2) * 0.5 + 0.5;
        vec3 col = mix(uA, uB, sw * 0.9);
        col = mix(col, uC, smoothstep(0.55, 0.0, r) * 0.55 + rings * 0.08);
        if (uStars > 0.5) {
          vec2 g = floor(vUv * vec2(26.0, 32.0));
          float s = step(0.965, h(g)) * (0.6 + 0.4 * sin(uTime * 3.0 + h(g + 3.1) * 6.28));
          col += vec3(s);
        }
        float edge = smoothstep(0.0, 0.08, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));
        gl_FragColor = vec4(col * 1.15, 0.94 * edge + 0.06);
        #include <colorspace_fragment>
      }`,
  });
}

/** Voxel points inside a sphere shell, for small floating icons. */
function voxelBall(r: number, size: number, color: (x: number, y: number, z: number) => number, shell = 1.2) {
  const pts: { p: THREE.Vector3; c: number }[] = [];
  const n = Math.ceil(r);
  for (let x = -n; x <= n; x++)
    for (let y = -n; y <= n; y++)
      for (let z = -n; z <= n; z++) {
        const d = Math.hypot(x, y, z);
        if (d <= r && d > r - shell) pts.push({ p: new THREE.Vector3(x, y, z).multiplyScalar(size), c: color(x / r, y / r, z / r) });
      }
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(size, size, size), new THREE.MeshLambertMaterial(), pts.length);
  const m = new THREE.Matrix4();
  const col = new THREE.Color();
  pts.forEach((v, i) => {
    m.makeTranslation(v.p.x, v.p.y, v.p.z);
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, col.setHex(v.c));
  });
  return mesh;
}

export function topicIcon(id: SceneId): THREE.Group {
  const g = new THREE.Group();
  if (id === 'solar') {
    const planet = voxelBall(5, 0.28, (_x, y) => (Math.abs(y) < 0.25 ? 0xd9a066 : Math.abs(y) < 0.55 ? 0xefe3c8 : 0xc58b52));
    const ring = new THREE.Group();
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.08, 0.22), new THREE.MeshLambertMaterial({ color: 0xefe3c8 }), 120);
    const mat = new THREE.Matrix4();
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const r = 2.2 + (i % 3) * 0.24;
      mat.makeTranslation(Math.cos(a) * r, 0, Math.sin(a) * r);
      m.setMatrixAt(i, mat);
    }
    ring.add(m);
    ring.rotation.z = 0.35;
    g.add(planet, ring);
    g.add(glowSprite(0xfbb61b, 6, 0.25));
  } else if (id === 'atom') {
    const ringMat = new THREE.MeshLambertMaterial({ color: 0xd2b98c, emissive: 0x3a2c10 });
    for (let i = 0; i < 3; i++) {
      const t = new THREE.Mesh(new THREE.TorusGeometry(2, 0.09, 8, 48), ringMat);
      t.scale.set(1, 0.42, 1);
      const holder = new THREE.Group();
      holder.add(t);
      holder.rotation.set(0, 0, (i * Math.PI) / 3);
      g.add(holder);
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshBasicMaterial({ color: 0x5fd0d3 }));
      e.position.set(2, 0, 0);
      e.scale.set(1, 1 / 0.42, 1);
      t.add(e);
    }
    const nucleus = new THREE.Group();
    const sp = new THREE.SphereGeometry(0.32, 14, 10);
    const pm = new THREE.MeshLambertMaterial({ color: 0xfbb61b, emissive: 0x4a3000 });
    const nm = new THREE.MeshLambertMaterial({ color: 0xc9cce0 });
    const offs = [
      [0.2, 0.2, 0],
      [-0.2, 0.1, 0.15],
      [0, -0.2, -0.15],
      [0.05, 0, 0.3],
      [-0.1, -0.1, -0.3],
      [0.25, -0.15, 0.1],
    ];
    offs.forEach((o, i) => {
      const s = new THREE.Mesh(sp, i % 2 ? nm : pm);
      s.position.set(o[0], o[1], o[2]);
      nucleus.add(s);
    });
    g.add(nucleus, glowSprite(0x5fd0d3, 6, 0.3));
  } else {
    const cellBall = voxelBall(5.2, 0.27, (x, y) => (Math.abs(x + y) < 0.15 ? 0x8fd8b4 : 0x6cc59a), 1.1);
    (cellBall.material as THREE.MeshLambertMaterial).transparent = true;
    (cellBall.material as THREE.MeshLambertMaterial).opacity = 0.55;
    const nucleus = voxelBall(2, 0.27, () => 0x6b4fa0, 3);
    nucleus.position.set(0.3, 0.2, 0);
    const mito = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.6, 4, 8), new THREE.MeshLambertMaterial({ color: 0xf08a5d }));
    mito.position.set(-0.6, -0.5, 0.4);
    mito.rotation.z = 1;
    g.add(cellBall, nucleus, mito, glowSprite(0xfbb61b, 6, 0.2));
  }
  return g;
}

/** A sign drawn on a canvas, shown as a sprite so it always faces the camera. */
export function signSprite(title: string, sub: string, progressText: string): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 220;
  drawSign(c, title, sub, progressText);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.set(6.4, 6.4 * (220 / 768), 1);
  s.userData.canvas = c;
  return s;
}

export function updateSign(s: THREE.Sprite, title: string, sub: string, progressText: string) {
  drawSign(s.userData.canvas as HTMLCanvasElement, title, sub, progressText);
  (s.material as THREE.SpriteMaterial).map!.needsUpdate = true;
}

function drawSign(c: HTMLCanvasElement, title: string, sub: string, progressText: string) {
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, c.width, c.height);
  const r = 40;
  g.beginPath();
  g.roundRect(8, 8, c.width - 16, c.height - 16, r);
  const grad = g.createLinearGradient(0, 0, c.width, c.height);
  grad.addColorStop(0, 'rgba(4,4,58,0.92)');
  grad.addColorStop(1, 'rgba(29,27,110,0.92)');
  g.fillStyle = grad;
  g.fill();
  g.lineWidth = 6;
  g.strokeStyle = '#ba9d6c';
  g.stroke();
  g.textAlign = 'center';
  // Longer titles (the French ones) are squeezed to stay inside the frame.
  const fit = c.width - 64;
  g.fillStyle = '#ffffff';
  g.font = '800 66px "Nunito Sans", system-ui, sans-serif';
  g.fillText(title, c.width / 2, 92, fit);
  g.fillStyle = '#d2b98c';
  g.font = '700 34px "Nunito Sans", system-ui, sans-serif';
  g.fillText(sub, c.width / 2, 142, fit);
  g.fillStyle = '#5fd0d3';
  g.font = '700 30px "Nunito Sans", system-ui, sans-serif';
  g.fillText(progressText, c.width / 2, 186, fit);
}

export function sparkMesh(): THREE.Group {
  const g = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.34, 0),
    new THREE.MeshLambertMaterial({ color: 0xfbb61b, emissive: 0xc07a00, flatShading: true }),
  );
  core.scale.y = 1.4;
  g.add(core, glowSprite(0xfbb61b, 2.6, 0.55));
  return g;
}

/** The plaza sculpture: an atom of gold orbits, echoing the GCG mark. */
export function monument(): { group: THREE.Group; spin: (t: number) => void } {
  const group = new THREE.Group();
  const ringMat = new THREE.MeshLambertMaterial({ color: 0xd2b98c, emissive: 0x2a1e08 });
  const dotMat = new THREE.MeshLambertMaterial({ color: 0x1d1b6e, emissive: 0x05052b });
  const holders: THREE.Group[] = [];
  const electrons: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const holder = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.16, 10, 72), ringMat);
    ring.scale.set(1, 0.4, 1);
    ring.castShadow = true;
    holder.add(ring);
    holder.rotation.set(0, 0, (i * Math.PI) / 3 + 0.3);
    const e = new THREE.Mesh(new THREE.SphereGeometry(i === 2 ? 0.32 : 0.5, 18, 12), dotMat);
    e.scale.set(1, 2.5, 1);
    e.castShadow = true;
    ring.add(e);
    electrons.push(e);
    holders.push(holder);
    group.add(holder);
  }
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.75, 24, 16),
    new THREE.MeshLambertMaterial({ color: 0xfbb61b, emissive: 0x7a4c00 }),
  );
  group.add(core, glowSprite(0xfbb61b, 7, 0.35));
  const spin = (t: number) => {
    electrons.forEach((e, i) => {
      const a = t * (0.6 + i * 0.15) + i * 2.1;
      e.position.set(Math.cos(a) * 3.4, Math.sin(a) * 3.4, 0);
    });
    group.rotation.y = t * 0.12;
  };
  spin(0);
  return { group, spin };
}
