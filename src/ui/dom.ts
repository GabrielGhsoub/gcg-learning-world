/** Tiny DOM helpers. All markup here is our own text, never user input. */
export const $ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector(sel) as T;

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> = {},
  html = '',
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (html) e.innerHTML = html;
  return e;
}

const live = () => document.getElementById('live')!;
let liveTimer = 0;
/** Read a short message to screen-reader users. */
export function announce(msg: string) {
  const l = live();
  l.textContent = '';
  window.clearTimeout(liveTimer);
  liveTimer = window.setTimeout(() => (l.textContent = msg), 60);
}

/** Return keyboard focus to the 3D view. */
export function focusCanvas() {
  const c = document.getElementById('scene') as HTMLCanvasElement | null;
  c?.focus({ preventScroll: true });
}

/** True when keys should drive the game (focus is not in a form control or panel). */
export function gameHasFocus(): boolean {
  const a = document.activeElement;
  if (!a || a === document.body) return true;
  return a.id === 'scene';
}
