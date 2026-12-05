/**
 * Turns the voxel grid into one mesh per 16 x 16 chunk. Only faces next to air are
 * kept, and each vertex gets baked corner shading (ambient occlusion) in its colour.
 */
import * as THREE from 'three';
import { B, D, H, W, World } from './world';
import { fbm, hash3 } from '../core/util';

const CHUNK = 16;

const hex = (h: number) => new THREE.Color(h);
const COLORS: Record<number, THREE.Color> = {
  [B.Grass]: hex(0x5cc77f),
  [B.Dirt]: hex(0x9c7a55),
  [B.Sand]: hex(0xead7ab),
  [B.Stone]: hex(0x9aa0b8),
  [B.StoneDark]: hex(0x7d83a1),
  [B.Path]: hex(0xd8c194),
  [B.PathEdge]: hex(0xb7c98e),
  [B.Plaza]: hex(0xeee8dc),
  [B.PlazaGold]: hex(0xba9d6c),
  [B.PlazaNavy]: hex(0x1d1b6e),
  [B.Wood]: hex(0x8a5a3c),
  [B.Leaf]: hex(0x3fbf7f),
  [B.LeafDeep]: hex(0x23936f),
  [B.LeafGold]: hex(0xd9b26a),
  [B.Navy]: hex(0x1d1b6e),
  [B.Gold]: hex(0xc9ab74),
};
const GRASS_B = hex(0x34a372);
const AO_CURVE = [0.5, 0.68, 0.84, 1];

const tmp = new THREE.Color();

function blockColor(b: number, x: number, y: number, z: number, out: THREE.Color) {
  out.copy(COLORS[b] ?? COLORS[B.Stone]);
  if (b === B.Grass) {
    const n = fbm(x / 9, z / 9, 3, 11);
    out.lerp(GRASS_B, Math.max(0, Math.min(1, (n - 0.35) * 1.8)));
  }
  const j = 0.93 + hash3(x, y, z) * 0.12;
  out.multiplyScalar(j);
  return out;
}

export function buildChunks(world: World): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  for (let cz = 0; cz < D; cz += CHUNK)
    for (let cx = 0; cx < W; cx += CHUNK) {
      const g = buildChunk(world, cx, cz);
      if (g) out.push(g);
    }
  return out;
}

function buildChunk(world: World, x0: number, z0: number): THREE.BufferGeometry | null {
  const pos: number[] = [];
  const nor: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const s = (x: number, y: number, z: number) => (world.solid(x, y, z) ? 1 : 0);
  const p = [0, 0, 0];
  const q = [0, 0, 0];
  const ao = [0, 0, 0, 0];
  const CU = [0, 1, 1, 0];
  const CV = [0, 0, 1, 1];

  for (let y = 0; y < H; y++)
    for (let z = z0; z < z0 + CHUNK; z++)
      for (let x = x0; x < x0 + CHUNK; x++) {
        const b = world.get(x, y, z);
        if (b === B.Air) continue;
        blockColor(b, x, y, z, tmp);
        const blk = [x, y, z];
        for (let a = 0; a < 3; a++)
          for (const sgn of [1, -1]) {
            q[0] = x;
            q[1] = y;
            q[2] = z;
            q[a] += sgn;
            if (world.solid(q[0], q[1], q[2])) continue;
            // Skip the bottom of the world and faces under the sea floor nobody sees.
            if (a === 1 && sgn < 0 && y === 0) continue;
            const u = (a + 1) % 3;
            const v = (a + 2) % 3;
            const base = pos.length / 3;
            for (let c = 0; c < 4; c++) {
              const cu = CU[c];
              const cv = CV[c];
              p[a] = blk[a] + (sgn > 0 ? 1 : 0);
              p[u] = blk[u] + cu;
              p[v] = blk[v] + cv;
              pos.push(p[0], p[1], p[2]);
              const du = cu ? 1 : -1;
              const dv = cv ? 1 : -1;
              const n1 = [q[0], q[1], q[2]];
              n1[u] += du;
              const n2 = [q[0], q[1], q[2]];
              n2[v] += dv;
              const n3 = [q[0], q[1], q[2]];
              n3[u] += du;
              n3[v] += dv;
              const s1 = s(n1[0], n1[1], n1[2]);
              const s2 = s(n2[0], n2[1], n2[2]);
              const s3 = s(n3[0], n3[1], n3[2]);
              const o = s1 && s2 ? 0 : 3 - (s1 + s2 + s3);
              ao[c] = o;
              const k = AO_CURVE[o];
              col.push(tmp.r * k, tmp.g * k, tmp.b * k);
              const nn = [0, 0, 0];
              nn[a] = sgn;
              nor.push(nn[0], nn[1], nn[2]);
            }
            // Choose the diagonal that keeps dark corners in their corner.
            const flip = ao[0] + ao[2] > ao[1] + ao[3];
            const order = flip ? [0, 1, 2, 0, 2, 3] : [1, 2, 3, 1, 3, 0];
            if (sgn > 0) for (const o of order) idx.push(base + o);
            else for (let i = order.length - 1; i >= 0; i--) idx.push(base + order[i]);
          }
      }
  if (!idx.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
  g.computeBoundingSphere();
  return g;
}
