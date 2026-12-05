/** Top bar, the portal prompt and the dialogs: title card, travel menu, badges and help. */
import { ICON, badgeSvg } from './icons';
import { el, announce } from './dom';
import { openModal } from './modal';
import { progress, BADGES, type SceneId } from '../core/progress';
import { settings, isTouchDevice, type Quality } from '../core/settings';
import { SCENE_INFO } from '../scenes/info';

export interface HudHandlers {
  onTravel(id: SceneId | 'spawn'): void;
  onBack(): void;
}

export class Hud {
  private root = document.getElementById('hud')!;
  private mode: 'hub' | 'scene' | 'none' = 'none';

  constructor(private h: HudHandlers) {
    progress.on((e) => {
      this.update();
      if (e.type === 'badge') this.root.querySelector('.hud-badges')?.classList.add('bump');
    });
  }

  showHub() {
    this.mode = 'hub';
    this.root.innerHTML = `
      <div class="hud-group">
        <div class="hud-brand"><img src="./img/gcg-mark-white.png" alt="GCG" width="30" height="30">
          <div class="txt"><div class="t1">Learning World</div><div class="t2">GCG · R&amp;D concept</div></div></div>
      </div>
      <div class="hud-group">
        <div class="hud-pill hud-points" title="Points"><span class="sr-only">Points:</span>${ICON.spark}<span class="n">0</span></div>
        <button class="hud-pill hud-badges" type="button" aria-label="Badges">${ICON.badge}<span class="n">0</span></button>
        <button class="hud-icon hud-map" type="button" aria-label="Travel menu (M)">${ICON.map}</button>
        <button class="hud-icon hud-help" type="button" aria-label="Help and settings (H)">${ICON.help}</button>
      </div>`;
    this.wire();
  }

  showScene(id: SceneId) {
    this.mode = 'scene';
    const info = SCENE_INFO[id];
    this.root.innerHTML = `
      <div class="hud-group">
        <button class="hud-icon hud-back" type="button" aria-label="Back to the island (Esc)">${ICON.back}</button>
        <div class="scene-title"><b>${info.title}</b><small>${info.subjects}</small></div>
      </div>
      <div class="hud-group">
        <div class="hud-pill hud-points" title="Points"><span class="sr-only">Points:</span>${ICON.spark}<span class="n">0</span></div>
        <button class="hud-pill hud-badges" type="button" aria-label="Badges">${ICON.badge}<span class="n">0</span></button>
        <button class="hud-icon hud-help" type="button" aria-label="Help and settings (H)">${ICON.help}</button>
      </div>`;
    this.wire();
  }

  hide() {
    this.mode = 'none';
    this.root.innerHTML = '';
  }

  private wire() {
    const on = (sel: string, fn: () => void) => {
      const b = this.root.querySelector<HTMLButtonElement>(sel);
      b?.addEventListener('click', (e) => {
        fn();
        // A mouse click shouldn't leave focus on the button, or W A S D would stop moving.
        if ((e as MouseEvent).detail > 0) b.blur();
      });
    };
    on('.hud-badges', () => showBadges());
    on('.hud-map', () => this.travel());
    on('.hud-help', () => showHelp());
    on('.hud-back', () => this.h.onBack());
    this.root.querySelector('.hud-badges')?.addEventListener('animationend', (e) => (e.target as HTMLElement).classList.remove('bump'));
    this.update();
  }

  update() {
    if (this.mode === 'none') return;
    const p = this.root.querySelector('.hud-points .n');
    if (p) p.textContent = String(progress.points);
    const b = this.root.querySelector('.hud-badges .n');
    if (b) b.textContent = `${progress.badgeCount}/${BADGES.length}`;
    this.root.querySelector('.hud-badges')?.setAttribute('aria-label', `Badges: ${progress.badgeCount} of ${BADGES.length}`);
  }

  travel() {
    openModal('Travel menu', (body, close) => {
      body.innerHTML = `<h2>Where to?</h2><p class="lead">Jump straight to a place, or walk there across the island.</p>`;
      const list = el('div', { class: 'travel-list' });
      (Object.keys(SCENE_INFO) as SceneId[]).forEach((id, i) => {
        const info = SCENE_INFO[id];
        const pct = Math.round(progress.sceneProgress(id) * 100);
        const item = el(
          'div',
          { class: 'travel-item' },
          `<div class="sw" style="background:${info.colors}"></div>
           <div><b>${info.title}</b><small>${info.subjects}. ${info.teaser}</small>
           <div class="meter" role="img" aria-label="${pct}% of badges earned"><i style="width:${pct}%"></i></div></div>`,
        );
        const go = el('button', { class: 'btn btn-primary btn-sm', type: 'button', ...(i === 0 ? { 'data-autofocus': '' } : {}) }, 'Go');
        go.setAttribute('aria-label', `Go to ${info.title}`);
        go.addEventListener('click', () => {
          close();
          this.h.onTravel(id);
        });
        item.appendChild(go);
        list.appendChild(item);
      });
      body.appendChild(list);
      const actions = el('div', { class: 'modal-actions' });
      const spawn = el('button', { class: 'btn', type: 'button' }, 'Back to the start point');
      spawn.addEventListener('click', () => {
        close();
        this.h.onTravel('spawn');
      });
      const badges = el('button', { class: 'btn', type: 'button' }, `${ICON.badge} My badges`);
      badges.addEventListener('click', () => showBadges());
      actions.append(spawn, badges);
      body.appendChild(actions);
    });
  }
}

export function showBadges() {
  openModal('Badges', (body) => {
    body.innerHTML = `<h2>Badges</h2><p class="lead">${progress.badgeCount} of ${BADGES.length} earned. Badges are for showing what you understand, not for time spent.</p>`;
    const grid = el('div', { class: 'badge-grid' });
    for (const b of BADGES) {
      const got = progress.hasBadge(b.id);
      grid.appendChild(
        el(
          'div',
          { class: `badge-card ${got ? '' : 'locked'}` },
          `${badgeSvg(b.id, 44)}<div><b>${b.name}</b><small>${got ? 'Earned. ' : ''}${b.how}</small></div>`,
        ),
      );
    }
    body.appendChild(grid);
  });
}

export function controlsHtml() {
  return `<dl class="keys">
    <dt><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> or arrows</dt><dd>Walk. Hold <kbd>Shift</kbd> to run.</dd>
    <dt><kbd>←</kbd> <kbd>→</kbd> or drag</dt><dd>Turn the camera. <kbd>+</kbd> <kbd>−</kbd> or the wheel to zoom.</dd>
    <dt><kbd>Space</kbd></dt><dd>Jump (you also step up single blocks by walking).</dd>
    <dt><kbd>E</kbd> or <kbd>Enter</kbd></dt><dd>Step through a portal when you stand in front of it.</dd>
    <dt><kbd>M</kbd> / <kbd>B</kbd> / <kbd>H</kbd></dt><dd>Travel menu, badges, this help.</dd>
    <dt><kbd>Esc</kbd></dt><dd>Close a window, or go back to the island.</dd>
    <dt><kbd>Tab</kbd></dt><dd>Move through the panels and buttons. Every 3D action has a button.</dd>
  </dl>
  <p class="small muted" style="margin-top:10px">On a phone: drag on the left to walk, drag on the right to look, pinch to zoom.</p>`;
}

export function showHelp() {
  openModal('Help and settings', (body) => {
    body.innerHTML = `<h2>How to play</h2>
      <p class="lead">Walk the island, find the eight golden sparks, and step through a portal to explore. Inside each place: explore first, then try the challenges, then the quiz.</p>
      ${controlsHtml()}
      <h3 style="margin:18px 0 4px;font-size:1.1rem">Settings</h3>
      <div class="toggle-row"><label for="set-motion">Reduce motion<small>Camera cuts instead of flying, animations pause.</small></label>
        <input type="checkbox" class="switch" id="set-motion" ${settings.reducedMotion ? 'checked' : ''}></div>
      <div class="toggle-row"><label for="set-q">Graphics<small>Low is lighter on phones. Applies after reload.</small></label>
        <select class="sel" id="set-q"><option value="auto">Auto</option><option value="low">Low</option><option value="high">High</option></select></div>
      <div class="toggle-row"><label>Progress<small>Saved on this device only. No account, no tracking.</small></label>
        <button class="btn btn-sm" type="button" id="set-reset">Reset progress</button></div>
      <p class="small muted" style="margin-top:14px">A concept by Ghoussoub Consulting Group, Beirut. Original art and code. Science checked against the NASA Planetary Fact Sheet, standard nuclide tables and OpenStax Biology 2e.</p>`;
    const motion = body.querySelector<HTMLInputElement>('#set-motion')!;
    motion.addEventListener('change', () => {
      settings.setReducedMotion(motion.checked);
      announce(motion.checked ? 'Reduced motion on' : 'Reduced motion off');
    });
    const q = body.querySelector<HTMLSelectElement>('#set-q')!;
    q.value = settings.quality;
    q.addEventListener('change', () => {
      settings.setQuality(q.value as Quality);
      if (!body.querySelector('#reload')) {
        const r = el('button', { class: 'btn btn-sm', type: 'button', id: 'reload' }, 'Reload now');
        r.addEventListener('click', () => location.reload());
        q.after(r);
      }
    });
    const reset = body.querySelector<HTMLButtonElement>('#set-reset')!;
    let armed = false;
    reset.addEventListener('click', () => {
      if (!armed) {
        armed = true;
        reset.textContent = 'Tap again to erase';
        return;
      }
      progress.reset();
      reset.textContent = 'Progress erased';
      reset.disabled = true;
      announce('Progress erased');
    });
  });
}

export function showTitle(onStart: () => void) {
  openModal(
    'GCG Learning World',
    (body, close) => {
      body.className = 'title-card';
      body.innerHTML = `
        <div class="logo-row"><div class="org"><img src="./img/gcg-mark-white.png" alt="" width="40" height="40"><span>Ghoussoub<br>Consulting Group</span></div><span class="eyebrow">R&amp;D concept</span></div>
        <h1>Learning <span>World</span></h1>
        <p style="margin:0">Walk a blocky island, step through a portal and explore science from the inside. Find sparks, solve challenges, earn badges.</p>
        <div class="dest-row">
          ${(Object.keys(SCENE_INFO) as SceneId[])
            .map((id) => `<div class="dest"><div class="sw" style="background:${SCENE_INFO[id].colors}"></div><div><b>${SCENE_INFO[id].title}</b><small>${SCENE_INFO[id].subjects}</small></div></div>`)
            .join('')}
        </div>
        <p class="small muted">${isTouchDevice ? 'Drag on the left to walk, on the right to look.' : 'W A S D to walk, drag or arrow keys to look, E to enter a portal, H for help.'} Progress is saved on this device.</p>`;
      const actions = el('div', { class: 'modal-actions' });
      const start = el('button', { class: 'btn btn-primary', type: 'button', 'data-autofocus': '' }, 'Start exploring');
      start.addEventListener('click', () => close());
      const how = el('button', { class: 'btn', type: 'button' }, 'How to play');
      how.addEventListener('click', () => {
        close();
        showHelp();
      });
      actions.append(start, how);
      body.appendChild(actions);
    },
    { onClose: onStart, className: 'title' },
  );
}

/** "Enter The Solar System [E]" bar near a portal. */
export function setPrompt(p: { title: string; sub: string } | null) {
  const node = document.getElementById('prompt')!;
  const act = document.querySelector('.touch-btn.act');
  if (!p) {
    node.hidden = true;
    act?.classList.remove('show');
    return;
  }
  node.innerHTML = `<div>${p.title}<span class="sub">${p.sub}</span></div><kbd>E</kbd>`;
  node.hidden = false;
  act?.classList.add('show');
  announce(`${p.title}. Press E or Enter.`);
}
