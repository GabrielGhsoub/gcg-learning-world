/** Titles, teasers and the "powers of ten" steps shown on the way into each scene. */
import type { SceneId } from '../core/progress';
import type { Step } from '../ui/transition';

export interface SceneInfo {
  title: string;
  subjects: string;
  teaser: string;
  colors: string;
  eyebrow: string;
  steps: Step[];
}

export const SCENE_INFO: Record<SceneId, SceneInfo> = {
  solar: {
    title: 'The Solar System',
    subjects: 'Physics · Maths',
    teaser: 'Fly to the planets: size, gravity and Kepler’s law.',
    colors: 'linear-gradient(135deg,#2a2a8c,#07075b 60%,#fbb61b)',
    eyebrow: 'Leaving the island',
    steps: [
      { big: '10 km up', small: 'Above the clouds' },
      { big: '400 km', small: 'Where the International Space Station orbits' },
      { big: '384,400 km', small: 'The Moon' },
      { big: '150 million km', small: 'The Sun, 8 light-minutes away' },
    ],
  },
  atom: {
    title: 'Inside an Atom',
    subjects: 'Chemistry · Physics',
    teaser: 'Shrink down and build elements from protons, neutrons and electrons.',
    colors: 'linear-gradient(135deg,#1fa2a6,#0b5d73 60%,#efe3c8)',
    eyebrow: 'Shrinking down',
    steps: [
      { big: '1 mm', small: 'A grain of sand' },
      { big: '1 µm', small: 'A bacterium, a thousand times smaller' },
      { big: '1 nm', small: 'A sugar molecule' },
      { big: '0.1 nm', small: 'One atom' },
    ],
  },
  cell: {
    title: 'Inside a Cell',
    subjects: 'Biology',
    teaser: 'Step inside an animal cell and find the parts that keep it alive.',
    colors: 'linear-gradient(135deg,#6cc59a,#2f6b4f 60%,#fbb61b)',
    eyebrow: 'Shrinking down',
    steps: [
      { big: '1 cm', small: 'A fingertip' },
      { big: '1 mm', small: 'A grain of sand' },
      { big: '0.1 mm', small: 'The width of a hair' },
      { big: '20 µm', small: 'One animal cell' },
    ],
  },
};
