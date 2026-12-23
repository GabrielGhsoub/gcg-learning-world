import { ICON } from './icons';
import { el } from './dom';
import { t as tr } from '../core/i18n';

interface ToastOpts {
  title: string;
  body?: string;
  icon?: string;
  kind?: 'badge' | 'fact' | 'info';
  duration?: number;
}

const MAX = 3;

export function toast({ title, body = '', icon = ICON.spark, kind = 'info', duration = 6000 }: ToastOpts) {
  const root = document.getElementById('toasts')!;
  while (root.children.length >= MAX) root.firstElementChild?.remove();
  const t = el(
    'div',
    { class: `toast ${kind}`, role: kind === 'badge' ? 'alert' : 'status' },
    `<div class="ic">${icon}</div><div class="tx"><strong>${title}</strong>${body}</div>
     <button class="x" type="button" aria-label="${tr('Dismiss', 'Fermer')}">${ICON.close}</button>`,
  );
  const close = () => {
    if (!t.isConnected) return;
    t.classList.add('out');
    window.setTimeout(() => t.remove(), 320);
  };
  t.querySelector('.x')!.addEventListener('click', close);
  root.appendChild(t);
  let timer = window.setTimeout(close, duration);
  // Hovering or focusing keeps it open, so people can finish reading.
  t.addEventListener('pointerenter', () => window.clearTimeout(timer));
  t.addEventListener('pointerleave', () => (timer = window.setTimeout(close, 2500)));
  t.addEventListener('focusin', () => window.clearTimeout(timer));
  return close;
}
