/** Item ids shared by the scenes and the badge rules, so badge counts stay exact. */
export const PLANET_IDS = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'] as const;
export const SOLAR_CHALLENGES = ['weigh', 'drop', 'longday', 'kepler'] as const;
export const ATOM_BUILDS = ['h1', 'c12', 'alpha', 'na-ion', 'c14', 'f-ion'] as const;
export const ATOM_ELEMENTS_NEEDED = 10;
export const CELL_PARTS = [
  'membrane',
  'nucleus',
  'nucleolus',
  'mitochondrion',
  'ribosome',
  'rough-er',
  'smooth-er',
  'golgi',
  'lysosome',
  'vesicle',
  'centrosome',
  'cytoskeleton',
] as const;
export const CELL_CHALLENGES = ['find-dna', 'find-atp', 'find-golgi', 'find-lysosome', 'pathway'] as const;
export const SPARK_COUNT = 8;
export const QUIZ_PASS = 4;
