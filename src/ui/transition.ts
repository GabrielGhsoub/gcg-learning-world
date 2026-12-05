import { settings } from '../core/settings';
import { el } from './dom';

export interface Step {
  big: string;
  small: string;
}

const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

/**
 * Cover the screen while a scene loads. With motion allowed it plays a short
 * "powers of ten" ladder; with reduced motion it is a plain fade with the title.
 */
export async function runTransition(
  eyebrow: string,
  title: string,
  steps: Step[],
  work: () => Promise<void>,
  direction: 'in' | 'out' = 'in',
) {
  const root = document.getElementById('transition')!;
  const reduce = settings.reducedMotion;
  root.innerHTML = '';
  root.hidden = false;
  if (!reduce) {
    const rings = el('div', { class: `tr-rings ${direction === 'out' ? 'out' : ''}` }, '<i></i><i></i><i></i><i></i>');
    root.appendChild(rings);
  }
  const text = el(
    'div',
    { class: 'tr-text' },
    `<div class="tr-eyebrow">${eyebrow}</div><h2>${title}</h2><div class="tr-scale" aria-live="polite"></div>`,
  );
  root.appendChild(text);
  const scale = text.querySelector('.tr-scale') as HTMLElement;
  await wait(20);
  root.classList.add('on');
  await wait(reduce ? 120 : 380);

  const job = work();
  if (!reduce) {
    for (const s of steps) {
      scale.innerHTML = `${s.big}<small>${s.small}</small>`;
      await wait(560);
    }
  } else if (steps.length) {
    const s = steps[steps.length - 1];
    scale.innerHTML = `${s.big}<small>${s.small}</small>`;
  }
  await job;
  await wait(reduce ? 60 : 200);
  root.classList.remove('on');
  await wait(reduce ? 60 : 380);
  root.hidden = true;
  root.innerHTML = '';
}
