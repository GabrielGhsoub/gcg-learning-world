/** User settings: reduced motion and graphics quality, saved in localStorage. */

export type Quality = 'auto' | 'low' | 'high';

interface Stored {
  motion: 'system' | 'reduce' | 'full';
  quality: Quality;
}

const KEY = 'gcg-lw-settings-v1';
const media = window.matchMedia('(prefers-reduced-motion: reduce)');

function load(): Stored {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { motion: 'system', quality: 'auto', ...JSON.parse(raw) };
  } catch {
    /* storage blocked: use defaults */
  }
  return { motion: 'system', quality: 'auto' };
}

const state = load();
const listeners = new Set<() => void>();

export const isTouchDevice = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

export const settings = {
  get reducedMotion(): boolean {
    if (state.motion === 'reduce') return true;
    if (state.motion === 'full') return false;
    return media.matches;
  },
  get motionPref() {
    return state.motion;
  },
  setReducedMotion(on: boolean) {
    state.motion = on ? 'reduce' : media.matches ? 'full' : 'system';
    save();
  },
  get quality(): Quality {
    return state.quality;
  },
  /** Quality after resolving 'auto' for this device. */
  get resolvedQuality(): 'low' | 'high' {
    if (state.quality !== 'auto') return state.quality;
    return isTouchDevice ? 'low' : 'high';
  },
  setQuality(q: Quality) {
    state.quality = q;
    save();
  },
  onChange(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  apply();
  listeners.forEach((fn) => fn());
}

function apply() {
  document.body.classList.toggle('reduce-motion', settings.reducedMotion);
}

media.addEventListener('change', () => {
  apply();
  listeners.forEach((fn) => fn());
});
apply();
