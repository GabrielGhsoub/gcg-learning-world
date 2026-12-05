import * as THREE from 'three';
import { settings, isTouchDevice } from './settings';

/** Anything the engine can render: the island or one of the science scenes. */
export interface View {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  update(dt: number, time: number): void;
  resize?(w: number, h: number): void;
  dispose(): void;
}

/**
 * Owns the renderer and the frame loop. Caps the pixel ratio (lower on phones),
 * lowers it further if frames get slow, and stops drawing while the tab is hidden.
 */
export class Engine {
  readonly renderer: THREE.WebGLRenderer;
  readonly canvas: HTMLCanvasElement;
  view: View | null = null;
  private last = 0;
  private time = 0;
  private running = false;
  private maxRatio: number;
  private ratio: number;
  private frameAvg = 16.7;
  private slowFor = 0;
  private fastFor = 0;
  private hooks = new Set<(dt: number) => void>();
  /** Screen space taken by panels; the 3D view centres itself in the rest. */
  private inset = { right: 0, bottom: 0 };
  fps = 60;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const low = settings.resolvedQuality === 'low';
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !low && window.devicePixelRatio < 2,
      powerPreference: 'high-performance',
      stencil: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.maxRatio = Math.min(window.devicePixelRatio || 1, low || isTouchDevice ? 1.5 : 2);
    this.ratio = this.maxRatio;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.shadowMap.enabled = !low;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    window.addEventListener('resize', () => this.resize());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.stop();
      else this.start();
    });
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.stop();
    });
    canvas.addEventListener('webglcontextrestored', () => this.start());
    this.resize();
  }

  get lowQuality() {
    return settings.resolvedQuality === 'low';
  }

  setView(view: View) {
    this.view = view;
    this.resize();
  }

  onFrame(fn: (dt: number) => void) {
    this.hooks.add(fn);
    return () => this.hooks.delete(fn);
  }

  /** True if a screen point is in the part of the window the 3D view uses: not under the top bar, the side panel or the bottom sheet. */
  inView(x: number, y: number, margin = 12) {
    return y >= 64 && x <= window.innerWidth - this.inset.right - margin && y <= window.innerHeight - this.inset.bottom + margin;
  }

  setInset(right: number, bottom: number) {
    this.inset = { right, bottom };
    this.resize();
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    if (this.view) {
      const cam = this.view.camera;
      const { right: P, bottom: B } = this.inset;
      if (P || B) {
        // Frame the free area (left of the panel, or above the bottom sheet) as if it were the whole
        // screen; the rest of the canvas still draws, under the panel.
        const fw = Math.max(1, w - P);
        const fh = Math.max(1, h - B);
        cam.aspect = fw / fh;
        cam.setViewOffset(fw, fh, 0, 0, w, h);
      } else {
        cam.aspect = w / h;
        cam.clearViewOffset();
      }
      cam.updateProjectionMatrix();
      this.view.resize?.(w, h);
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.renderer.setAnimationLoop((now) => this.frame(now));
  }

  stop() {
    this.running = false;
    this.renderer.setAnimationLoop(null);
  }

  private frame(now: number) {
    const ms = now - this.last;
    this.last = now;
    const dt = Math.min(ms / 1000, 0.05);
    this.time += dt;
    this.adapt(ms);
    this.hooks.forEach((fn) => fn(dt));
    if (this.view) {
      this.view.update(dt, this.time);
      this.renderer.render(this.view.scene, this.view.camera);
    }
  }

  /** Dynamic resolution: drop the pixel ratio when frames are slow, raise it slowly when fast. */
  private adapt(ms: number) {
    if (ms > 250) return; // tab switch or hitch
    this.frameAvg += (ms - this.frameAvg) * 0.05;
    this.fps = 1000 / this.frameAvg;
    if (this.frameAvg > 21) {
      this.slowFor += ms;
      this.fastFor = 0;
    } else if (this.frameAvg < 14.5) {
      this.fastFor += ms;
      this.slowFor = 0;
    } else {
      this.slowFor = this.fastFor = 0;
    }
    if (this.slowFor > 1500 && this.ratio > 0.75) {
      this.ratio = Math.max(0.75, this.ratio - 0.25);
      this.renderer.setPixelRatio(this.ratio);
      this.resize();
      this.slowFor = 0;
    } else if (this.fastFor > 5000 && this.ratio < this.maxRatio) {
      this.ratio = Math.min(this.maxRatio, this.ratio + 0.25);
      this.renderer.setPixelRatio(this.ratio);
      this.resize();
      this.fastFor = 0;
    }
  }
}
