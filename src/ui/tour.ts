/**
 * The guided tour: a three-minute path for showing the demo to someone. A small card walks
 * through one or two highlights in each of the three places. At every step the visitor can
 * try the highlighted control, or press "Show me" and watch. It can be skipped at any time.
 */
import { ICON } from './icons';
import { el, announce } from './dom';
import { openModal } from './modal';
import type { ScenePanel } from './panel';
import type { SceneId } from '../core/progress';
import { settings } from '../core/settings';
import { t } from '../core/i18n';

export const CONTACT_URL = 'https://gcginnovate.com/contact/';

export interface TourHost {
  /** The open place, or null on the island. */
  where(): SceneId | null;
  /** Go straight to a place, from the island or from another place. */
  goTo(id: SceneId): Promise<void>;
  panel: ScenePanel;
}

interface Step {
  scene: SceneId;
  /** The panel tab that holds the control. */
  tab: string;
  /** The control to try. */
  target: string;
  /** The event that counts as trying it. */
  on: 'click' | 'input';
  /** What to do. */
  ask: string;
  /** What to notice once it is done. */
  see: string;
  /** Make sure the control exists (for example, a world must be picked before its card shows). */
  ready?: () => void;
  /** Do it for the visitor. The default is a click on the control. */
  show?: (target: HTMLElement) => void;
}

const click = (sel: string) => document.querySelector<HTMLElement>(sel)?.click();
/** The weight and drop tools sit on a world's card, so a world must be picked first. */
const needCard = () => {
  if (!document.querySelector('#mass')) click('[data-body="jupiter"]');
};

const STEPS: Step[] = [
  {
    scene: 'solar',
    tab: 'explore',
    target: '[data-body="jupiter"]',
    on: 'click',
    ask: t(
      'Pick Jupiter in the list. The camera flies there and a card shows its numbers.',
      'Choisissez Jupiter dans la liste. La caméra s’y rend et une fiche affiche ses données.',
    ),
    see: t(
      'Size, gravity, year, day: the numbers are checked against NASA’s fact sheet.',
      'Taille, pesanteur, année, jour : les données sont vérifiées avec la fiche de la NASA.',
    ),
  },
  {
    scene: 'solar',
    tab: 'explore',
    target: '#mass',
    on: 'input',
    ask: t('Move the mass slider and watch your weight on this world.', 'Déplacez le curseur de masse et observez votre poids sur cet astre.'),
    see: t(
      'Same mass, different weight: the formula W = m·g updates with every move.',
      'Même masse, poids différent : la formule P = m·g se met à jour à chaque mouvement.',
    ),
    ready: needCard,
    show: (target) => {
      const slider = target as HTMLInputElement;
      slider.value = slider.value === '80' ? '45' : '80';
      slider.dispatchEvent(new Event('input', { bubbles: true }));
    },
  },
  {
    scene: 'solar',
    tab: 'explore',
    target: '#drop-btn',
    on: 'click',
    ask: t('Drop a ball from 2 m and compare the fall with Earth.', 'Lâchez une balle de 2 m de haut et comparez la chute avec celle sur Terre.'),
    see: t(
      'Two balls, two gravities, one formula: t = √(2h/g). Next stop: inside an atom.',
      'Deux balles, deux pesanteurs, une seule formule : t = √(2h/g). Prochaine étape : dans un atome.',
    ),
    ready: needCard,
  },
  {
    scene: 'atom',
    tab: 'build',
    target: '[data-act="p+"]',
    on: 'click',
    ask: t('This is a helium atom. Add one proton and see what it becomes.', 'Voici un atome d’hélium. Ajoutez un proton et voyez ce qu’il devient.'),
    see: t(
      'The number of protons decides the element. The name, the charge and the stability all update at once.',
      'C’est le nombre de protons qui détermine l’élément. Le nom, la charge et la stabilité se mettent à jour en même temps.',
    ),
  },
  {
    scene: 'atom',
    tab: 'build',
    target: '[data-v="cloud"]',
    on: 'click',
    ask: t('Switch to the electron cloud.', 'Passez au nuage électronique.'),
    see: t(
      'Electrons are not small planets on rings: the cloud shows where they are likely to be. Next stop: inside a cell.',
      'Les électrons ne sont pas de petites planètes sur des anneaux : le nuage montre où l’on a des chances de les trouver. Prochaine étape : dans une cellule.',
    ),
  },
  {
    scene: 'cell',
    tab: 'explore',
    target: '[data-part="mitochondrion"]',
    on: 'click',
    ask: t('Pick the mitochondria in the list.', 'Choisissez les mitochondries dans la liste.'),
    see: t(
      'The rest of the cell fades so nothing hides them. Each part comes with its job and its real size.',
      'Le reste de la cellule s’estompe pour que rien ne les cache. Chaque élément est présenté avec son rôle et sa taille réelle.',
    ),
  },
  {
    scene: 'cell',
    tab: 'explore',
    target: '#tab-challenges',
    on: 'click',
    ask: t('Open the Challenges tab.', 'Ouvrez l’onglet Défis.'),
    see: t(
      'Every place ends with challenges and a five-question quiz. Badges reward what a student understood, not time spent.',
      'Chaque lieu se termine par des défis et un quiz de cinq questions. Les badges récompensent ce que l’élève a compris, pas le temps passé.',
    ),
  },
];

const L_TOUR = t('Guided tour', 'Visite guidée');

let host: TourHost | null = null;
let coach: HTMLElement | null = null;
/** -1 is the welcome card, then one index per step. */
let index = -1;
let done = false;
let moving = false;
let watch = 0;
let marked: HTMLElement | null = null;

export const tourActive = () => !!host;

/** The card changes how much of the 3D view is free on a phone: let the view re-centre, now and once the panel has settled. */
function refit() {
  window.dispatchEvent(new Event('panelresize'));
  window.setTimeout(() => window.dispatchEvent(new Event('panelresize')), 320);
}

function unmark() {
  marked?.classList.remove('tour-target');
  marked = null;
}

/** Find the step's control, open what hides it, and ring it. */
function mark(scroll: boolean) {
  const step = STEPS[index];
  if (!host || !step || done) return null;
  step.ready?.();
  const target = document.querySelector<HTMLElement>(step.target);
  if (!target) return null;
  if (target !== marked) {
    unmark();
    target.classList.add('tour-target');
    marked = target;
  }
  if (scroll) {
    const root = host.panel.root;
    if (root.classList.contains('collapsed')) root.querySelector<HTMLElement>('.panel-toggle')?.click();
    if (host.panel.current !== step.tab && !target.matches('[role="tab"]')) host.panel.select(step.tab, true);
    target.scrollIntoView({ block: 'center', behavior: settings.reducedMotion ? 'auto' : 'smooth' });
  }
  return target;
}

function onAct(e: Event) {
  const step = STEPS[index];
  if (!step || done || moving || e.type !== step.on) return;
  if (!(e.target as HTMLElement | null)?.closest?.(step.target)) return;
  // Let the demo react first, then show what to notice.
  window.setTimeout(() => {
    if (STEPS[index] !== step || done) return;
    done = true;
    unmark();
    render(false);
  }, 0);
}

function render(focus: boolean) {
  if (!coach || !host) return;
  const step = STEPS[index];
  const hadFocus = focus || coach.contains(document.activeElement);
  const last = index === STEPS.length - 1;
  const text = step
    ? done
      ? step.see
      : step.ask
    : t(
        'Three short stops in about three minutes: the Solar System, an atom and a living cell. At each stop, try the highlighted control yourself, or press Show me.',
        'Trois courtes étapes en trois minutes environ : le Système solaire, un atome et une cellule vivante. À chaque étape, essayez vous-même la commande mise en évidence, ou appuyez sur Montrez-moi.',
      );
  const label = !step ? t('Start', 'Commencer') : !done ? t('Show me', 'Montrez-moi') : last ? t('Finish', 'Terminer') : t('Next', 'Suivant');
  const where = step ? t(`Step ${index + 1} of ${STEPS.length}`, `Étape ${index + 1} sur ${STEPS.length}`) : t('3 minutes', '3 minutes');
  coach.innerHTML = `
    <div class="coach-head"><b>${L_TOUR}</b><span>${where}</span></div>
    <p class="coach-text">${done ? `<span class="coach-ok">${ICON.check}</span>` : ''}${text}</p>
    <div class="coach-meter" aria-hidden="true"><i style="width:${Math.round(((index + (done ? 1 : 0)) / STEPS.length) * 100)}%"></i></div>
    <div class="coach-actions">
      <button class="btn btn-sm" type="button" data-tour="skip">${t('Skip tour', 'Passer la visite')}</button>
      <button class="btn btn-sm btn-primary" type="button" data-tour="next">${label}</button>
    </div>`;
  coach.dataset.step = String(index);
  coach.dataset.state = !step ? 'intro' : done ? 'see' : 'ask';
  coach.querySelector('[data-tour="skip"]')!.addEventListener('click', () => stopTour(true));
  const next = coach.querySelector<HTMLButtonElement>('[data-tour="next"]')!;
  next.addEventListener('click', () => void advance());
  if (hadFocus) next.focus({ preventScroll: true });
  announce(`${L_TOUR}. ${text}`);
  mark(true);
  refit();
}

async function advance() {
  if (!host || moving) return;
  const step = STEPS[index];
  if (step && !done) {
    // "Show me": do the step for the visitor. The click or input it sends is picked up by onAct.
    const target = mark(true);
    if (!target) return;
    if (step.show) step.show(target);
    else target.click();
    return;
  }
  if (index === STEPS.length - 1) {
    finish();
    return;
  }
  index += 1;
  done = false;
  unmark();
  const want = STEPS[index].scene;
  if (host.where() !== want) {
    moving = true;
    coach!.hidden = true;
    await host.goTo(want);
    moving = false;
    if (!host) return;
    if (host.where() !== want) {
      stopTour(false);
      return;
    }
    coach!.hidden = false;
  }
  render(true);
}

/** Keep the ring on the control when the panel redraws, and end the tour if the visitor walks away. */
function tick() {
  if (!host || moving || index < 0) return;
  if (host.where() !== STEPS[index].scene) {
    stopTour(true);
    return;
  }
  if (!done && (!marked || !marked.isConnected)) mark(false);
}

function finish() {
  stopTour(false);
  openModal(
    t('End of the tour', 'Fin de la visite'),
    (body, close) => {
      body.className = 'title-card tour-end';
      body.innerHTML = `
        <div class="logo-row"><div class="org"><img src="./img/gcg-mark-white.png" alt="" width="40" height="40"><span>Ghoussoub<br>Consulting Group</span></div></div>
        <span class="eyebrow">${t('End of the tour', 'Fin de la visite')}</span>
        <h2>${t('GCG brings lessons like this into schools.', 'GCG fait entrer des cours comme celui-ci dans les écoles.')}</h2>
        <p class="lead">${t(
          'Learning World is an R&amp;D concept by Ghoussoub Consulting Group.',
          'Learning World est un concept R&amp;D de Ghoussoub Consulting Group.',
        )}</p>`;
      const actions = el('div', { class: 'modal-actions' });
      const contact = el(
        'a',
        { class: 'btn btn-primary', href: CONTACT_URL, target: '_blank', rel: 'noopener', 'data-autofocus': '', 'data-tour': 'contact' },
        t('Contact GCG', 'Contacter GCG'),
      );
      const more = el('button', { class: 'btn', type: 'button', 'data-tour': 'keep' }, t('Keep exploring', 'Continuer à explorer'));
      more.addEventListener('click', () => close());
      actions.append(contact, more);
      body.appendChild(actions);
    },
    { className: 'title tour-end-card' },
  );
}

export function stopTour(say: boolean) {
  if (!host) return;
  host = null;
  unmark();
  window.clearInterval(watch);
  document.removeEventListener('click', onAct, true);
  document.removeEventListener('input', onAct, true);
  document.body.classList.remove('tour-on');
  coach?.remove();
  coach = null;
  refit();
  if (say) announce(t('Tour ended.', 'Visite terminée.'));
}

export function startTour(h: TourHost) {
  if (host) return;
  host = h;
  index = -1;
  done = false;
  moving = false;
  coach = el('div', { class: 'coach', id: 'coach', role: 'region', 'aria-label': L_TOUR });
  h.panel.root.after(coach);
  document.body.classList.add('tour-on');
  document.addEventListener('click', onAct, true);
  document.addEventListener('input', onAct, true);
  watch = window.setInterval(tick, 400);
  render(true);
}
