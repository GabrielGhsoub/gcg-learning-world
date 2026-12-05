/**
 * The island: a 64 x 64 voxel heightmap with a plaza, gold paths, three portal arches,
 * trees and rocks. Generated from a fixed seed, so every student sees the same island.
 */
import type { SceneId } from '../core/progress';
import { fbm, hash3, mulberry32, smoothstep, lerp } from '../core/util';

export const W = 64;
export const D = 64;
export const H = 40;
export const SEA = 4;
/** Top block of the plaza; people walk at PLAZA + 1. */
export const PLAZA = 6;
export const WATER_Y = SEA + 0.85;
export const CENTER = { x: 32, z: 32 };

export const enum B {
  Air = 0,
  Grass,
  Dirt,
  Sand,
  Stone,
  Path,
  PathEdge,
  Plaza,
  PlazaGold,
  PlazaNavy,
  Wood,
  Leaf,
  LeafDeep,
  LeafGold,
  Navy,
  Gold,
  StoneDark,
}

export interface PortalSpot {
  id: SceneId;
  /** Centre of the arch opening, in world units (column centre). */
  x: number;
  z: number;
  /** 'x' when the arch spans the x axis (it faces along z). */
  span: 'x' | 'z';
  /** Direction the front of the arch faces, along its normal axis. */
  facing: 1 | -1;
}

export const PORTALS: PortalSpot[] = [
  { id: 'solar', x: 32.5, z: 13.5, span: 'x', facing: 1 },
  { id: 'atom', x: 51.5, z: 32.5, span: 'z', facing: -1 },
  { id: 'cell', x: 13.5, z: 32.5, span: 'z', facing: 1 },
];

export const SPAWN = { x: 32.5, z: 51.5 };

export const SPARK_SPOTS: [number, number][] = [
  [27, 25],
  [23, 45],
  [45, 46],
  [46, 19],
  [19, 18],
  [55, 41],
  [9, 24],
  [39, 8],
];

export class World {
  readonly blocks = new Uint8Array(W * H * D);
  /** Top solid block of the ground (before trees), per column. */
  readonly ground = new Int16Array(W * D);
  readonly trees: { x: number; z: number; top: number }[] = [];
  readonly lamps: { x: number; y: number; z: number }[] = [];

  constructor() {
    this.generate();
  }

  idx(x: number, y: number, z: number) {
    return x + z * W + y * W * D;
  }

  get(x: number, y: number, z: number): number {
    if (x < 0 || z < 0 || x >= W || z >= D || y < 0 || y >= H) return B.Air;
    return this.blocks[this.idx(x, y, z)];
  }

  set(x: number, y: number, z: number, b: number) {
    if (x < 0 || z < 0 || x >= W || z >= D || y < 0 || y >= H) return;
    this.blocks[this.idx(x, y, z)] = b;
  }

  solid(x: number, y: number, z: number) {
    return this.get(x, y, z) !== B.Air;
  }

  groundTop(x: number, z: number) {
    if (x < 0 || z < 0 || x >= W || z >= D) return -1;
    return this.ground[x + z * W];
  }

  /** Highest solid block in a column, trees included. */
  columnTop(x: number, z: number) {
    for (let y = H - 1; y >= 0; y--) if (this.solid(x, y, z)) return y;
    return -1;
  }

  /** Columns whose ground is under water can't be walked on. */
  isWater(x: number, z: number) {
    return this.groundTop(x, z) < SEA;
  }

  private generate() {
    const top = new Float32Array(W * D);
    const hills = [
      { x: 46, z: 18, r: 11, h: 7 },
      { x: 18, z: 17, r: 10, h: 6 },
      { x: 17, z: 47, r: 8, h: 3 },
    ];

    // 1. Raw height.
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = (x + 0.5 - CENTER.x) / 30;
        const dz = (z + 0.5 - CENTER.z) / 30;
        const d = Math.hypot(dx, dz);
        const warp = (fbm(x / 13, z / 13, 3, 7) - 0.5) * 0.32;
        const mask = 1 - smoothstep(0.6, 1.0, d + warp);
        const n = fbm(x / 20, z / 20, 4, 3);
        let h = SEA - 4 + mask * (5.5 + n * 6);
        for (const hl of hills) {
          const k = smoothstep(hl.r, 0, Math.hypot(x - hl.x, z - hl.z));
          h += k * hl.h * mask;
        }
        top[x + z * W] = h;
      }
    }

    // 2. Flatten the plaza, the portal pads and the spawn.
    const flatten = (cx: number, cz: number, r: number, blend: number, level: number) => {
      for (let z = 0; z < D; z++)
        for (let x = 0; x < W; x++) {
          const d = Math.hypot(x + 0.5 - cx, z + 0.5 - cz);
          const k = smoothstep(r + blend, r, d);
          if (k > 0) top[x + z * W] = lerp(top[x + z * W], level, k);
        }
    };
    flatten(CENTER.x, CENTER.z, 8.5, 4, PLAZA);
    for (const p of PORTALS) flatten(p.x + (p.span === 'z' ? p.facing * 2 : 0), p.z + (p.span === 'x' ? p.facing * 2 : 0), 5, 3, PLAZA);
    flatten(SPAWN.x, SPAWN.z, 3, 3, SEA + 2);

    // 3. Paths: plaza to each portal and to the spawn, carved to a gentle slope.
    const pathMask = new Float32Array(W * D).fill(99);
    const pathLevel = new Float32Array(W * D);
    const ends: [number, number, number][] = [
      ...PORTALS.map((p) => [p.x + (p.span === 'z' ? p.facing * 3 : 0), p.z + (p.span === 'x' ? p.facing * 3 : 0), PLAZA] as [number, number, number]),
      [SPAWN.x, SPAWN.z - 1, SEA + 2],
    ];
    for (const [ex, ez, eh] of ends) {
      for (let z = 0; z < D; z++)
        for (let x = 0; x < W; x++) {
          const px = x + 0.5;
          const pz = z + 0.5;
          const vx = ex - CENTER.x;
          const vz = ez - CENTER.z;
          const len2 = vx * vx + vz * vz;
          let t = ((px - CENTER.x) * vx + (pz - CENTER.z) * vz) / len2;
          t = Math.max(0, Math.min(1, t));
          const qx = CENTER.x + vx * t;
          const qz = CENTER.z + vz * t;
          const dist = Math.hypot(px - qx, pz - qz);
          const i = x + z * W;
          if (dist < pathMask[i]) {
            pathMask[i] = dist;
            pathLevel[i] = lerp(PLAZA, eh, smoothstep(0.35, 1, t));
          }
        }
    }
    for (let i = 0; i < W * D; i++) {
      const d = pathMask[i];
      if (d < 4.5) top[i] = lerp(pathLevel[i], top[i], smoothstep(1.6, 4.5, d));
    }

    // 4. Fill columns.
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const i = x + z * W;
        const t = Math.max(1, Math.round(top[i]));
        this.ground[i] = t;
        const plazaD = Math.hypot(x + 0.5 - CENTER.x, z + 0.5 - CENTER.z);
        for (let y = 0; y <= t; y++) {
          let b: B;
          if (y < t - 2) b = B.Stone;
          else if (y < t) b = t <= SEA + 1 ? B.Sand : B.Dirt;
          else if (t <= SEA + 1) b = B.Sand;
          else if (t >= 13) b = hash3(x, y, z) > 0.5 ? B.Stone : B.StoneDark;
          else b = B.Grass;
          if (y === t && plazaD < 8.6 && t === PLAZA) {
            const ring = Math.abs(plazaD - 5.6) < 0.55;
            b = plazaD < 1.6 ? B.PlazaNavy : ring ? B.PlazaGold : B.Plaza;
          } else if (y === t && pathMask[i] < 1.35 && t > SEA) {
            b = B.Path;
          } else if (y === t && pathMask[i] < 1.9 && t > SEA && b === B.Grass) {
            b = B.PathEdge;
          }
          this.set(x, y, z, b);
        }
      }
    }

    // 5. Portal arches and pads.
    for (const p of PORTALS) this.buildArch(p);

    // 6. Monument pedestal and lamps on the plaza.
    for (let dz = -1; dz <= 1; dz++)
      for (let dx = -1; dx <= 1; dx++) {
        this.set(CENTER.x + dx, PLAZA + 1, CENTER.z + dz, B.Navy);
        this.set(CENTER.x + dx, PLAZA + 2, CENTER.z + dz, dx === 0 && dz === 0 ? B.Gold : B.Navy);
      }
    for (const [dx, dz] of [
      [-6, -6],
      [6, -6],
      [-6, 6],
      [6, 6],
    ]) {
      const lx = CENTER.x + dx;
      const lz = CENTER.z + dz;
      for (let y = PLAZA + 1; y <= PLAZA + 3; y++) this.set(lx, y, lz, B.Navy);
      this.lamps.push({ x: lx + 0.5, y: PLAZA + 4.5, z: lz + 0.5 });
    }

    // 7. Trees and rocks.
    const rnd = mulberry32(20261205);
    const nearPath = (x: number, z: number, r: number) => pathMask[x + z * W] < r;
    const nearPortal = (x: number, z: number, r: number) =>
      PORTALS.some((p) => Math.hypot(x + 0.5 - p.x, z + 0.5 - p.z) < r);
    const nearSpark = (x: number, z: number, r: number) => SPARK_SPOTS.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < r);
    for (let tries = 0; tries < 900 && this.trees.length < 38; tries++) {
      const x = 3 + Math.floor(rnd() * (W - 6));
      const z = 3 + Math.floor(rnd() * (D - 6));
      const g = this.ground[x + z * W];
      if (this.get(x, g, z) !== B.Grass || g <= SEA + 1) continue;
      if (Math.hypot(x + 0.5 - CENTER.x, z + 0.5 - CENTER.z) < 12) continue;
      if (nearPath(x, z, 3) || nearPortal(x, z, 6.5) || nearSpark(x, z, 3)) continue;
      if (Math.hypot(x + 0.5 - SPAWN.x, z + 0.5 - SPAWN.z) < 5) continue;
      if (this.trees.some((t) => Math.hypot(t.x - x, t.z - z) < 4.6)) continue;
      this.plantTree(x, g, z, rnd);
    }
    for (let tries = 0, n = 0; tries < 300 && n < 14; tries++) {
      const x = 2 + Math.floor(rnd() * (W - 4));
      const z = 2 + Math.floor(rnd() * (D - 4));
      const g = this.ground[x + z * W];
      if (g <= SEA - 1 || this.solid(x, g + 1, z)) continue;
      if (nearPath(x, z, 2.5) || nearPortal(x, z, 6) || nearSpark(x, z, 2)) continue;
      if (Math.hypot(x + 0.5 - CENTER.x, z + 0.5 - CENTER.z) < 11) continue;
      this.set(x, g + 1, z, rnd() > 0.5 ? B.Stone : B.StoneDark);
      if (rnd() > 0.5) this.set(x + 1, g + 1, z, B.Stone);
      if (rnd() > 0.7) this.set(x, g + 2, z, B.StoneDark);
      n++;
    }
  }

  private buildArch(p: PortalSpot) {
    const base = PLAZA + 1;
    const cx = Math.floor(p.x);
    const cz = Math.floor(p.z);
    // Pad in front of and behind the arch.
    for (let a = -4; a <= 4; a++)
      for (let n = -1; n <= 4; n++) {
        const along = a;
        const normal = n * p.facing;
        const x = p.span === 'x' ? cx + along : cx + normal;
        const z = p.span === 'x' ? cz + normal : cz + along;
        const edge = Math.abs(a) === 4 || n === 4;
        this.set(x, PLAZA, z, edge ? B.PlazaGold : B.Plaza);
        for (let y = PLAZA + 1; y < PLAZA + 4; y++) if (this.get(x, y, z) !== B.Air) this.set(x, y, z, B.Air);
      }
    // Frame: 7 wide, 9 tall, opening 5 x 6.
    for (let a = -3; a <= 3; a++)
      for (let y = 0; y < 9; y++) {
        const inOpening = Math.abs(a) <= 2 && y < 6;
        if (inOpening) continue;
        if (y === 8 && Math.abs(a) === 3) continue;
        const x = p.span === 'x' ? cx + a : cx;
        const z = p.span === 'x' ? cz : cz + a;
        const trim = y === 8 || (y === 6 && Math.abs(a) <= 2) || (Math.abs(a) === 3 && y === 0);
        this.set(x, base + y, z, trim ? B.Gold : B.Navy);
      }
  }

  private plantTree(x: number, g: number, z: number, rnd: () => number) {
    const h = 3 + Math.floor(rnd() * 3);
    const roll = rnd();
    const leaf = roll < 0.2 ? B.LeafGold : roll < 0.5 ? B.LeafDeep : B.Leaf;
    for (let y = 1; y <= h; y++) this.set(x, g + y, z, B.Wood);
    const cy = g + h + 1;
    const r = h >= 5 ? 2.6 : 2.2;
    const ri = Math.ceil(r);
    for (let dy = -2; dy <= ri; dy++)
      for (let dz = -ri; dz <= ri; dz++)
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy * 1.25, dz);
          if (d > r + (hash3(x + dx, cy + dy, z + dz) - 0.5) * 0.8) continue;
          if (dx === 0 && dz === 0 && dy < 0) continue;
          if (this.get(x + dx, cy + dy, z + dz) === B.Air) this.set(x + dx, cy + dy, z + dz, leaf);
        }
    this.trees.push({ x, z, top: cy + ri });
  }
}
