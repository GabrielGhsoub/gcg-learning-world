/** Elements 1 to 20 with their stable isotopes (mass numbers), from the standard nuclide tables. */
import type { Question } from '../../ui/quiz';

export interface Element {
  z: number;
  sym: string;
  name: string;
  stable: number[];
}

const RAW: [string, string, number[]][] = [
  ['H', 'Hydrogen', [1, 2]],
  ['He', 'Helium', [3, 4]],
  ['Li', 'Lithium', [6, 7]],
  ['Be', 'Beryllium', [9]],
  ['B', 'Boron', [10, 11]],
  ['C', 'Carbon', [12, 13]],
  ['N', 'Nitrogen', [14, 15]],
  ['O', 'Oxygen', [16, 17, 18]],
  ['F', 'Fluorine', [19]],
  ['Ne', 'Neon', [20, 21, 22]],
  ['Na', 'Sodium', [23]],
  ['Mg', 'Magnesium', [24, 25, 26]],
  ['Al', 'Aluminium', [27]],
  ['Si', 'Silicon', [28, 29, 30]],
  ['P', 'Phosphorus', [31]],
  ['S', 'Sulfur', [32, 33, 34, 36]],
  ['Cl', 'Chlorine', [35, 37]],
  ['Ar', 'Argon', [36, 38, 40]],
  ['K', 'Potassium', [39, 41]],
  ['Ca', 'Calcium', [40, 42, 43, 44, 46]],
];

export const ELEMENTS: Element[] = RAW.map(([sym, name, stable], i) => ({ z: i + 1, sym, name, stable }));

/** Well-known radioactive isotopes get their own note instead of a plain "unstable". */
export const SPECIAL: Record<string, string> = {
  'H-2': 'Deuterium, or heavy hydrogen. Stable: about 1 hydrogen atom in 6,400 is this kind.',
  'H-3': 'Tritium: radioactive, half-life 12.3 years. Used in glow-in-the-dark signs.',
  'C-14': 'Radioactive, half-life 5,730 years. Living things take it in; after death it decays, which lets scientists date old remains.',
  'K-40': 'Radioactive but very long-lived (half-life 1.25 billion years). It is why bananas are very slightly radioactive.',
  'Ca-48': 'Very long-lived: its half-life is about 10¹⁹ years, far longer than the age of the universe.',
  'Be-8': 'Splits into two helium-4 nuclei almost instantly.',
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
  const map: Record<number, string> = {
    1: 'Group 1, but a non-metal: a gas',
    2: 'Group 18: a noble gas, very unreactive',
    3: 'Group 1: an alkali metal',
    4: 'Group 2: an alkaline earth metal',
    5: 'Group 13',
    6: 'Group 14: forms four bonds, the basis of life',
    7: 'Group 15',
    8: 'Group 16',
    9: 'Group 17: a halogen, very reactive',
    10: 'Group 18: a noble gas, very unreactive',
    11: 'Group 1: an alkali metal, reacts with water',
    12: 'Group 2: an alkaline earth metal',
    13: 'Group 13: a light metal',
    14: 'Group 14: a semiconductor, used in chips',
    15: 'Group 15',
    16: 'Group 16',
    17: 'Group 17: a halogen, very reactive',
    18: 'Group 18: a noble gas, very unreactive',
    19: 'Group 1: an alkali metal, reacts with water',
    20: 'Group 2: an alkaline earth metal',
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
  { id: 'h1', title: 'Hydrogen-1', text: 'Build the simplest atom of all.', p: 1, n: 0, e: 1, done: 'One proton and one electron, and no neutron. Most of the universe’s atoms are this one.' },
  { id: 'c12', title: 'Carbon-12', text: 'Build a neutral carbon-12 atom.', p: 6, n: 6, e: 6, done: 'Z = 6, A = 12, so 6 neutrons. Shells 2, 4: four outer electrons, so carbon makes four bonds.' },
  { id: 'alpha', title: 'An alpha particle', text: 'Build a helium-4 nucleus with no electrons at all.', p: 2, n: 2, e: 0, done: 'Two protons, two neutrons, charge 2+. Some radioactive nuclei throw these out (alpha decay).' },
  { id: 'na-ion', title: 'A sodium ion, Na⁺', text: 'Build sodium-23, then make it a positive ion.', p: 11, n: 12, e: 10, done: 'Sodium loses its single outer electron, leaving full shells 2, 8 and a charge of +1. That’s the sodium in table salt.' },
  { id: 'c14', title: 'Carbon-14', text: 'Build the radioactive carbon used to date old remains.', p: 6, n: 8, e: 6, done: 'Same 6 protons as carbon-12, but 8 neutrons. Same chemistry, unstable nucleus: half-life 5,730 years.' },
  { id: 'f-ion', title: 'A fluoride ion, F⁻', text: 'Build fluorine-19 and give it one extra electron.', p: 9, n: 10, e: 10, done: 'Fluorine gains one electron to fill its outer shell (2, 8), so it carries a charge of −1. Fluoride is in toothpaste.' },
];

export const QUIZ: Question[] = [
  {
    q: 'How many neutrons are in chlorine-35? (Z = 17)',
    options: ['18', '17', '35', '52'],
    answer: 0,
    why: 'Neutrons = A − Z = 35 − 17 = 18.',
  },
  {
    q: 'An atom has 11 protons and 10 electrons. What is it?',
    options: ['A sodium ion, Na⁺', 'A neon atom', 'A sodium ion, Na⁻', 'A neutral sodium atom'],
    answer: 0,
    why: '11 protons make it sodium, whatever the electrons. One electron fewer than protons gives a charge of +1: Na⁺. Neon has 10 protons.',
  },
  {
    q: 'Carbon-12 and carbon-14 have different numbers of…',
    options: ['neutrons', 'protons', 'electrons', 'electron shells'],
    answer: 0,
    why: 'Isotopes of one element share the proton number (6 for carbon) but differ in neutrons: 6 and 8. Their chemistry is the same.',
  },
  {
    q: 'What is the electron arrangement of magnesium (Z = 12)?',
    options: ['2, 8, 2', '2, 10', '2, 8, 1, 1', '8, 4'],
    answer: 0,
    why: 'Fill the shells in order: 2, then 8, then the last 2 in the third shell. Two outer electrons put magnesium in group 2.',
  },
  {
    q: 'Most of the volume of an atom is…',
    options: ['nearly empty space around a tiny nucleus', 'the nucleus', 'electrons packed tightly together', 'air'],
    answer: 0,
    why: 'The nucleus is 10,000 to 100,000 times smaller across than the atom, yet holds over 99.9% of its mass. The rest is where the electrons are likely to be found.',
  },
];
