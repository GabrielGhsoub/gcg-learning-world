/** Saved progress: discoveries, challenges, quiz scores and badges, kept in localStorage. */
import {
  ATOM_BUILDS,
  ATOM_ELEMENTS_NEEDED,
  CELL_CHALLENGES,
  CELL_PARTS,
  PLANET_IDS,
  QUIZ_PASS,
  SOLAR_CHALLENGES,
  SPARK_COUNT,
} from './ids';
import { t } from './i18n';

export type SceneId = 'solar' | 'atom' | 'cell';

interface Data {
  v: 1;
  found: Record<string, 1>;
  done: Record<string, 1>;
  quiz: Record<string, number>;
  badges: Record<string, number>;
}

export interface BadgeDef {
  id: string;
  name: string;
  how: string;
  scene: SceneId | 'island' | 'all';
  test: (d: Data) => boolean;
}

const countPrefix = (rec: Record<string, 1>, prefix: string) =>
  Object.keys(rec).filter((k) => k.startsWith(prefix)).length;
const all = (rec: Record<string, 1>, prefix: string, ids: readonly string[]) => ids.every((id) => rec[prefix + id]);

export const BADGES: BadgeDef[] = [
  {
    id: 'island-scout',
    name: t('Island Scout', 'Éclaireur de l’île'),
    how: t(`Find all ${SPARK_COUNT} fact sparks on the island.`, `Trouvez les ${SPARK_COUNT} étincelles de savoir de l’île.`),
    scene: 'island',
    test: (d) => countPrefix(d.found, 'spark:') >= SPARK_COUNT,
  },
  {
    id: 'planet-hopper',
    name: t('Planet Hopper', 'Globe-trotteur des planètes'),
    how: t('Visit all eight planets.', 'Visitez les huit planètes.'),
    scene: 'solar',
    test: (d) => all(d.found, 'solar:', PLANET_IDS),
  },
  {
    id: 'space-navigator',
    name: t('Space Navigator', 'Navigateur de l’espace'),
    how: t('Solve the four Solar System challenges.', 'Réussissez les quatre défis du Système solaire.'),
    scene: 'solar',
    test: (d) => all(d.done, 'solar:', SOLAR_CHALLENGES),
  },
  {
    id: 'gravity-guru',
    name: t('Gravity Guru', 'As de la pesanteur'),
    how: t(`Score ${QUIZ_PASS} or more in the Solar System quiz.`, `Obtenez au moins ${QUIZ_PASS} au quiz du Système solaire.`),
    scene: 'solar',
    test: (d) => (d.quiz.solar ?? 0) >= QUIZ_PASS,
  },
  {
    id: 'element-collector',
    name: t('Element Collector', 'Collectionneur d’éléments'),
    how: t(`Build ${ATOM_ELEMENTS_NEEDED} different stable, neutral atoms.`, `Construisez ${ATOM_ELEMENTS_NEEDED} atomes différents, stables et neutres.`),
    scene: 'atom',
    test: (d) => countPrefix(d.found, 'atom:el:') >= ATOM_ELEMENTS_NEEDED,
  },
  {
    id: 'atom-architect',
    name: t('Atom Architect', 'Architecte d’atomes'),
    how: t('Complete all six atom builds.', 'Réussissez les six constructions d’atomes.'),
    scene: 'atom',
    test: (d) => all(d.done, 'atom:', ATOM_BUILDS),
  },
  {
    id: 'atomic-ace',
    name: t('Atomic Ace', 'As de l’atome'),
    how: t(`Score ${QUIZ_PASS} or more in the atom quiz.`, `Obtenez au moins ${QUIZ_PASS} au quiz de l’atome.`),
    scene: 'atom',
    test: (d) => (d.quiz.atom ?? 0) >= QUIZ_PASS,
  },
  {
    id: 'cell-explorer',
    name: t('Cell Explorer', 'Explorateur de la cellule'),
    how: t('Find every part of the cell.', 'Trouvez tous les éléments de la cellule.'),
    scene: 'cell',
    test: (d) => all(d.found, 'cell:', CELL_PARTS),
  },
  {
    id: 'protein-pathfinder',
    name: t('Protein Pathfinder', 'Guide des protéines'),
    how: t('Solve the cell challenges, including the protein pathway.', 'Réussissez les défis de la cellule, y compris le trajet de la protéine.'),
    scene: 'cell',
    test: (d) => all(d.done, 'cell:', CELL_CHALLENGES),
  },
  {
    id: 'cell-scholar',
    name: t('Cell Scholar', 'Expert de la cellule'),
    how: t(`Score ${QUIZ_PASS} or more in the cell quiz.`, `Obtenez au moins ${QUIZ_PASS} au quiz de la cellule.`),
    scene: 'cell',
    test: (d) => (d.quiz.cell ?? 0) >= QUIZ_PASS,
  },
  {
    id: 'gcg-explorer',
    name: t('GCG Explorer', 'Explorateur GCG'),
    how: t('Earn every other badge.', 'Gagnez tous les autres badges.'),
    scene: 'all',
    test: (d) => BADGES.filter((b) => b.id !== 'gcg-explorer').every((b) => d.badges[b.id]),
  },
];

/** A badge's name in the current language. */
export const badgeName = (id: string) => BADGES.find((b) => b.id === id)?.name ?? id;

const KEY = 'gcg-lw-progress-v1';

function empty(): Data {
  return { v: 1, found: {}, done: {}, quiz: {}, badges: {} };
}

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw) as Data;
      if (d && d.v === 1) return { ...empty(), ...d };
    }
  } catch {
    /* ignore */
  }
  return empty();
}

type Listener = (e: { type: 'change' } | { type: 'badge'; badge: BadgeDef }) => void;

class Progress {
  private d: Data = load();
  private listeners = new Set<Listener>();

  on(fn: Listener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  has(id: string) {
    return !!this.d.found[id] || !!this.d.done[id];
  }
  isFound(id: string) {
    return !!this.d.found[id];
  }
  isDone(id: string) {
    return !!this.d.done[id];
  }
  count(prefix: string) {
    return countPrefix(this.d.found, prefix) + countPrefix(this.d.done, prefix);
  }
  countFound(prefix: string) {
    return countPrefix(this.d.found, prefix);
  }
  countDone(prefix: string) {
    return countPrefix(this.d.done, prefix);
  }
  quizBest(scene: SceneId) {
    return this.d.quiz[scene] ?? 0;
  }
  hasBadge(id: string) {
    return !!this.d.badges[id];
  }
  get badgeCount() {
    return Object.keys(this.d.badges).length;
  }
  /** Points shown in the HUD: one per discovery, challenge and best quiz answer. */
  get points() {
    const q = Object.values(this.d.quiz).reduce((a, b) => a + b, 0);
    return Object.keys(this.d.found).length + Object.keys(this.d.done).length + q;
  }

  /** Record a discovery. Returns true the first time. */
  find(id: string): boolean {
    if (this.d.found[id]) return false;
    this.d.found[id] = 1;
    this.commit();
    return true;
  }
  complete(id: string): boolean {
    if (this.d.done[id]) return false;
    this.d.done[id] = 1;
    this.commit();
    return true;
  }
  quizResult(scene: SceneId, score: number) {
    if (score <= (this.d.quiz[scene] ?? 0)) return;
    this.d.quiz[scene] = score;
    this.commit();
  }

  /** Progress through one scene, 0..1, for meters and portal lights. */
  sceneProgress(scene: SceneId): number {
    const b = BADGES.filter((x) => x.scene === scene);
    return b.filter((x) => this.d.badges[x.id]).length / b.length;
  }

  reset() {
    this.d = empty();
    this.save();
    this.listeners.forEach((fn) => fn({ type: 'change' }));
  }

  private commit() {
    const fresh: BadgeDef[] = [];
    // Loop because earning one badge can unlock "GCG Explorer".
    let changed = true;
    while (changed) {
      changed = false;
      for (const b of BADGES) {
        if (!this.d.badges[b.id] && b.test(this.d)) {
          this.d.badges[b.id] = Date.now();
          fresh.push(b);
          changed = true;
        }
      }
    }
    this.save();
    this.listeners.forEach((fn) => fn({ type: 'change' }));
    fresh.forEach((badge) => this.listeners.forEach((fn) => fn({ type: 'badge', badge })));
  }

  private save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.d));
    } catch {
      /* ignore: progress just won't persist */
    }
  }
}

export const progress = new Progress();
