/** Elements 1 to 20 with their stable isotopes (mass numbers), from the standard nuclide tables. */
import type { Question } from '../../ui/quiz';
import { tr } from '../../core/i18n';

export interface Element {
  z: number;
  sym: string;
  name: string;
  /** "of carbon", "du carbone": the name as it reads after "forms of". */
  of: string;
  stable: number[];
}

const RAW: [string, string, string, number[]][] = [
  ['H', tr('Hydrogen', 'Hydrogène'), tr('of hydrogen', 'de l’hydrogène'), [1, 2]],
  ['He', tr('Helium', 'Hélium'), tr('of helium', 'de l’hélium'), [3, 4]],
  ['Li', tr('Lithium', 'Lithium'), tr('of lithium', 'du lithium'), [6, 7]],
  ['Be', tr('Beryllium', 'Béryllium'), tr('of beryllium', 'du béryllium'), [9]],
  ['B', tr('Boron', 'Bore'), tr('of boron', 'du bore'), [10, 11]],
  ['C', tr('Carbon', 'Carbone'), tr('of carbon', 'du carbone'), [12, 13]],
  ['N', tr('Nitrogen', 'Azote'), tr('of nitrogen', 'de l’azote'), [14, 15]],
  ['O', tr('Oxygen', 'Oxygène'), tr('of oxygen', 'de l’oxygène'), [16, 17, 18]],
  ['F', tr('Fluorine', 'Fluor'), tr('of fluorine', 'du fluor'), [19]],
  ['Ne', tr('Neon', 'Néon'), tr('of neon', 'du néon'), [20, 21, 22]],
  ['Na', tr('Sodium', 'Sodium'), tr('of sodium', 'du sodium'), [23]],
  ['Mg', tr('Magnesium', 'Magnésium'), tr('of magnesium', 'du magnésium'), [24, 25, 26]],
  ['Al', tr('Aluminium', 'Aluminium'), tr('of aluminium', 'de l’aluminium'), [27]],
  ['Si', tr('Silicon', 'Silicium'), tr('of silicon', 'du silicium'), [28, 29, 30]],
  ['P', tr('Phosphorus', 'Phosphore'), tr('of phosphorus', 'du phosphore'), [31]],
  ['S', tr('Sulfur', 'Soufre'), tr('of sulfur', 'du soufre'), [32, 33, 34, 36]],
  ['Cl', tr('Chlorine', 'Chlore'), tr('of chlorine', 'du chlore'), [35, 37]],
  ['Ar', tr('Argon', 'Argon'), tr('of argon', 'de l’argon'), [36, 38, 40]],
  ['K', tr('Potassium', 'Potassium'), tr('of potassium', 'du potassium'), [39, 41]],
  ['Ca', tr('Calcium', 'Calcium'), tr('of calcium', 'du calcium'), [40, 42, 43, 44, 46]],
];

export const ELEMENTS: Element[] = RAW.map(([sym, name, of, stable], i) => ({ z: i + 1, sym, name, of, stable }));

/** An isotope's name: "Carbon-14" in English, "Carbone 14" in French. */
export const isotope = (name: string, a: number) => tr(`${name}-${a}`, `${name} ${a}`);

/** Well-known radioactive isotopes get their own note instead of a plain "unstable". */
export const SPECIAL: Record<string, string> = {
  'H-2': tr(
    'Deuterium, or heavy hydrogen. Stable: about 1 hydrogen atom in 6,400 is this kind.',
    'Deutérium, ou hydrogène lourd. Stable : environ 1 atome d’hydrogène sur 6 400 est de ce type.',
  ),
  'H-3': tr(
    'Tritium: radioactive, half-life 12.3 years. Used in glow-in-the-dark signs.',
    'Tritium : radioactif, demi-vie de 12,3 ans. Utilisé dans les panneaux qui brillent dans le noir.',
  ),
  'C-14': tr(
    'Radioactive, half-life 5,730 years. Living things take it in; after death it decays, which lets scientists date old remains.',
    'Radioactif, demi-vie de 5 730 ans. Les êtres vivants en absorbent ; après la mort, il se désintègre, ce qui permet aux scientifiques de dater des restes anciens.',
  ),
  'K-40': tr(
    'Radioactive but very long-lived (half-life 1.25 billion years). It is why bananas are very slightly radioactive.',
    'Radioactif mais à très longue durée de vie (demi-vie de 1,25 milliard d’années). C’est pourquoi les bananes sont très légèrement radioactives.',
  ),
  'Ca-48': tr(
    'Very long-lived: its half-life is about 10¹⁹ years, far longer than the age of the universe.',
    'Très longue durée de vie : sa demi-vie est d’environ 10¹⁹ ans, bien plus que l’âge de l’Univers.',
  ),
  'Be-8': tr('Splits into two helium-4 nuclei almost instantly.', 'Se sépare presque instantanément en deux noyaux d’hélium 4.'),
};

export const SHELL_CAP = [2, 8, 8, 2];

export function shells(e: number): number[] {
  const out: number[] = [];
  let left = e;
  for (const cap of SHELL_CAP) {
    if (left <= 0) break;
    const k = Math.min(cap, left);
    out.push(k);
    left -= k;
  }
  return out;
}

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻' };
export const sup = (s: string) => s.split('').map((c) => SUP[c] ?? c).join('');

export function ionSymbol(sym: string, q: number) {
  if (q === 0) return sym;
  const mag = Math.abs(q) === 1 ? '' : String(Math.abs(q));
  return sym + sup(mag + (q > 0 ? '+' : '-'));
}

export function groupHint(z: number): string {
  const noble = tr('Group 18: a noble gas, very unreactive', 'Groupe 18 : un gaz noble, très peu réactif');
  const alkali = tr('Group 1: an alkali metal, reacts with water', 'Groupe 1 : un métal alcalin, réagit avec l’eau');
  const earth = tr('Group 2: an alkaline earth metal', 'Groupe 2 : un métal alcalino-terreux');
  const halogen = tr('Group 17: a halogen, very reactive', 'Groupe 17 : un halogène, très réactif');
  const map: Record<number, string> = {
    1: tr('Group 1, but a non-metal: a gas', 'Groupe 1, mais un non-métal : un gaz'),
    2: noble,
    3: tr('Group 1: an alkali metal', 'Groupe 1 : un métal alcalin'),
    4: earth,
    5: tr('Group 13', 'Groupe 13'),
    6: tr('Group 14: forms four bonds, the basis of life', 'Groupe 14 : forme quatre liaisons, la base du vivant'),
    7: tr('Group 15', 'Groupe 15'),
    8: tr('Group 16', 'Groupe 16'),
    9: halogen,
    10: noble,
    11: alkali,
    12: earth,
    13: tr('Group 13: a light metal', 'Groupe 13 : un métal léger'),
    14: tr('Group 14: a semiconductor, used in chips', 'Groupe 14 : un semi-conducteur, utilisé dans les puces électroniques'),
    15: tr('Group 15', 'Groupe 15'),
    16: tr('Group 16', 'Groupe 16'),
    17: halogen,
    18: noble,
    19: alkali,
    20: earth,
  };
  return map[z] ?? '';
}

export interface Build {
  id: string;
  title: string;
  text: string;
  p: number;
  n: number;
  e: number;
  done: string;
}

export const BUILDS: Build[] = [
  {
    id: 'h1',
    title: tr('Hydrogen-1', 'Hydrogène 1'),
    text: tr('Build the simplest atom of all.', 'Construisez l’atome le plus simple de tous.'),
    p: 1,
    n: 0,
    e: 1,
    done: tr(
      'One proton and one electron, and no neutron. Most of the universe’s atoms are this one.',
      'Un proton, un électron, et aucun neutron. La plupart des atomes de l’Univers sont de ce type.',
    ),
  },
  {
    id: 'c12',
    title: tr('Carbon-12', 'Carbone 12'),
    text: tr('Build a neutral carbon-12 atom.', 'Construisez un atome neutre de carbone 12.'),
    p: 6,
    n: 6,
    e: 6,
    done: tr(
      'Z = 6, A = 12, so 6 neutrons. Shells 2, 4: four outer electrons, so carbon makes four bonds.',
      'Z = 6, A = 12, donc 6 neutrons. Couches 2, 4 : quatre électrons externes, donc le carbone forme quatre liaisons.',
    ),
  },
  {
    id: 'alpha',
    title: tr('An alpha particle', 'Une particule alpha'),
    text: tr('Build a helium-4 nucleus with no electrons at all.', 'Construisez un noyau d’hélium 4, sans aucun électron.'),
    p: 2,
    n: 2,
    e: 0,
    done: tr(
      'Two protons, two neutrons, charge 2+. Some radioactive nuclei throw these out (alpha decay).',
      'Deux protons, deux neutrons, charge 2+. Certains noyaux radioactifs en émettent (désintégration alpha).',
    ),
  },
  {
    id: 'na-ion',
    title: tr('A sodium ion, Na⁺', 'Un ion sodium, Na⁺'),
    text: tr('Build sodium-23, then make it a positive ion.', 'Construisez du sodium 23, puis faites-en un ion positif.'),
    p: 11,
    n: 12,
    e: 10,
    done: tr(
      'Sodium loses its single outer electron, leaving full shells 2, 8 and a charge of +1. That’s the sodium in table salt.',
      'Le sodium perd son unique électron externe : il reste des couches complètes 2, 8 et une charge de +1. C’est le sodium du sel de table.',
    ),
  },
  {
    id: 'c14',
    title: tr('Carbon-14', 'Carbone 14'),
    text: tr('Build the radioactive carbon used to date old remains.', 'Construisez le carbone radioactif qui sert à dater des restes anciens.'),
    p: 6,
    n: 8,
    e: 6,
    done: tr(
      'Same 6 protons as carbon-12, but 8 neutrons. Same chemistry, unstable nucleus: half-life 5,730 years.',
      'Les mêmes 6 protons que le carbone 12, mais 8 neutrons. Même chimie, noyau instable : demi-vie de 5 730 ans.',
    ),
  },
  {
    id: 'f-ion',
    title: tr('A fluoride ion, F⁻', 'Un ion fluorure, F⁻'),
    text: tr('Build fluorine-19 and give it one extra electron.', 'Construisez du fluor 19 et donnez-lui un électron de plus.'),
    p: 9,
    n: 10,
    e: 10,
    done: tr(
      'Fluorine gains one electron to fill its outer shell (2, 8), so it carries a charge of −1. Fluoride is in toothpaste.',
      'Le fluor gagne un électron pour compléter sa couche externe (2, 8) : il porte donc une charge de −1. On trouve du fluorure dans le dentifrice.',
    ),
  },
];

export const QUIZ: Question[] = [
  {
    q: tr('How many neutrons are in chlorine-35? (Z = 17)', 'Combien de neutrons y a-t-il dans le chlore 35 ? (Z = 17)'),
    options: ['18', '17', '35', '52'],
    answer: 0,
    why: 'Neutrons = A − Z = 35 − 17 = 18.',
  },
  {
    q: tr('An atom has 11 protons and 10 electrons. What is it?', 'Un atome a 11 protons et 10 électrons. De quoi s’agit-il ?'),
    options: [
      tr('A sodium ion, Na⁺', 'Un ion sodium, Na⁺'),
      tr('A neon atom', 'Un atome de néon'),
      tr('A sodium ion, Na⁻', 'Un ion sodium, Na⁻'),
      tr('A neutral sodium atom', 'Un atome de sodium neutre'),
    ],
    answer: 0,
    why: tr(
      '11 protons make it sodium, whatever the electrons. One electron fewer than protons gives a charge of +1: Na⁺. Neon has 10 protons.',
      'Avec 11 protons, c’est du sodium, quel que soit le nombre d’électrons. Un électron de moins que de protons donne une charge de +1 : Na⁺. Le néon a 10 protons.',
    ),
  },
  {
    q: tr('Carbon-12 and carbon-14 have different numbers of…', 'Le carbone 12 et le carbone 14 n’ont pas le même nombre de…'),
    options: ['neutrons', 'protons', tr('electrons', 'électrons'), tr('electron shells', 'couches électroniques')],
    answer: 0,
    why: tr(
      'Isotopes of one element share the proton number (6 for carbon) but differ in neutrons: 6 and 8. Their chemistry is the same.',
      'Les isotopes d’un même élément ont le même nombre de protons (6 pour le carbone) mais pas le même nombre de neutrons : 6 et 8. Leur chimie est la même.',
    ),
  },
  {
    q: tr('What is the electron arrangement of magnesium (Z = 12)?', 'Quelle est la répartition des électrons du magnésium (Z = 12) ?'),
    options: ['2, 8, 2', '2, 10', '2, 8, 1, 1', '8, 4'],
    answer: 0,
    why: tr(
      'Fill the shells in order: 2, then 8, then the last 2 in the third shell. Two outer electrons put magnesium in group 2.',
      'Remplissez les couches dans l’ordre : 2, puis 8, puis les 2 derniers sur la troisième couche. Avec deux électrons externes, le magnésium est dans le groupe 2.',
    ),
  },
  {
    q: tr('Most of the volume of an atom is…', 'La plus grande partie du volume d’un atome est…'),
    options: [
      tr('nearly empty space around a tiny nucleus', 'du vide, ou presque, autour d’un noyau minuscule'),
      tr('the nucleus', 'le noyau'),
      tr('electrons packed tightly together', 'des électrons serrés les uns contre les autres'),
      tr('air', 'de l’air'),
    ],
    answer: 0,
    why: tr(
      'The nucleus is 10,000 to 100,000 times smaller across than the atom, yet holds over 99.9% of its mass. The rest is where the electrons are likely to be found.',
      'Le noyau est 10 000 à 100 000 fois plus petit que l’atome, et il contient pourtant plus de 99,9 % de sa masse. Le reste est la zone où l’on a des chances de trouver les électrons.',
    ),
  },
];
