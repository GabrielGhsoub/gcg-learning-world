/** Top bar, the portal prompt and the dialogs: title card, travel menu, badges and help. */
import { ICON, badgeSvg } from './icons';
import { el, announce } from './dom';
import { openModal } from './modal';
import { progress, BADGES, type SceneId } from '../core/progress';
import { settings, isTouchDevice, type Quality } from '../core/settings';
import { t, lang, setLang, LANGS, type Lang } from '../core/i18n';
import { SCENE_INFO } from '../scenes/info';

export interface HudHandlers {
  onTravel(id: SceneId | 'spawn'): void;
  onBack(): void;
}

const L_TOUR = t('Guided tour (3 min)', 'Visite guidée (3 min)');
let startGuidedTour: (() => void) | null = null;
/** The title card and the help window both offer the guided tour; main.ts says how to start it. */
export function onGuidedTour(start: () => void) {
  startGuidedTour = start;
}

const L_POINTS = t('Points', 'Points');
const L_BADGES = t('Badges', 'Badges');
const L_TRAVEL = t('Travel menu', 'Menu de voyage');
const L_HELP = t('Help and settings', 'Aide et réglages');

/** The English / Français buttons. Choosing one reloads the page in that language. */
function langSwitch(): HTMLElement {
  const seg = el('div', { class: 'seg lang-switch', role: 'group', 'aria-label': 'Language / Langue' });
  for (const l of LANGS) {
    const b = el('button', { type: 'button', lang: l.id, 'data-lang': l.id, 'aria-pressed': String(l.id === lang) }, l.label);
    b.addEventListener('click', () => setLang(l.id as Lang));
    seg.appendChild(b);
  }
  return seg;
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
          <div class="txt"><div class="t1">Learning World</div><div class="t2">${t('GCG · R&amp;D concept', 'GCG · concept R&amp;D')}</div></div></div>
      </div>
      <div class="hud-group">
        <div class="hud-pill hud-points" title="${L_POINTS}"><span class="sr-only">${t('Points:', 'Points :')}</span>${ICON.spark}<span class="n">0</span></div>
        <button class="hud-pill hud-badges" type="button" aria-label="${L_BADGES}">${ICON.badge}<span class="n">0</span></button>
        <button class="hud-icon hud-map" type="button" aria-label="${L_TRAVEL} (M)">${ICON.map}</button>
        <button class="hud-icon hud-help" type="button" aria-label="${L_HELP} (H)">${ICON.help}</button>
      </div>`;
    this.wire();
  }

  showScene(id: SceneId) {
    this.mode = 'scene';
    const info = SCENE_INFO[id];
    this.root.innerHTML = `
      <div class="hud-group">
        <button class="hud-icon hud-back" type="button" aria-label="${t('Back to the island (Esc)', 'Retour à l’île (Échap)')}">${ICON.back}</button>
        <div class="scene-title"><b>${info.title}</b><small>${info.subjects}</small></div>
      </div>
      <div class="hud-group">
        <div class="hud-pill hud-points" title="${L_POINTS}"><span class="sr-only">${t('Points:', 'Points :')}</span>${ICON.spark}<span class="n">0</span></div>
        <button class="hud-pill hud-badges" type="button" aria-label="${L_BADGES}">${ICON.badge}<span class="n">0</span></button>
        <button class="hud-icon hud-help" type="button" aria-label="${L_HELP} (H)">${ICON.help}</button>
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
    this.root
      .querySelector('.hud-badges')
      ?.setAttribute('aria-label', t(`Badges: ${progress.badgeCount} of ${BADGES.length}`, `Badges : ${progress.badgeCount} sur ${BADGES.length}`));
  }

  travel() {
    openModal(L_TRAVEL, (body, close) => {
      body.innerHTML = `<h2>${t('Where to?', 'Où aller ?')}</h2><p class="lead">${t(
        'Jump straight to a place, or walk there across the island.',
        'Allez directement à un lieu, ou rejoignez-le à pied en traversant l’île.',
      )}</p>`;
      const list = el('div', { class: 'travel-list' });
      (Object.keys(SCENE_INFO) as SceneId[]).forEach((id, i) => {
        const info = SCENE_INFO[id];
        const pct = Math.round(progress.sceneProgress(id) * 100);
        const item = el(
          'div',
          { class: 'travel-item' },
          `<div class="sw" style="background:${info.colors}"></div>
           <div><b>${info.title}</b><small>${info.subjects}. ${info.teaser}</small>
           <div class="meter" role="img" aria-label="${t(`${pct}% of badges earned`, `${pct} % des badges gagnés`)}"><i style="width:${pct}%"></i></div></div>`,
        );
        const go = el(
          'button',
          { class: 'btn btn-primary btn-sm', type: 'button', 'data-go': id, ...(i === 0 ? { 'data-autofocus': '' } : {}) },
          t('Go', 'Y aller'),
        );
        go.setAttribute('aria-label', t(`Go to ${info.title}`, `Aller : ${info.title}`));
        go.addEventListener('click', () => {
          close();
          this.h.onTravel(id);
        });
        item.appendChild(go);
        list.appendChild(item);
      });
      body.appendChild(list);
      const actions = el('div', { class: 'modal-actions' });
      const spawn = el('button', { class: 'btn', type: 'button' }, t('Back to the start point', 'Retour au point de départ'));
      spawn.addEventListener('click', () => {
        close();
        this.h.onTravel('spawn');
      });
      const badges = el('button', { class: 'btn', type: 'button' }, `${ICON.badge} ${t('My badges', 'Mes badges')}`);
      badges.addEventListener('click', () => showBadges());
      actions.append(spawn, badges);
      body.appendChild(actions);
    });
  }
}

export function showBadges() {
  openModal(L_BADGES, (body) => {
    body.innerHTML = `<h2>${L_BADGES}</h2><p class="lead">${t(
      `${progress.badgeCount} of ${BADGES.length} earned. Badges are for showing what you understand, not for time spent.`,
      `${progress.badgeCount} sur ${BADGES.length} gagnés. Les badges récompensent ce que vous avez compris, pas le temps passé.`,
    )}</p>`;
    const grid = el('div', { class: 'badge-grid' });
    for (const b of BADGES) {
      const got = progress.hasBadge(b.id);
      grid.appendChild(
        el(
          'div',
          { class: `badge-card ${got ? '' : 'locked'}` },
          `${badgeSvg(b.id, 44)}<div><b>${b.name}</b><small>${got ? t('Earned. ', 'Gagné. ') : ''}${b.how}</small></div>`,
        ),
      );
    }
    body.appendChild(grid);
  });
}

export function controlsHtml() {
  return `<dl class="keys">
    <dt>${t(
      '<kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> or arrows',
      '<kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> ou flèches',
    )}</dt><dd>${t(
      'Walk. Hold <kbd>Shift</kbd> to run.',
      'Marcher (<kbd>Z</kbd> <kbd>Q</kbd> <kbd>S</kbd> <kbd>D</kbd> sur un clavier AZERTY). Maintenez <kbd>Maj</kbd> pour courir.',
    )}</dd>
    <dt>${t('<kbd>←</kbd> <kbd>→</kbd> or drag', '<kbd>←</kbd> <kbd>→</kbd> ou glisser')}</dt><dd>${t(
      'Turn the camera. <kbd>+</kbd> <kbd>−</kbd> or the wheel to zoom.',
      'Tourner la caméra. <kbd>+</kbd> <kbd>−</kbd> ou la molette pour zoomer.',
    )}</dd>
    <dt><kbd>${t('Space', 'Espace')}</kbd></dt><dd>${t(
      'Jump (you also step up single blocks by walking).',
      'Sauter (on monte aussi d’un bloc simplement en marchant).',
    )}</dd>
    <dt>${t('<kbd>E</kbd> or <kbd>Enter</kbd>', '<kbd>E</kbd> ou <kbd>Entrée</kbd>')}</dt><dd>${t(
      'Step through a portal when you stand in front of it.',
      'Franchir un portail quand vous êtes devant.',
    )}</dd>
    <dt><kbd>M</kbd> / <kbd>B</kbd> / <kbd>H</kbd></dt><dd>${t('Travel menu, badges, this help.', 'Menu de voyage, badges, cette aide.')}</dd>
    <dt><kbd>${t('Esc', 'Échap')}</kbd></dt><dd>${t('Close a window, or go back to the island.', 'Fermer une fenêtre, ou revenir à l’île.')}</dd>
    <dt><kbd>Tab</kbd></dt><dd>${t(
      'Move through the panels and buttons. Every 3D action has a button.',
      'Passer d’un panneau ou d’un bouton à l’autre. Chaque action en 3D a son bouton.',
    )}</dd>
  </dl>
  <p class="small muted" style="margin-top:10px">${t(
    'On a phone: drag on the left to walk, drag on the right to look, pinch to zoom.',
    'Sur téléphone : glissez à gauche pour marcher, à droite pour regarder, pincez pour zoomer.',
  )}</p>`;
}

export function showHelp() {
  openModal(L_HELP, (body, close) => {
    body.innerHTML = `<h2>${t('How to play', 'Comment jouer')}</h2>
      <p class="lead">${t(
        'Walk the island, find the eight golden sparks, and step through a portal to explore. Inside each place: explore first, then try the challenges, then the quiz.',
        'Parcourez l’île, trouvez les huit étincelles dorées et franchissez un portail pour explorer. Dans chaque lieu : explorez d’abord, puis tentez les défis, puis le quiz.',
      )}</p>
      <p style="margin:0 0 14px"><button class="btn btn-sm btn-teal" type="button" id="help-tour">${ICON.play} ${L_TOUR}</button></p>
      ${controlsHtml()}
      <h3 style="margin:18px 0 4px;font-size:1.1rem">${t('Settings', 'Réglages')}</h3>
      <div class="toggle-row" id="set-lang-row"><label id="set-lang-label">Language / Langue<small>${t(
        'The page reloads in the language you choose.',
        'La page se recharge dans la langue choisie.',
      )}</small></label></div>
      <div class="toggle-row"><label for="set-motion">${t('Reduce motion', 'Réduire les animations')}<small>${t(
        'Camera cuts instead of flying, animations pause.',
        'La caméra change de vue sans survol, les animations s’arrêtent.',
      )}</small></label>
        <input type="checkbox" class="switch" id="set-motion" ${settings.reducedMotion ? 'checked' : ''}></div>
      <div class="toggle-row"><label for="set-q">${t('Graphics', 'Graphismes')}<small>${t(
        'Low is lighter on phones. Applies after reload.',
        '« Bas » est plus léger sur téléphone. S’applique après rechargement.',
      )}</small></label>
        <select class="sel" id="set-q"><option value="auto">Auto</option><option value="low">${t('Low', 'Bas')}</option><option value="high">${t('High', 'Élevé')}</option></select></div>
      <div class="toggle-row"><label>${t('Progress', 'Progression')}<small>${t(
        'Saved on this device only. No account, no tracking.',
        'Enregistrée sur cet appareil uniquement. Ni compte, ni suivi.',
      )}</small></label>
        <button class="btn btn-sm" type="button" id="set-reset">${t('Reset progress', 'Effacer la progression')}</button></div>
      <p class="small muted" style="margin-top:14px">${t(
        'A concept by Ghoussoub Consulting Group, Beirut. Original art and code. Science checked against the NASA Planetary Fact Sheet, standard nuclide tables and OpenStax Biology 2e.',
        'Un concept de Ghoussoub Consulting Group, Beyrouth. Illustrations et code originaux. Contenu scientifique vérifié avec la NASA Planetary Fact Sheet, les tables de nucléides de référence et OpenStax Biology 2e.',
      )}</p>`;
    body.querySelector('#set-lang-row')!.appendChild(langSwitch());
    body.querySelector('#help-tour')!.addEventListener('click', () => {
      close();
      startGuidedTour?.();
    });
    const motion = body.querySelector<HTMLInputElement>('#set-motion')!;
    motion.addEventListener('change', () => {
      settings.setReducedMotion(motion.checked);
      announce(motion.checked ? t('Reduced motion on', 'Animations réduites activées') : t('Reduced motion off', 'Animations réduites désactivées'));
    });
    const q = body.querySelector<HTMLSelectElement>('#set-q')!;
    q.value = settings.quality;
    q.addEventListener('change', () => {
      settings.setQuality(q.value as Quality);
      if (!body.querySelector('#reload')) {
        const r = el('button', { class: 'btn btn-sm', type: 'button', id: 'reload' }, t('Reload now', 'Recharger maintenant'));
        r.addEventListener('click', () => location.reload());
        q.after(r);
      }
    });
    const reset = body.querySelector<HTMLButtonElement>('#set-reset')!;
    let armed = false;
    reset.addEventListener('click', () => {
      if (!armed) {
        armed = true;
        reset.textContent = t('Tap again to erase', 'Touchez encore pour effacer');
        return;
      }
      progress.reset();
      reset.textContent = t('Progress erased', 'Progression effacée');
      reset.disabled = true;
      announce(t('Progress erased', 'Progression effacée'));
    });
  });
}

export function showTitle(onStart: () => void) {
  openModal(
    'GCG Learning World',
    (body, close) => {
      body.className = 'title-card';
      body.innerHTML = `
        <div class="logo-row"><div class="org"><img src="./img/gcg-mark-white.png" alt="" width="40" height="40"><span>Ghoussoub<br>Consulting Group</span></div></div>
        <span class="eyebrow">${t('R&amp;D concept', 'Concept R&amp;D')}</span>
        <h1>Learning <span>World</span></h1>
        <p style="margin:0">${t(
          'Walk a blocky island, step through a portal and explore science from the inside. Find sparks, solve challenges, earn badges.',
          'Parcourez une île en blocs, franchissez un portail et explorez les sciences de l’intérieur. Trouvez des étincelles, relevez des défis, gagnez des badges.',
        )}</p>
        <div class="dest-row">
          ${(Object.keys(SCENE_INFO) as SceneId[])
            .map((id) => `<div class="dest"><div class="sw" style="background:${SCENE_INFO[id].colors}"></div><div><b>${SCENE_INFO[id].title}</b><small>${SCENE_INFO[id].subjects}</small></div></div>`)
            .join('')}
        </div>
        <p class="small muted">${
          isTouchDevice
            ? t('Drag on the left to walk, on the right to look.', 'Glissez à gauche pour marcher, à droite pour regarder.')
            : t(
                'W A S D to walk, drag or arrow keys to look, E to enter a portal, H for help.',
                'W A S D (Z Q S D en AZERTY) pour marcher, glisser ou flèches pour regarder, E pour franchir un portail, H pour l’aide.',
              )
        } ${t('Progress is saved on this device.', 'La progression est enregistrée sur cet appareil.')}</p>`;
      body.querySelector('.logo-row')!.appendChild(langSwitch());
      const actions = el('div', { class: 'modal-actions' });
      const start = el('button', { class: 'btn btn-primary', type: 'button', 'data-autofocus': '', 'data-act': 'start' }, t('Start exploring', 'Commencer l’exploration'));
      start.addEventListener('click', () => close());
      const tour = el('button', { class: 'btn btn-teal', type: 'button', 'data-act': 'tour' }, `${ICON.play} ${L_TOUR}`);
      tour.addEventListener('click', () => {
        close();
        startGuidedTour?.();
      });
      const how = el('button', { class: 'btn', type: 'button', 'data-act': 'how' }, t('How to play', 'Comment jouer'));
      how.addEventListener('click', () => {
        close();
        showHelp();
      });
      actions.append(start, tour, how);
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
  announce(t(`${p.title}. Press E or Enter.`, `${p.title}. Appuyez sur E ou Entrée.`));
}
