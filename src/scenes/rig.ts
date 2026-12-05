/** Orbit camera for the science scenes: drag, pinch, wheel and arrow keys, with smooth fly-to. */
import * as THREE from 'three';
import type { Input } from '../core/input';
import { clamp, damp } from '../core/util';
import { settings } from '../core/settings';
import { gameHasFocus } from '../ui/dom';

export class OrbitRig {
  target = new THREE.Vector3();
  radius = 30;
  theta = 0.6;
  phi = 1.1;
  private gTarget = new THREE.Vector3();
  private gRadius = 30;
  private gTheta = 0.6;
  private gPhi = 1.1;
  minRadius = 2;
  maxRadius = 200;
  minPhi = 0.12;
  maxPhi = Math.PI - 0.12;
  autoRotate = 0;
  follow: (() => THREE.Vector3) | null = null;
  private idle = 0;

  constructor(private camera: THREE.PerspectiveCamera) {}

  set(target: THREE.Vector3, radius: number, theta: number, phi: number) {
    this.gTarget.copy(target);
    this.target.copy(target);
    this.radius = this.gRadius = radius;
    this.theta = this.gTheta = theta;
    this.phi = this.gPhi = phi;
    this.apply();
  }

  flyTo(target: THREE.Vector3 | null, radius?: number, theta?: number, phi?: number) {
    if (target) this.gTarget.copy(target);
    if (radius !== undefined) this.gRadius = clamp(radius, this.minRadius, this.maxRadius);
    if (theta !== undefined) {
      // Take the short way round.
      let d = theta - this.gTheta;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      this.gTheta += d;
    }
    if (phi !== undefined) this.gPhi = clamp(phi, this.minPhi, this.maxPhi);
  }

  get goalRadius() {
    return this.gRadius;
  }

  update(dt: number, input: Input) {
    const look = input.consumeLook();
    const zoom = input.consumeZoom();
    let active = look.dx !== 0 || look.dy !== 0 || zoom !== 0;
    this.gTheta -= look.dx * 0.006;
    this.gPhi = clamp(this.gPhi - look.dy * 0.006, this.minPhi, this.maxPhi);
    if (gameHasFocus()) {
      if (input.down('ArrowLeft', 'KeyA')) (this.gTheta -= 1.6 * dt), (active = true);
      if (input.down('ArrowRight', 'KeyD')) (this.gTheta += 1.6 * dt), (active = true);
      if (input.down('ArrowUp', 'KeyW')) (this.gPhi = clamp(this.gPhi - 1.2 * dt, this.minPhi, this.maxPhi)), (active = true);
      if (input.down('ArrowDown', 'KeyS')) (this.gPhi = clamp(this.gPhi + 1.2 * dt, this.minPhi, this.maxPhi)), (active = true);
      if (input.down('Equal', 'NumpadAdd')) (this.gRadius *= 1 - 1.2 * dt), (active = true);
      if (input.down('Minus', 'NumpadSubtract')) (this.gRadius *= 1 + 1.2 * dt), (active = true);
    }
    this.gRadius = clamp(this.gRadius * (1 + zoom * 0.12), this.minRadius, this.maxRadius);
    this.idle = active ? 0 : this.idle + dt;
    if (this.autoRotate && this.idle > 4 && !settings.reducedMotion) this.gTheta += this.autoRotate * dt;
    if (this.follow) this.gTarget.copy(this.follow());

    const k = settings.reducedMotion ? 1 : damp(5, dt);
    const kt = settings.reducedMotion ? 1 : damp(7, dt);
    this.target.lerp(this.gTarget, this.target.distanceTo(this.gTarget) < 0.05 ? 1 : kt);
    this.radius += (this.gRadius - this.radius) * k;
    this.theta += (this.gTheta - this.theta) * k;
    this.phi += (this.gPhi - this.phi) * k;
    this.apply();
  }

  private apply() {
    const sp = Math.sin(this.phi);
    this.camera.position.set(
      this.target.x + this.radius * sp * Math.sin(this.theta),
      this.target.y + this.radius * Math.cos(this.phi),
      this.target.z + this.radius * sp * Math.cos(this.theta),
    );
    this.camera.lookAt(this.target);
    // Keep matrices fresh so labels projected this frame line up with what is drawn.
    this.camera.updateMatrixWorld();
  }
}
