import { gameHasFocus } from '../ui/dom';
import { isModalOpen } from '../ui/modal';
import { t } from './i18n';

interface Ptr {
  kind: 'look' | 'joy';
  x: number;
  y: number;
  sx: number;
  sy: number;
  t: number;
  moved: number;
}

const GAME_KEYS = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
  'ShiftLeft',
  'ShiftRight',
  'Equal',
  'Minus',
  'NumpadAdd',
  'NumpadSubtract',
  'PageUp',
  'PageDown',
]);

/**
 * Keyboard, mouse and touch in one place. Held keys and the joystick are read each
 * frame; drags and wheel turns accumulate until the view consumes them.
 */
export class Input {
  readonly keys = new Set<string>();
  joy = { x: 0, y: 0, active: false };
  joystickEnabled = false;
  private lookDX = 0;
  private lookDY = 0;
  private zoomAcc = 0;
  private pointers = new Map<number, Ptr>();
  private pinchDist = 0;
  private pressFns = new Set<(code: string, e: KeyboardEvent | null) => void>();
  private tapFns = new Set<(x: number, y: number, e: PointerEvent) => void>();
  private moveFns = new Set<(x: number, y: number) => void>();
  private joyBase: HTMLElement;
  private joyKnob: HTMLElement;
  private joyHint: HTMLElement;

  constructor(private canvas: HTMLCanvasElement) {
    const touch = document.getElementById('touch')!;
    this.joyBase = document.createElement('div');
    this.joyBase.className = 'joy-base';
    this.joyKnob = document.createElement('div');
    this.joyKnob.className = 'joy-knob';
    this.joyBase.appendChild(this.joyKnob);
    this.joyHint = document.createElement('div');
    this.joyHint.className = 'joy-hint';
    this.joyHint.textContent = t('Drag here to walk', 'Glissez ici pour marcher');
    touch.append(this.joyHint, this.joyBase);

    window.addEventListener('keydown', (e) => this.onKeyDown(e));
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
    canvas.addEventListener('pointerdown', (e) => this.onDown(e));
    window.addEventListener('pointermove', (e) => this.onMove(e));
    window.addEventListener('pointerup', (e) => this.onUp(e));
    window.addEventListener('pointercancel', (e) => this.onUp(e, true));
    canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.zoomAcc += Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY) / 100, 1.5);
      },
      { passive: false },
    );
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  setJoystickEnabled(on: boolean) {
    this.joystickEnabled = on;
    this.joyHint.style.display = on ? '' : 'none';
    if (!on) this.resetJoy();
  }

  onPress(fn: (code: string, e: KeyboardEvent | null) => void) {
    this.pressFns.add(fn);
    return () => this.pressFns.delete(fn);
  }
  onTap(fn: (x: number, y: number, e: PointerEvent) => void) {
    this.tapFns.add(fn);
    return () => this.tapFns.delete(fn);
  }
  onHover(fn: (x: number, y: number) => void) {
    this.moveFns.add(fn);
    return () => this.moveFns.delete(fn);
  }
  /** Simulate a key from an on-screen button. */
  press(code: string) {
    this.pressFns.forEach((fn) => fn(code, null));
  }
  hold(code: string, down: boolean) {
    if (down) this.keys.add(code);
    else this.keys.delete(code);
  }

  down(...codes: string[]) {
    if (isModalOpen()) return false;
    for (const c of codes) if (this.keys.has(c)) return true;
    return false;
  }

  consumeLook() {
    const r = { dx: this.lookDX, dy: this.lookDY };
    this.lookDX = this.lookDY = 0;
    return r;
  }
  consumeZoom() {
    const z = this.zoomAcc;
    this.zoomAcc = 0;
    return z;
  }

  get dragging() {
    for (const p of this.pointers.values()) if (p.kind === 'look' && p.moved > 4) return true;
    return false;
  }

  private onKeyDown(e: KeyboardEvent) {
    if (isModalOpen()) return;
    const inGame = gameHasFocus();
    if (e.key === 'Escape') {
      this.pressFns.forEach((fn) => fn('Escape', e));
      return;
    }
    if (!inGame) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (GAME_KEYS.has(e.code)) {
      e.preventDefault();
      this.keys.add(e.code);
    }
    if (!e.repeat) this.pressFns.forEach((fn) => fn(e.code, e));
  }

  private onDown(e: PointerEvent) {
    this.canvas.focus({ preventScroll: true });
    if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 2) return;
    const isTouch = e.pointerType !== 'mouse';
    if (isTouch) document.body.classList.add('touch');
    const joyZone = isTouch && this.joystickEnabled && e.clientX < window.innerWidth * 0.45 && !this.joy.active;
    const p: Ptr = {
      kind: joyZone ? 'joy' : 'look',
      x: e.clientX,
      y: e.clientY,
      sx: e.clientX,
      sy: e.clientY,
      t: performance.now(),
      moved: 0,
    };
    this.pointers.set(e.pointerId, p);
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    if (joyZone) {
      this.joy.active = true;
      this.joyHint.style.display = 'none';
      this.joyBase.style.display = 'block';
      this.joyBase.style.left = `${e.clientX}px`;
      this.joyBase.style.top = `${e.clientY}px`;
      this.joyKnob.style.transform = 'translate(0px, 0px)';
    }
    this.updatePinch();
  }

  private onMove(e: PointerEvent) {
    const p = this.pointers.get(e.pointerId);
    if (!p) {
      if (e.pointerType === 'mouse') this.moveFns.forEach((fn) => fn(e.clientX, e.clientY));
      return;
    }
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    p.moved += Math.abs(dx) + Math.abs(dy);
    if (p.kind === 'joy') {
      const R = 52;
      let jx = e.clientX - p.sx;
      let jy = e.clientY - p.sy;
      const len = Math.hypot(jx, jy);
      if (len > R) {
        jx = (jx / len) * R;
        jy = (jy / len) * R;
      }
      this.joyKnob.style.transform = `translate(${jx}px, ${jy}px)`;
      this.joy.x = jx / R;
      this.joy.y = jy / R;
      return;
    }
    const looks = [...this.pointers.values()].filter((q) => q.kind === 'look');
    if (looks.length >= 2) {
      const d = this.pinchDistance(looks);
      if (this.pinchDist > 0) this.zoomAcc += (this.pinchDist - d) / 40;
      this.pinchDist = d;
      return;
    }
    const k = e.pointerType === 'mouse' ? 1 : 1.35;
    this.lookDX += dx * k;
    this.lookDY += dy * k;
  }

  private onUp(e: PointerEvent, cancelled = false) {
    const p = this.pointers.get(e.pointerId);
    if (!p) return;
    this.pointers.delete(e.pointerId);
    if (p.kind === 'joy') this.resetJoy();
    else if (!cancelled && p.moved < 8 && performance.now() - p.t < 450 && this.pointers.size === 0) {
      this.tapFns.forEach((fn) => fn(e.clientX, e.clientY, e));
    }
    this.updatePinch();
  }

  private resetJoy() {
    this.joy.active = false;
    this.joy.x = this.joy.y = 0;
    this.joyBase.style.display = 'none';
  }

  private pinchDistance(looks: Ptr[]) {
    return Math.hypot(looks[0].x - looks[1].x, looks[0].y - looks[1].y);
  }
  private updatePinch() {
    const looks = [...this.pointers.values()].filter((q) => q.kind === 'look');
    this.pinchDist = looks.length >= 2 ? this.pinchDistance(looks) : 0;
  }
}
