/**
 * The explorer: a small blocky figure in a deep-blue suit with a gold visor (original
 * design), its movement against the voxel grid, and the third-person camera.
 */
import * as THREE from 'three';
import { World, SEA, W, D } from './world';
import type { Input } from '../core/input';
import { clamp, damp } from '../core/util';
import { settings } from '../core/settings';

const RADIUS = 0.3;
const HEIGHT = 1.7;
const GRAVITY = 26;
const JUMP = 8.6;
const WALK = 4.4;
const RUN = 7.2;

function box(w: number, h: number, d: number, color: number, emissive = 0) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshLambertMaterial({ color, emissive, emissiveIntensity: emissive ? 1 : 0 }),
  );
  m.castShadow = true;
  return m;
}

export class Player {
  readonly group = new THREE.Group();
  readonly pos = new THREE.Vector3();
  private vel = new THREE.Vector3();
  private onGround = false;
  private visualY = 0;
  private heading = 0;
  private walkPhase = 0;
  private legL: THREE.Object3D;
  private legR: THREE.Object3D;
  private armL: THREE.Object3D;
  private armR: THREE.Object3D;
  private body: THREE.Object3D;
  private shadow: THREE.Mesh;
  // Camera rig.
  yaw = 0;
  pitch = 0.32;
  dist = 7.5;
  private camPos = new THREE.Vector3();
  private camTarget = new THREE.Vector3();
  private first = true;
  private tmp = new THREE.Vector3();
  private move = new THREE.Vector3();

  constructor(private world: World) {
    const g = this.group;
    const navy = 0x232187;
    const body = new THREE.Group();
    this.body = body;
    g.add(body);
    const torso = box(0.62, 0.62, 0.4, navy);
    torso.position.y = 0.95;
    const belt = box(0.64, 0.09, 0.42, 0xba9d6c);
    belt.position.y = 0.68;
    const badge = box(0.16, 0.16, 0.02, 0xfbb61b, 0x6a4a00);
    badge.position.set(0.15, 1.08, 0.21);
    const pack = box(0.46, 0.5, 0.2, 0x1fa2a6);
    pack.position.set(0, 0.98, -0.29);
    const head = box(0.56, 0.5, 0.52, 0xf2f4f7);
    head.position.y = 1.52;
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.26, 0.04),
      new THREE.MeshLambertMaterial({ color: 0xd8b878, emissive: 0x4a3410 }),
    );
    visor.position.set(0, 1.54, 0.27);
    const antenna = box(0.05, 0.28, 0.05, 0xb3b8da);
    antenna.position.set(0.18, 1.9, 0);
    const tip = box(0.11, 0.11, 0.11, 0xfbb61b, 0xfbb61b);
    tip.position.set(0.18, 2.06, 0);
    body.add(torso, belt, badge, pack, head, visor, antenna, tip);

    const limb = (x: number, y: number, h: number, w: number, color: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, y, 0);
      const m = box(w, h, w, color);
      m.position.y = -h / 2;
      pivot.add(m);
      body.add(pivot);
      return pivot;
    };
    this.legL = limb(-0.16, 0.64, 0.62, 0.24, 0x16145e);
    this.legR = limb(0.16, 0.64, 0.62, 0.24, 0x16145e);
    this.armL = limb(-0.42, 1.22, 0.56, 0.18, navy);
    this.armR = limb(0.42, 1.22, 0.56, 0.18, navy);

    this.shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.45, 20),
      new THREE.MeshBasicMaterial({ color: 0x04043a, transparent: true, opacity: 0.32, depthWrite: false }),
    );
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.renderOrder = 1;
  }

  get shadowMesh() {
    return this.shadow;
  }

  spawn(x: number, z: number, yaw: number) {
    const top = this.world.columnTop(Math.floor(x), Math.floor(z));
    this.pos.set(x, top + 1, z);
    this.visualY = this.pos.y;
    this.vel.set(0, 0, 0);
    this.yaw = yaw;
    this.heading = yaw + Math.PI;
    this.first = true;
  }

  /** True if the player's box at (x, y, z) would overlap a solid block, the sea or the edge. */
  private hits(x: number, y: number, z: number): boolean {
    const x0 = Math.floor(x - RADIUS);
    const x1 = Math.floor(x + RADIUS);
    const z0 = Math.floor(z - RADIUS);
    const z1 = Math.floor(z + RADIUS);
    const y0 = Math.floor(y);
    const y1 = Math.floor(y + HEIGHT - 0.01);
    for (let bx = x0; bx <= x1; bx++)
      for (let bz = z0; bz <= z1; bz++) {
        if (bx < 0 || bz < 0 || bx >= W || bz >= D) return true;
        const water = this.world.isWater(bx, bz);
        for (let by = y0; by <= y1; by++) {
          if (this.world.solid(bx, by, bz)) return true;
          if (water && by <= SEA + 3) return true;
        }
      }
    return false;
  }

  update(dt: number, input: Input) {
    // Camera turn from keys and drag.
    const look = input.consumeLook();
    this.yaw -= look.dx * 0.0055;
    this.pitch = clamp(this.pitch + look.dy * 0.0045, -0.25, 1.25);
    if (input.down('ArrowLeft')) this.yaw += 2.3 * dt;
    if (input.down('ArrowRight')) this.yaw -= 2.3 * dt;
    if (input.down('PageUp')) this.pitch = clamp(this.pitch - 1.2 * dt, -0.25, 1.25);
    if (input.down('PageDown')) this.pitch = clamp(this.pitch + 1.2 * dt, -0.25, 1.25);
    const z = input.consumeZoom();
    if (input.down('Equal', 'NumpadAdd')) this.dist -= 8 * dt;
    if (input.down('Minus', 'NumpadSubtract')) this.dist += 8 * dt;
    this.dist = clamp(this.dist + z * 0.9, 3.2, 14);

    // Movement relative to the camera.
    let fx = 0;
    let fz = 0;
    if (input.down('KeyW', 'ArrowUp')) fz += 1;
    if (input.down('KeyS', 'ArrowDown')) fz -= 1;
    if (input.down('KeyD')) fx += 1;
    if (input.down('KeyA')) fx -= 1;
    if (input.joy.active) {
      fx += input.joy.x;
      fz -= input.joy.y;
    }
    const len = Math.hypot(fx, fz);
    if (len > 1) {
      fx /= len;
      fz /= len;
    }
    const speed = input.down('ShiftLeft', 'ShiftRight') || (input.joy.active && Math.hypot(input.joy.x, input.joy.y) > 0.95) ? RUN : WALK;
    // Camera looks along -forward; forward on the ground is away from the camera.
    const sin = Math.sin(this.yaw);
    const cos = Math.cos(this.yaw);
    const forwardX = -sin;
    const forwardZ = -cos;
    const rightX = cos;
    const rightZ = -sin;
    this.move.set(forwardX * fz + rightX * fx, 0, forwardZ * fz + rightZ * fx).multiplyScalar(speed);
    const k = damp(this.onGround ? 14 : 4, dt);
    this.vel.x += (this.move.x - this.vel.x) * k;
    this.vel.z += (this.move.z - this.vel.z) * k;

    if (input.down('Space') && this.onGround) {
      this.vel.y = JUMP;
      this.onGround = false;
    }
    this.vel.y -= GRAVITY * dt;
    if (this.vel.y < -30) this.vel.y = -30;

    // Horizontal, one axis at a time, with automatic one-block step-up.
    this.stepAxis(this.vel.x * dt, 0);
    this.stepAxis(0, this.vel.z * dt);

    // Vertical.
    const ny = this.pos.y + this.vel.y * dt;
    if (!this.hits(this.pos.x, ny, this.pos.z)) {
      this.pos.y = ny;
      this.onGround = false;
    } else if (this.vel.y < 0) {
      this.pos.y = Math.floor(ny) + 1;
      if (this.hits(this.pos.x, this.pos.y, this.pos.z)) this.pos.y = Math.ceil(this.pos.y);
      this.vel.y = 0;
      this.onGround = true;
    } else {
      this.vel.y = 0;
    }
    if (!this.onGround && this.hits(this.pos.x, this.pos.y - 0.05, this.pos.z) && this.vel.y <= 0) this.onGround = true;
    if (this.pos.y < -10) this.spawn(32.5, 51.5, 0);

    // Visuals: smooth step-ups, face the direction of travel, swing limbs.
    this.visualY += (this.pos.y - this.visualY) * damp(18, dt);
    if (Math.abs(this.pos.y - this.visualY) > 1.5) this.visualY = this.pos.y;
    this.group.position.set(this.pos.x, this.visualY, this.pos.z);
    const hs = Math.hypot(this.vel.x, this.vel.z);
    if (hs > 0.3) {
      const target = Math.atan2(this.vel.x, this.vel.z);
      let d = target - this.heading;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      this.heading += d * damp(12, dt);
    }
    this.group.rotation.y = this.heading;
    this.walkPhase += hs * dt * 2.2;
    const swing = Math.min(hs / WALK, 1.3) * 0.7 * (this.onGround ? 1 : 0.3);
    const sw = Math.sin(this.walkPhase) * swing;
    this.legL.rotation.x = sw;
    this.legR.rotation.x = -sw;
    this.armL.rotation.x = -sw * 0.9;
    this.armR.rotation.x = sw * 0.9;
    this.body.position.y = settings.reducedMotion ? 0 : Math.abs(Math.sin(this.walkPhase)) * swing * 0.06;

    // Blob shadow on the ground below.
    const gx = Math.floor(this.pos.x);
    const gz = Math.floor(this.pos.z);
    let gy = Math.floor(this.pos.y) - 1;
    while (gy > 0 && !this.world.solid(gx, gy, gz)) gy--;
    this.shadow.position.set(this.pos.x, gy + 1.02, this.pos.z);
    const hgt = this.pos.y - (gy + 1);
    (this.shadow.material as THREE.MeshBasicMaterial).opacity = Math.max(0.08, 0.32 - hgt * 0.06);
  }

  private stepAxis(dx: number, dz: number) {
    if (dx === 0 && dz === 0) return;
    const nx = this.pos.x + dx;
    const nz = this.pos.z + dz;
    if (!this.hits(nx, this.pos.y, nz)) {
      this.pos.x = nx;
      this.pos.z = nz;
      return;
    }
    // Step up one block if there's room.
    if (this.onGround && !this.hits(nx, this.pos.y + 1.01, nz) && !this.hits(this.pos.x, this.pos.y + 1.01, this.pos.z)) {
      this.pos.x = nx;
      this.pos.z = nz;
      this.pos.y = Math.floor(this.pos.y + 1.01);
      return;
    }
    if (dx !== 0) this.vel.x = 0;
    if (dz !== 0) this.vel.z = 0;
  }

  /** Third-person camera that orbits the explorer and pulls in when terrain is in the way. */
  updateCamera(cam: THREE.PerspectiveCamera, dt: number) {
    const target = this.tmp.set(this.pos.x, this.visualY + 1.45, this.pos.z);
    const cp = Math.cos(this.pitch);
    const dir = new THREE.Vector3(Math.sin(this.yaw) * cp, Math.sin(this.pitch), Math.cos(this.yaw) * cp);
    let d = this.dist;
    for (let s = 0.4; s < this.dist; s += 0.2) {
      const x = target.x + dir.x * s;
      const y = target.y + dir.y * s;
      const z = target.z + dir.z * s;
      if (this.world.solid(Math.floor(x), Math.floor(y), Math.floor(z))) {
        d = Math.max(1.2, s - 0.35);
        break;
      }
    }
    const want = new THREE.Vector3().copy(target).addScaledVector(dir, d);
    if (this.first || settings.reducedMotion) {
      this.camPos.copy(want);
      this.camTarget.copy(target);
      this.first = false;
    } else {
      this.camPos.lerp(want, damp(14, dt));
      this.camTarget.lerp(target, damp(20, dt));
    }
    cam.position.copy(this.camPos);
    cam.lookAt(this.camTarget);
  }
}
