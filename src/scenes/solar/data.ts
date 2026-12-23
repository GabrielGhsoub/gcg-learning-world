/**
 * Planet data from the NASA Planetary Fact Sheet (nssdc.gsfc.nasa.gov/planetary/factsheet).
 * "Day" is the solar day, sunrise to sunrise. Moon counts change often, so they are shown as "95+".
 */
import { fbm, hash3 } from '../../core/util';
import type { Question } from '../../ui/quiz';
import { tr } from '../../core/i18n';

export interface Body {
  id: string;
  /** Title of the card: "The Moon". */
  name: string;
  /** Label and chip: "Moon". */
  short: string;
  /** Inside a sentence: "the Moon". */
  the: string;
  /** Where something happens: "on the Moon". */
  at: string;
  kind: 'Star' | 'Planet' | 'Moon';
  order?: number;
  diameterKm: number;
  gravity: number;
  au?: number;
  periodDays?: number;
  dayHours: number;
  tempC: number;
  moons?: string;
  tiltDeg: number;
  retro?: boolean;
  fact: string;
  color: (x: number, y: number, z: number) => number;
  dot: string;
}

const n3 = (x: number, y: number, z: number, s: number, seed: number) => fbm((x + 2) * s + z * s * 0.73, (y + 2) * s + z * s * 0.41, 3, seed);
const pick = (h: number, list: number[]) => list[Math.min(list.length - 1, Math.floor(h * list.length))];

export const BODIES: Body[] = [
  {
    id: 'sun',
    name: tr('The Sun', 'Le Soleil'),
    short: tr('Sun', 'Soleil'),
    the: tr('the Sun', 'le Soleil'),
    at: tr('on the Sun', 'sur le Soleil'),
    kind: 'Star',
    diameterKm: 1391400,
    gravity: 274,
    dayHours: 609.1,
    tempC: 5500,
    tiltDeg: 7.25,
    fact: tr(
      'The Sun holds 99.8% of the Solar System’s mass. About 1.3 million Earths would fit inside it.',
      'Le Soleil contient 99,8 % de la masse du Système solaire. On pourrait y loger environ 1,3 million de Terres.',
    ),
    dot: '#fbb61b',
    color: (x, y, z) => {
      const n = n3(x, y, z, 2.2, 5);
      return n > 0.62 ? 0xffe08a : n > 0.5 ? 0xffcf4d : n > 0.38 ? 0xfbb61b : n > 0.3 ? 0xf7a21b : 0xef8a2a;
    },
  },
  {
    id: 'mercury',
    name: tr('Mercury', 'Mercure'),
    short: tr('Mercury', 'Mercure'),
    the: tr('Mercury', 'Mercure'),
    at: tr('on Mercury', 'sur Mercure'),
    kind: 'Planet',
    order: 1,
    diameterKm: 4879,
    gravity: 3.7,
    au: 0.387,
    periodDays: 88.0,
    dayHours: 4222.6,
    tempC: 167,
    moons: '0',
    tiltDeg: 0.03,
    fact: tr(
      'One day here, sunrise to sunrise, lasts 176 Earth days: two whole Mercury years.',
      'Ici, une journée, d’un lever de Soleil au suivant, dure 176 jours terrestres : deux années entières de Mercure.',
    ),
    dot: '#9a9590',
    color: (x, y, z) => {
      const n = n3(x, y, z, 3, 2);
      return n < 0.36 ? 0x5f5b57 : pick(hash3(x * 9, y * 9, z * 9), [0x9a9590, 0x8a8580, 0xa8a39d]);
    },
  },
  {
    id: 'venus',
    name: tr('Venus', 'Vénus'),
    short: tr('Venus', 'Vénus'),
    the: tr('Venus', 'Vénus'),
    at: tr('on Venus', 'sur Vénus'),
    kind: 'Planet',
    order: 2,
    diameterKm: 12104,
    gravity: 8.9,
    au: 0.723,
    periodDays: 224.7,
    dayHours: 2802.0,
    tempC: 464,
    moons: '0',
    tiltDeg: 177.4,
    retro: true,
    fact: tr(
      'Hotter than Mercury, though twice as far from the Sun: its thick carbon dioxide air traps heat. It also spins backwards.',
      'Plus chaude que Mercure, bien que deux fois plus loin du Soleil : son épaisse atmosphère de dioxyde de carbone retient la chaleur. Elle tourne aussi à l’envers.',
    ),
    dot: '#e8c98a',
    color: (x, y, z) => {
      const n = n3(x, y * 2.5, z, 2, 9);
      return n > 0.58 ? 0xf0dca8 : n > 0.44 ? 0xe8c98a : 0xd9b26a;
    },
  },
  {
    id: 'earth',
    name: tr('Earth', 'La Terre'),
    short: tr('Earth', 'Terre'),
    the: tr('Earth', 'la Terre'),
    at: tr('on Earth', 'sur Terre'),
    kind: 'Planet',
    order: 3,
    diameterKm: 12756,
    gravity: 9.8,
    au: 1.0,
    periodDays: 365.2,
    dayHours: 24.0,
    tempC: 15,
    moons: '1',
    tiltDeg: 23.4,
    fact: tr(
      'The only world we know with liquid water on its surface, and life.',
      'Le seul monde connu avec de l’eau liquide à sa surface, et de la vie.',
    ),
    dot: '#2d6fd0',
    color: (x, y, z) => {
      if (Math.abs(y) > 0.86) return 0xf2f4f7;
      const cloud = n3(x, y, z, 3.2, 41);
      if (cloud > 0.7) return 0xe8ecf5;
      const land = n3(x, y, z, 1.8, 17);
      if (land > 0.56) return land > 0.66 ? 0x8a7a4a : 0x4fae5a;
      return hash3(x * 7, y * 7, z * 7) > 0.5 ? 0x2d6fd0 : 0x2a5fb8;
    },
  },
  {
    id: 'moon',
    name: tr('The Moon', 'La Lune'),
    short: tr('Moon', 'Lune'),
    the: tr('the Moon', 'la Lune'),
    at: tr('on the Moon', 'sur la Lune'),
    kind: 'Moon',
    diameterKm: 3475,
    gravity: 1.6,
    periodDays: 27.3,
    dayHours: 708.7,
    tempC: -20,
    tiltDeg: 6.7,
    fact: tr(
      'It always shows us the same face, because it spins once for every orbit. It has a far side, not a dark side.',
      'Elle nous montre toujours la même face, car elle fait un tour sur elle-même à chaque orbite. Elle a une face cachée, pas une face sombre.',
    ),
    dot: '#b9b6b0',
    color: (x, y, z) => (n3(x, y, z, 3, 23) < 0.4 ? 0x8f8c86 : 0xb9b6b0),
  },
  {
    id: 'mars',
    name: tr('Mars', 'Mars'),
    short: tr('Mars', 'Mars'),
    the: tr('Mars', 'Mars'),
    at: tr('on Mars', 'sur Mars'),
    kind: 'Planet',
    order: 4,
    diameterKm: 6792,
    gravity: 3.7,
    au: 1.524,
    periodDays: 687.0,
    dayHours: 24.7,
    tempC: -65,
    moons: '2',
    tiltDeg: 25.2,
    fact: tr(
      'Red because of iron oxide (rust) in its dust. Olympus Mons, a volcano about 22 km high, is nearly three times the height of Everest.',
      'Rouge à cause de l’oxyde de fer (la rouille) de sa poussière. Olympus Mons, un volcan d’environ 22 km de haut, fait presque trois fois la hauteur de l’Everest.',
    ),
    dot: '#c1532f',
    color: (x, y, z) => {
      if (y > 0.88) return 0xf2f4f7;
      const n = n3(x, y, z, 2.6, 31);
      return n < 0.38 ? 0x8f3b22 : n > 0.6 ? 0xd9703f : 0xc1532f;
    },
  },
  {
    id: 'jupiter',
    name: tr('Jupiter', 'Jupiter'),
    short: tr('Jupiter', 'Jupiter'),
    the: tr('Jupiter', 'Jupiter'),
    at: tr('on Jupiter', 'sur Jupiter'),
    kind: 'Planet',
    order: 5,
    diameterKm: 142984,
    gravity: 23.1,
    au: 5.203,
    periodDays: 4331,
    dayHours: 9.9,
    tempC: -110,
    moons: '95+',
    tiltDeg: 3.1,
    fact: tr(
      'More than twice as massive as all the other planets together. The Great Red Spot is a storm wider than Earth.',
      'Plus de deux fois plus massive que toutes les autres planètes réunies. La Grande Tache rouge est une tempête plus large que la Terre.',
    ),
    dot: '#d9b48a',
    color: (x, y, z) => {
      const lon = Math.atan2(z, x);
      if (Math.abs(y + 0.36) < 0.1 && Math.abs(lon - 0.6) < 0.32) return 0xc8553d;
      const w = y + (n3(x, y, z, 4, 3) - 0.5) * 0.08;
      const band = Math.floor((w + 1) * 6.5);
      return [0xefe3c8, 0xd9b48a, 0xefe3c8, 0xa8754f, 0xe8d3b0, 0xc98d5a, 0xefe3c8, 0xb98a5e][band % 8];
    },
  },
  {
    id: 'saturn',
    name: tr('Saturn', 'Saturne'),
    short: tr('Saturn', 'Saturne'),
    the: tr('Saturn', 'Saturne'),
    at: tr('on Saturn', 'sur Saturne'),
    kind: 'Planet',
    order: 6,
    diameterKm: 120536,
    gravity: 9.0,
    au: 9.537,
    periodDays: 10747,
    dayHours: 10.7,
    tempC: -140,
    moons: '270+',
    tiltDeg: 26.7,
    fact: tr(
      'Its rings are mostly chunks of water ice, from dust grains to house-sized blocks. The planet is less dense than water.',
      'Ses anneaux sont surtout faits de morceaux de glace d’eau, du grain de poussière au bloc gros comme une maison. La planète est moins dense que l’eau.',
    ),
    dot: '#e8d3a0',
    color: (x, y, z) => {
      const w = y + (n3(x, y, z, 3, 7) - 0.5) * 0.06;
      return [0xe8d3a0, 0xd9bd84, 0xefe0b8, 0xc9a86a][Math.floor((w + 1) * 5) % 4];
    },
  },
  {
    id: 'uranus',
    name: tr('Uranus', 'Uranus'),
    short: tr('Uranus', 'Uranus'),
    the: tr('Uranus', 'Uranus'),
    at: tr('on Uranus', 'sur Uranus'),
    kind: 'Planet',
    order: 7,
    diameterKm: 51118,
    gravity: 8.7,
    au: 19.19,
    periodDays: 30589,
    dayHours: 17.2,
    tempC: -195,
    moons: '28+',
    tiltDeg: 97.8,
    retro: true,
    fact: tr(
      'Tipped on its side (98°), so each pole gets about 42 years of sunlight, then 42 years of night.',
      'Couchée sur le côté (98°) : chaque pôle connaît environ 42 ans de lumière, puis 42 ans de nuit.',
    ),
    dot: '#9fe3e6',
    color: (x, y, z) => (n3(x, y * 2, z, 2, 13) > 0.55 ? 0xaeeaec : 0x8fd6dc),
  },
  {
    id: 'neptune',
    name: tr('Neptune', 'Neptune'),
    short: tr('Neptune', 'Neptune'),
    the: tr('Neptune', 'Neptune'),
    at: tr('on Neptune', 'sur Neptune'),
    kind: 'Planet',
    order: 8,
    diameterKm: 49528,
    gravity: 11.0,
    au: 30.07,
    periodDays: 59800,
    dayHours: 16.1,
    tempC: -200,
    moons: '16',
    tiltDeg: 28.3,
    fact: tr(
      'The windiest planet, with winds over 2,000 km/h. Since its discovery in 1846 it has gone round the Sun only once.',
      'La planète la plus venteuse, avec des vents à plus de 2 000 km/h. Depuis sa découverte en 1846, elle n’a fait qu’un seul tour du Soleil.',
    ),
    dot: '#3f6fe0',
    color: (x, y, z) => {
      const lon = Math.atan2(z, x);
      if (Math.abs(y + 0.3) < 0.13 && Math.abs(lon + 1) < 0.3) return 0x1f3a8a;
      if (Math.abs(y - 0.25) < 0.05 && n3(x, y, z, 5, 3) > 0.55) return 0xdfe8ff;
      return n3(x, y * 2, z, 2, 19) > 0.5 ? 0x3f6fe0 : 0x3459c4;
    },
  },
];

export const EARTH_G = 9.8;
export const DROP_H = 2;

export const QUIZ: Question[] = [
  {
    q: tr('On which world is surface gravity strongest?', 'Sur quel astre la pesanteur à la surface est-elle la plus forte ?'),
    options: ['Jupiter', tr('Saturn', 'Saturne'), 'Neptune', tr('Earth', 'La Terre')],
    answer: 0,
    why: tr(
      'Jupiter’s g is 23.1 m/s², about 2.4 times Earth’s. Saturn is huge too, but far less dense, so its g (9.0 m/s²) is close to Earth’s.',
      'Sur Jupiter, g vaut 23,1 m/s², environ 2,4 fois la valeur terrestre. Saturne est énorme aussi, mais bien moins dense : son g (9,0 m/s²) est proche de celui de la Terre.',
    ),
  },
  {
    q: tr(
      'An astronaut has a mass of 70 kg on Earth. What is her mass on the Moon?',
      'Une astronaute a une masse de 70 kg sur Terre. Quelle est sa masse sur la Lune ?',
    ),
    options: ['70 kg', tr('11.4 kg', '11,4 kg'), '0 kg', '420 kg'],
    answer: 0,
    why: tr(
      'Mass is the amount of matter, so it doesn’t change. Her weight does: W = m·g = 70 × 1.6 = 112 N on the Moon, against 686 N on Earth.',
      'La masse est la quantité de matière : elle ne change pas. Son poids, lui, change : P = m·g = 70 × 1,6 = 112 N sur la Lune, contre 686 N sur Terre.',
    ),
  },
  {
    q: tr('A planet orbits the Sun at 4 AU. How long is its year?', 'Une planète tourne autour du Soleil à 4 UA. Combien dure son année ?'),
    options: [
      tr('8 Earth years', '8 années terrestres'),
      tr('4 Earth years', '4 années terrestres'),
      tr('16 Earth years', '16 années terrestres'),
      tr('64 Earth years', '64 années terrestres'),
    ],
    answer: 0,
    why: tr(
      'Kepler’s third law in years and AU: T² = a³ = 4³ = 64, so T = √64 = 8 years.',
      'Troisième loi de Kepler, en années et en UA : T² = a³ = 4³ = 64, donc T = √64 = 8 ans.',
    ),
  },
  {
    q: tr(
      'If Earth were a 1 cm marble, roughly how far away would the Sun be?',
      'Si la Terre était une bille de 1 cm, à quelle distance environ serait le Soleil ?',
    ),
    options: [tr('About 117 m', 'Environ 117 m'), tr('About 1 m', 'Environ 1 m'), tr('About 12 m', 'Environ 12 m'), tr('About 12 km', 'Environ 12 km')],
    answer: 0,
    why: tr(
      'The Sun is 150 million km away, about 11,700 Earth widths. At 1 cm per Earth that is 117 m, which is why no drawing shows true distances.',
      'Le Soleil est à 150 millions de km, soit environ 11 700 fois le diamètre de la Terre. À 1 cm par Terre, cela fait 117 m : c’est pourquoi aucun dessin ne montre les vraies distances.',
    ),
  },
  {
    q: tr(
      'Venus is farther from the Sun than Mercury. Why is Venus hotter?',
      'Vénus est plus loin du Soleil que Mercure. Pourquoi est-elle plus chaude ?',
    ),
    options: [
      tr('Its thick CO₂ atmosphere traps heat (greenhouse effect)', 'Son épaisse atmosphère de CO₂ retient la chaleur (effet de serre)'),
      tr('It is closer to the Sun’s core', 'Elle est plus proche du centre du Soleil'),
      tr('Its day is shorter', 'Son jour est plus court'),
      tr('It has no atmosphere to let heat out', 'Elle n’a pas d’atmosphère pour laisser sortir la chaleur'),
    ],
    answer: 0,
    why: tr(
      'Venus’s air is about 96% carbon dioxide, and at the surface it presses about 90 times harder than Earth’s. It traps heat, so the surface averages 464 °C, against 167 °C on Mercury.',
      'L’atmosphère de Vénus contient environ 96 % de dioxyde de carbone et, à la surface, sa pression vaut environ 90 fois celle de la Terre. Elle retient la chaleur : la surface est à 464 °C en moyenne, contre 167 °C sur Mercure.',
    ),
  },
];
