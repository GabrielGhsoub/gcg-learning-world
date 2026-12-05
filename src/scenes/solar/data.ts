/**
 * Planet data from the NASA Planetary Fact Sheet (nssdc.gsfc.nasa.gov/planetary/factsheet).
 * "Day" is the solar day, sunrise to sunrise. Moon counts change often, so they are shown as "95+".
 */
import { fbm, hash3 } from '../../core/util';
import type { Question } from '../../ui/quiz';

export interface Body {
  id: string;
  name: string;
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
    name: 'The Sun',
    kind: 'Star',
    diameterKm: 1391400,
    gravity: 274,
    dayHours: 609.1,
    tempC: 5500,
    tiltDeg: 7.25,
    fact: 'The Sun holds 99.8% of the Solar System’s mass. About 1.3 million Earths would fit inside it.',
    dot: '#fbb61b',
    color: (x, y, z) => {
      const n = n3(x, y, z, 2.2, 5);
      return n > 0.62 ? 0xffe08a : n > 0.5 ? 0xffcf4d : n > 0.38 ? 0xfbb61b : n > 0.3 ? 0xf7a21b : 0xef8a2a;
    },
  },
  {
    id: 'mercury',
    name: 'Mercury',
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
    fact: 'One day here, sunrise to sunrise, lasts 176 Earth days: two whole Mercury years.',
    dot: '#9a9590',
    color: (x, y, z) => {
      const n = n3(x, y, z, 3, 2);
      return n < 0.36 ? 0x5f5b57 : pick(hash3(x * 9, y * 9, z * 9), [0x9a9590, 0x8a8580, 0xa8a39d]);
    },
  },
  {
    id: 'venus',
    name: 'Venus',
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
    fact: 'Hotter than Mercury, though twice as far from the Sun: its thick carbon dioxide air traps heat. It also spins backwards.',
    dot: '#e8c98a',
    color: (x, y, z) => {
      const n = n3(x, y * 2.5, z, 2, 9);
      return n > 0.58 ? 0xf0dca8 : n > 0.44 ? 0xe8c98a : 0xd9b26a;
    },
  },
  {
    id: 'earth',
    name: 'Earth',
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
    fact: 'The only world we know with liquid water on its surface, and life.',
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
    name: 'The Moon',
    kind: 'Moon',
    diameterKm: 3475,
    gravity: 1.6,
    periodDays: 27.3,
    dayHours: 708.7,
    tempC: -20,
    tiltDeg: 6.7,
    fact: 'It always shows us the same face, because it spins once for every orbit. It has a far side, not a dark side.',
    dot: '#b9b6b0',
    color: (x, y, z) => (n3(x, y, z, 3, 23) < 0.4 ? 0x8f8c86 : 0xb9b6b0),
  },
  {
    id: 'mars',
    name: 'Mars',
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
    fact: 'Red because of iron oxide (rust) in its dust. Olympus Mons, a volcano about 22 km high, is nearly three times the height of Everest.',
    dot: '#c1532f',
    color: (x, y, z) => {
      if (y > 0.88) return 0xf2f4f7;
      const n = n3(x, y, z, 2.6, 31);
      return n < 0.38 ? 0x8f3b22 : n > 0.6 ? 0xd9703f : 0xc1532f;
    },
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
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
    fact: 'More than twice as massive as all the other planets together. The Great Red Spot is a storm wider than Earth.',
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
    name: 'Saturn',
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
    fact: 'Its rings are mostly chunks of water ice, from dust grains to house-sized blocks. The planet is less dense than water.',
    dot: '#e8d3a0',
    color: (x, y, z) => {
      const w = y + (n3(x, y, z, 3, 7) - 0.5) * 0.06;
      return [0xe8d3a0, 0xd9bd84, 0xefe0b8, 0xc9a86a][Math.floor((w + 1) * 5) % 4];
    },
  },
  {
    id: 'uranus',
    name: 'Uranus',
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
    fact: 'Tipped on its side (98°), so each pole gets about 42 years of sunlight, then 42 years of night.',
    dot: '#9fe3e6',
    color: (x, y, z) => (n3(x, y * 2, z, 2, 13) > 0.55 ? 0xaeeaec : 0x8fd6dc),
  },
  {
    id: 'neptune',
    name: 'Neptune',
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
    fact: 'The windiest planet, with winds over 2,000 km/h. Since its discovery in 1846 it has gone round the Sun only once.',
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
    q: 'On which world is surface gravity strongest?',
    options: ['Jupiter', 'Saturn', 'Neptune', 'Earth'],
    answer: 0,
    why: 'Jupiter’s g is 23.1 m/s², about 2.4 times Earth’s. Saturn is huge too, but far less dense, so its g (9.0 m/s²) is close to Earth’s.',
  },
  {
    q: 'An astronaut has a mass of 70 kg on Earth. What is her mass on the Moon?',
    options: ['70 kg', '11.4 kg', '0 kg', '420 kg'],
    answer: 0,
    why: 'Mass is the amount of matter, so it doesn’t change. Her weight does: W = m·g = 70 × 1.6 = 112 N on the Moon, against 686 N on Earth.',
  },
  {
    q: 'A planet orbits the Sun at 4 AU. How long is its year?',
    options: ['8 Earth years', '4 Earth years', '16 Earth years', '64 Earth years'],
    answer: 0,
    why: 'Kepler’s third law in years and AU: T² = a³ = 4³ = 64, so T = √64 = 8 years.',
  },
  {
    q: 'If Earth were a 1 cm marble, roughly how far away would the Sun be?',
    options: ['About 117 m', 'About 1 m', 'About 12 m', 'About 12 km'],
    answer: 0,
    why: 'The Sun is 150 million km away, about 11,700 Earth widths. At 1 cm per Earth that is 117 m, which is why no drawing shows true distances.',
  },
  {
    q: 'Venus is farther from the Sun than Mercury. Why is Venus hotter?',
    options: [
      'Its thick CO₂ atmosphere traps heat (greenhouse effect)',
      'It is closer to the Sun’s core',
      'Its day is shorter',
      'It has no atmosphere to let heat out',
    ],
    answer: 0,
    why: 'Venus’s air is about 96% carbon dioxide and some 90 times denser than Earth’s. It traps heat, so the surface averages 464 °C, against 167 °C on Mercury.',
  },
];
