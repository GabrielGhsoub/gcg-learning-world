import { ICON } from './icons';
import { el, focusCanvas } from './dom';
import { t } from '../core/i18n';

export interface ModalHandle {
  el: HTMLElement;
  close: () => void;
}

let current: ModalHandle | null = null;

export function isModalOpen() {
  return !!current;
}

export function closeModal() {
  current?.close();
}

/**
 * Open a dialog. Focus moves inside and stays there until it closes (Esc, the close
 * button or the backdrop), then returns to where it was, or to the 3D view.
 */
export function openModal(
  label: string,
  build: (body: HTMLElement, close: () => void) => void,
  opts: { onClose?: () => void; dismissable?: boolean; className?: string } = {},
): ModalHandle {
  current?.close();
  const dismissable = opts.dismissable ?? true;
  const previous = document.activeElement as HTMLElement | null;
  const backdrop = el('div', { class: 'modal-backdrop' });
  const box = el('div', {
    class: `modal ${opts.className ?? ''}`,
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': label,
  });
  backdrop.appendChild(box);

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    backdrop.remove();
    document.removeEventListener('keydown', onKey, true);
    if (current === handle) current = null;
    opts.onClose?.();
    if (previous && previous.isConnected && previous !== document.body && previous.id !== 'scene') previous.focus();
    else focusCanvas();
  };

  if (dismissable) {
    const x = el('button', { class: 'btn btn-icon modal-close', type: 'button', 'aria-label': t('Close', 'Fermer') }, ICON.close);
    x.addEventListener('click', close);
    box.appendChild(x);
    backdrop.addEventListener('pointerdown', (e) => {
      if (e.target === backdrop) close();
    });
  }
  const body = el('div');
  box.appendChild(body);
  build(body, close);

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape' && dismissable) {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (e.key === 'Tab') {
      const items = Array.from(
        box.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'),
      ).filter((n) => !n.hasAttribute('disabled') && n.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    // Keep game keys from leaking to the world while a dialog is open.
    e.stopPropagation();
  }
  document.addEventListener('keydown', onKey, true);
  document.getElementById('modal-root')!.appendChild(backdrop);

  const handle: ModalHandle = { el: box, close };
  current = handle;
  const focusTarget = box.querySelector<HTMLElement>('[data-autofocus]') ?? box.querySelector<HTMLElement>('button');
  focusTarget?.focus();
  return handle;
}
