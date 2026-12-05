/** The eight fact sparks hidden on the island: one-line facts that join GCG's subjects. */
export interface Fact {
  subject: 'Physics' | 'Maths' | 'Chemistry' | 'Biology';
  text: string;
}

export const FACTS: Fact[] = [
  {
    subject: 'Physics',
    text: 'Sunlight takes about 8 minutes 20 seconds to reach Earth: 150 million km at 300,000 km per second.',
  },
  {
    subject: 'Maths',
    text: 'Fold a 0.1 mm sheet of paper in half 42 times and it would be 0.1 mm × 2⁴² ≈ 440,000 km thick: past the Moon.',
  },
  {
    subject: 'Chemistry',
    text: 'Your body holds about 7 × 10²⁷ atoms, far more than the number of stars in the observable universe.',
  },
  {
    subject: 'Biology',
    text: 'Your bone marrow makes roughly 2 to 3 million new red blood cells every second.',
  },
  {
    subject: 'Physics',
    text: 'With no air, a hammer and a feather fall together. Astronaut David Scott showed it on the Moon in 1971.',
  },
  {
    subject: 'Maths',
    text: 'Kepler found that a planet’s year squared is proportional to its distance cubed: T² ∝ a³. Try it in the Solar System.',
  },
  {
    subject: 'Chemistry',
    text: 'Water expands by about 9% when it freezes. That is why ice floats and lakes freeze from the top down.',
  },
  {
    subject: 'Biology',
    text: 'The DNA in just one of your cells, stretched out, would be about 2 metres long.',
  },
];
