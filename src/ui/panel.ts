/**
 * The side panel of a science scene: a goal line ("Next: ...") and three tabs:
 * Explore, Challenges and Quiz. On phones it becomes a bottom sheet that can fold away.
 */
import { el } from './dom';
import { t } from '../core/i18n';

export interface TabDef {
  id: string;
  label: string;
  count?: () => string;
  build: (body: HTMLElement) => void;
}

export class ScenePanel {
  readonly root = document.getElementById('panel')!;
  private tabs: TabDef[] = [];
  private bodies = new Map<string, HTMLElement>();
  private buttons = new Map<string, HTMLButtonElement>();
  private goalEl!: HTMLElement;
  current = '';
  private onSelect: ((id: string) => void) | null = null;

  open(tabs: TabDef[], onSelect?: (id: string) => void) {
    this.tabs = tabs;
    this.onSelect = onSelect ?? null;
    this.bodies.clear();
    this.buttons.clear();
    this.root.innerHTML = '';
    this.root.hidden = false;
    this.root.classList.remove('collapsed');
    this.root.setAttribute('aria-label', t('Science panel', 'Panneau de sciences'));

    const toggle = el('button', { class: 'panel-toggle', type: 'button', 'aria-label': t('Fold or unfold the panel', 'Replier ou déplier le panneau'), 'aria-expanded': 'true' }, '<span></span>');
    toggle.addEventListener('click', () => {
      const c = this.root.classList.toggle('collapsed');
      toggle.setAttribute('aria-expanded', String(!c));
      this.changed();
    });
    const head = el('div', { class: 'panel-head' });
    this.goalEl = el('div', { class: 'panel-goal', role: 'status' });
    head.appendChild(this.goalEl);
    const list = el('div', { class: 'tabs', role: 'tablist', 'aria-label': t('Sections', 'Sections') });
    this.root.append(toggle, head, list);

    tabs.forEach((t) => {
      const b = el('button', {
        class: 'tab',
        role: 'tab',
        type: 'button',
        id: `tab-${t.id}`,
        'aria-controls': `tp-${t.id}`,
        'aria-selected': 'false',
        tabindex: '-1',
      });
      b.addEventListener('click', () => this.select(t.id, true));
      b.addEventListener('keydown', (e) => {
        const i = this.tabs.findIndex((x) => x.id === t.id);
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const n = (i + (e.key === 'ArrowRight' ? 1 : this.tabs.length - 1)) % this.tabs.length;
          this.select(this.tabs[n].id, true);
          this.buttons.get(this.tabs[n].id)!.focus();
        }
      });
      list.appendChild(b);
      this.buttons.set(t.id, b);
      const body = el('div', { class: 'tabpanel', role: 'tabpanel', id: `tp-${t.id}`, 'aria-labelledby': `tab-${t.id}`, tabindex: '0' });
      body.hidden = true;
      this.root.appendChild(body);
      this.bodies.set(t.id, body);
      t.build(body);
    });
    this.updateCounts();
    this.select(tabs[0].id);
  }

  select(id: string, user = false) {
    this.current = id;
    for (const [tid, b] of this.buttons) {
      const on = tid === id;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      this.bodies.get(tid)!.hidden = !on;
    }
    if (user && this.root.classList.contains('collapsed')) {
      this.root.classList.remove('collapsed');
      this.changed();
    }
    this.onSelect?.(id);
  }

  /** Tell the engine the panel's size changed (after the CSS transition). */
  private changed() {
    window.setTimeout(() => window.dispatchEvent(new Event('panelresize')), 280);
  }

  body(id: string) {
    return this.bodies.get(id)!;
  }

  setGoal(html: string) {
    this.goalEl.innerHTML = html;
  }

  updateCounts() {
    for (const t of this.tabs) {
      const b = this.buttons.get(t.id);
      if (!b) continue;
      const c = t.count?.() ?? '';
      b.innerHTML = `${t.label}${c ? `<span class="count">${c}</span>` : ''}`;
    }
  }

  /** Re-run a tab's builder (for simple tabs that are cheap to redraw). */
  rebuild(id: string) {
    const t = this.tabs.find((x) => x.id === id);
    const body = this.bodies.get(id);
    if (!t || !body) return;
    const scroll = body.scrollTop;
    body.innerHTML = '';
    t.build(body);
    body.scrollTop = scroll;
  }

  close() {
    this.root.hidden = true;
    this.root.innerHTML = '';
    this.tabs = [];
  }
}

export function goalHtml(label: string, text: string) {
  return `<div><b>${label}</b>${text}</div>`;
}
