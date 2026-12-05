import './styles.css';
import { Engine } from './core/engine';
import { Input } from './core/input';
import { progress, type SceneId } from './core/progress';
import { settings, isTouchDevice } from './core/settings';
import { SPARK_COUNT } from './core/ids';
import { Hub } from './hub/hub';
import { FACTS } from './hub/facts';
import { Hud, setPrompt, showBadges, showHelp, showTitle } from './ui/hud';
import { ScenePanel } from './ui/panel';
import { toast } from './ui/toast';
import { announce, focusCanvas, el } from './ui/dom';
import { badgeSvg, ICON } from './ui/icons';
import { isModalOpen } from './ui/modal';
import { runTransition } from './ui/transition';
import { SCENE_INFO } from './scenes/info';
import type { SceneFactory, ScienceScene, SceneContext } from './scenes/types';

const LOADERS: Record<SceneId, () => Promise<{ default: SceneFactory }>> = {
  solar: () => import('./scenes/solar/solar'),
  atom: () => import('./scenes/atom/atom'),
  cell: () => import('./scenes/cell/cell'),
};

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

function boot() {
  const loaderMsg = document.getElementById('loader-msg')!;
  if (!webglAvailable()) {
    loaderMsg.textContent = 'Sorry: this browser or device cannot show 3D graphics (WebGL is off or missing).';
    return;
  }
  if (isTouchDevice) document.body.classList.add('touch');

  const canvas = document.getElementById('scene') as HTMLCanvasElement;
  const engine = new Engine(canvas);
  const input = new Input(canvas);
  const panel = new ScenePanel();
  const labels = document.getElementById('labels')!;
  let current: { id: SceneId; view: ScienceScene } | null = null;
  let busy = false;

  const hud = new Hud({
    onBack: () => exitScene(),
    onTravel: (id) => {
      if (id === 'spawn') {
        hub.respawn();
        focusCanvas();
      } else void enterScene(id);
    },
  });

  const hub = new Hub(engine, input, {
    onPrompt: setPrompt,
    onEnter: (id) => void enterScene(id),
    onSpark: (i) => {
      progress.find(`spark:${i}`);
      const f = FACTS[i];
      const n = progress.countFound('spark:');
      toast({
        title: `Spark ${n} of ${SPARK_COUNT} · ${f.subject}`,
        body: f.text,
        kind: 'fact',
        duration: 11000,
      });
      announce(`Spark found. ${f.subject}: ${f.text}`);
    },
  });

  // Touch buttons for the island.
  const touch = document.getElementById('touch')!;
  const jump = el('button', { class: 'touch-btn jump', type: 'button', 'aria-hidden': 'true', tabindex: '-1' }, 'Jump');
  const act = el('button', { class: 'touch-btn act', type: 'button', 'aria-hidden': 'true', tabindex: '-1' }, 'Enter');
  jump.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    jump.classList.add('pressed');
    input.hold('Space', true);
  });
  const release = () => {
    jump.classList.remove('pressed');
    input.hold('Space', false);
  };
  jump.addEventListener('pointerup', release);
  jump.addEventListener('pointercancel', release);
  jump.addEventListener('pointerleave', release);
  act.addEventListener('click', () => input.press('KeyE'));
  touch.append(jump, act);
  const setTouchHub = (on: boolean) => {
    jump.style.display = on ? '' : 'none';
    input.setJoystickEnabled(on);
    if (!on) act.classList.remove('show');
  };

  const ctx: SceneContext = { engine, input, panel, labels, canvas };

  /** Keep the 3D view centred in the space the panel leaves free. */
  const fitInset = () => {
    if (!current || panel.root.hidden) {
      engine.setInset(0, 0);
      return;
    }
    const r = panel.root.getBoundingClientRect();
    if (window.innerWidth > 760) engine.setInset(Math.round(window.innerWidth - r.left), 0);
    else engine.setInset(0, Math.round(window.innerHeight - r.top));
  };
  window.addEventListener('resize', fitInset);
  window.addEventListener('panelresize', fitInset);

  async function enterScene(id: SceneId) {
    if (busy || current) return;
    busy = true;
    hub.active = false;
    hub.clearPrompt();
    setTouchHub(false);
    document.body.classList.add('in-scene');
    const info = SCENE_INFO[id];
    try {
      await runTransition(info.eyebrow, info.title, info.steps, async () => {
        const mod = await LOADERS[id]();
        const view = mod.default(ctx);
        current = { id, view };
        engine.setView(view);
        hud.showScene(id);
        fitInset();
      });
      announce(`${info.title}. Use the panel to explore, or drag to look around. Escape goes back to the island.`);
      focusCanvas();
    } catch (err) {
      console.error(err);
      toast({ title: 'Could not open this place', body: 'Check your connection and try again.', icon: ICON.x });
      engine.setView(hub);
      hud.showHub();
      setTouchHub(true);
      hub.active = true;
      document.body.classList.remove('in-scene');
      current = null;
    }
    busy = false;
  }

  async function exitScene() {
    if (busy || !current) return;
    busy = true;
    const { id, view } = current;
    await runTransition(
      'Back to',
      'The island',
      [],
      async () => {
        view.dispose();
        panel.close();
        labels.innerHTML = '';
        current = null;
        engine.setInset(0, 0);
        engine.setView(hub);
        hub.placeAtPortal(id);
        hud.showHub();
        setTouchHub(true);
        document.body.classList.remove('in-scene');
      },
      'out',
    );
    hub.active = true;
    focusCanvas();
    busy = false;
  }

  input.onPress((code) => {
    if (isModalOpen() || busy) return;
    if (code === 'Escape') {
      if (current) void exitScene();
      else if (hub.mode === 'play') showHelp();
      return;
    }
    if (hub.mode !== 'play') return;
    if (code === 'KeyM' && !current) hud.travel();
    else if (code === 'KeyB') showBadges();
    else if (code === 'KeyH') showHelp();
  });

  progress.on((e) => {
    if (e.type !== 'badge') return;
    toast({
      title: `Badge earned: ${e.badge.name}`,
      body: e.badge.how,
      icon: badgeSvg(e.badge.id, 40),
      kind: 'badge',
      duration: 7000,
    });
  });

  settings.onChange(() => hub.refreshSigns());

  engine.setView(hub);
  engine.start();

  // Fonts are needed for the portal signs, so redraw them once loaded.
  document.fonts?.ready.then(() => hub.refreshSigns());

  requestAnimationFrame(() => {
    const loader = document.getElementById('loader')!;
    loader.classList.add('done');
    window.setTimeout(() => loader.remove(), 600);
    hud.hide();
    showTitle(() => {
      hub.mode = 'play';
      hud.showHub();
      setTouchHub(true);
      focusCanvas();
      announce('You are on the island. Walk north to the plaza. Portals are north, east and west.');
    });
  });

  // Debug hooks used by the screenshot script.
  (window as unknown as { gcg: unknown }).gcg = { engine, hub, enterScene, exitScene, progress };
}

boot();
