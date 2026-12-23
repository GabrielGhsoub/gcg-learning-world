/** Titles, teasers and the "powers of ten" steps shown on the way into each scene. */
import type { SceneId } from '../core/progress';
import type { Step } from '../ui/transition';
import { t } from '../core/i18n';

export interface SceneInfo {
  title: string;
  /** The prompt in front of the portal: "Enter The Solar System". */
  enter: string;
  subjects: string;
  teaser: string;
  colors: string;
  eyebrow: string;
  steps: Step[];
}

export const SCENE_INFO: Record<SceneId, SceneInfo> = {
  solar: {
    title: t('The Solar System', 'Le Système solaire'),
    enter: t('Enter The Solar System', 'Entrer dans le Système solaire'),
    subjects: t('Physics · Maths', 'Physique · Maths'),
    teaser: t('Fly to the planets: size, gravity and Kepler’s law.', 'Volez vers les planètes : taille, pesanteur et loi de Kepler.'),
    colors: 'linear-gradient(135deg,#2a2a8c,#07075b 60%,#fbb61b)',
    eyebrow: t('Leaving the island', 'On quitte l’île'),
    steps: [
      { big: t('10 km up', '10 km d’altitude'), small: t('Above the clouds', 'Au-dessus des nuages') },
      { big: '400 km', small: t('Where the International Space Station orbits', 'L’orbite de la Station spatiale internationale') },
      { big: t('384,400 km', '384 400 km'), small: t('The Moon', 'La Lune') },
      { big: t('150 million km', '150 millions de km'), small: t('The Sun, 8 light-minutes away', 'Le Soleil, à 8 minutes-lumière') },
    ],
  },
  atom: {
    title: t('Inside an Atom', 'Dans un atome'),
    enter: t('Enter Inside an Atom', 'Entrer dans l’atome'),
    subjects: t('Chemistry · Physics', 'Chimie · Physique'),
    teaser: t(
      'Shrink down and build elements from protons, neutrons and electrons.',
      'Rétrécissez et construisez des éléments avec des protons, des neutrons et des électrons.',
    ),
    colors: 'linear-gradient(135deg,#1fa2a6,#0b5d73 60%,#efe3c8)',
    eyebrow: t('Shrinking down', 'On rétrécit'),
    steps: [
      { big: '1 mm', small: t('A grain of sand', 'Un grain de sable') },
      { big: '1 µm', small: t('A bacterium, a thousand times smaller', 'Une bactérie, mille fois plus petite') },
      { big: '1 nm', small: t('A sugar molecule', 'Une molécule de sucre') },
      { big: t('0.1 nm', '0,1 nm'), small: t('One atom', 'Un atome') },
    ],
  },
  cell: {
    title: t('Inside a Cell', 'Dans une cellule'),
    enter: t('Enter Inside a Cell', 'Entrer dans la cellule'),
    subjects: t('Biology', 'Biologie'),
    teaser: t(
      'Step inside an animal cell and find the parts that keep it alive.',
      'Entrez dans une cellule animale et trouvez les éléments qui la font vivre.',
    ),
    colors: 'linear-gradient(135deg,#6cc59a,#2f6b4f 60%,#fbb61b)',
    eyebrow: t('Shrinking down', 'On rétrécit'),
    steps: [
      { big: '1 cm', small: t('A fingertip', 'Le bout d’un doigt') },
      { big: '1 mm', small: t('A grain of sand', 'Un grain de sable') },
      { big: t('0.1 mm', '0,1 mm'), small: t('The width of a hair', 'L’épaisseur d’un cheveu') },
      { big: '20 µm', small: t('One animal cell', 'Une cellule animale') },
    ],
  },
};
