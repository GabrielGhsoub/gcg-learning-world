/** The eight fact sparks hidden on the island: one-line facts that join GCG's subjects. */
import { t } from '../core/i18n';

export interface Fact {
  subject: string;
  text: string;
}

const PHYSICS = t('Physics', 'Physique');
const MATHS = t('Maths', 'Maths');
const CHEMISTRY = t('Chemistry', 'Chimie');
const BIOLOGY = t('Biology', 'Biologie');

export const FACTS: Fact[] = [
  {
    subject: PHYSICS,
    text: t(
      'Sunlight takes about 8 minutes 20 seconds to reach Earth: 150 million km at 300,000 km per second.',
      'La lumière du Soleil met environ 8 minutes 20 secondes pour atteindre la Terre : 150 millions de km à 300 000 km par seconde.',
    ),
  },
  {
    subject: MATHS,
    text: t(
      'Fold a 0.1 mm sheet of paper in half 42 times and it would be 0.1 mm × 2⁴² ≈ 440,000 km thick: past the Moon.',
      'Pliez en deux 42 fois une feuille de papier de 0,1 mm : elle ferait 0,1 mm × 2⁴² ≈ 440 000 km d’épaisseur, plus loin que la Lune.',
    ),
  },
  {
    subject: CHEMISTRY,
    text: t(
      'Your body holds about 7 × 10²⁷ atoms, far more than the number of stars in the observable universe.',
      'Votre corps contient environ 7 × 10²⁷ atomes, bien plus que le nombre d’étoiles dans l’Univers observable.',
    ),
  },
  {
    subject: BIOLOGY,
    text: t(
      'Your bone marrow makes roughly 2 to 3 million new red blood cells every second.',
      'Votre moelle osseuse fabrique environ 2 à 3 millions de nouveaux globules rouges chaque seconde.',
    ),
  },
  {
    subject: PHYSICS,
    text: t(
      'With no air, a hammer and a feather fall together. Astronaut David Scott showed it on the Moon in 1971.',
      'Sans air, un marteau et une plume tombent ensemble. L’astronaute David Scott l’a montré sur la Lune en 1971.',
    ),
  },
  {
    subject: MATHS,
    text: t(
      'Kepler found that a planet’s year squared is proportional to its distance cubed: T² ∝ a³. Try it in the Solar System.',
      'Kepler a découvert que le carré de l’année d’une planète est proportionnel au cube de sa distance au Soleil : T² ∝ a³. Vérifiez-le dans le Système solaire.',
    ),
  },
  {
    subject: CHEMISTRY,
    text: t(
      'Water expands by about 9% when it freezes. That is why ice floats and lakes freeze from the top down.',
      'L’eau augmente de volume d’environ 9 % en gelant. C’est pourquoi la glace flotte et les lacs gèlent par le dessus.',
    ),
  },
  {
    subject: BIOLOGY,
    text: t(
      'The DNA in just one of your cells, stretched out, would be about 2 metres long.',
      'L’ADN d’une seule de vos cellules, une fois déroulé, mesurerait environ 2 mètres de long.',
    ),
  },
];
