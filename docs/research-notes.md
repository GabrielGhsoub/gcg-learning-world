# Research notes (December 2026)

Short notes behind the choices in `CONCEPT.md`.

## What makes 3D learning tools work

- **Guidance built into the world, not into text.** PhET's research on 125 simulations and 600+ student interviews ("implicit scaffolding") favours clear affordances, small constraints, cues and instant feedback over written instructions. https://arxiv.org/pdf/1306.6544
- **Start simple, then open up.** PhET tabs unlock more variables step by step. Here, each scene goes Explore, then Challenges, then Quiz.
- **Linked views.** When a student adds a proton, the 3D atom, the symbol, the shell numbers and the periodic table should all change together.
- **Clear goals beat open play.** A meta-analysis of serious games found learning gains (d = 0.29) and better retention (d = 0.36), but no clear gain in motivation; goals and guidance matter. (Wouters et al. 2013)
- **Badges help a little, and less over time.** A review found a moderate effect on behaviour (d = 0.48) that shrinks over weeks. So badges are tied to showing understanding, and there are few of them. https://pmc.ncbi.nlm.nih.gov/articles/PMC8037535
- **Avoid "seductive details".** Fun but irrelevant extras lower test scores (58 studies, 7,500+ students), most of all next to the diagram that matters. So the science scenes stay plain and the decoration lives on the island. https://news.wsu.edu/2020/03/19/seductive-details-inhibit-learning/
- **Always show the next goal.** Students who wander without one learn little.

## Tech

- Three.js r187 (October 2026) with `WebGLRenderer`. WebGPU adds nothing for a vertex-coloured voxel scene, and phone support is still uneven.
- Island: one geometry per 16 × 16 chunk with hidden faces removed and corner shading baked into vertex colours (the 0fps.net method). Greedy meshing is not worth it at this size.
- Phones: pixel ratio capped at 1.5, no shadows, fog to hide the edge, resolution that drops if frames get slow, rendering paused when the tab is hidden.
- Access: drag-to-look instead of pointer lock, a text list of destinations, one polite live region for announcements, focus returned to the game after a panel closes, and a reduced-motion mode.
- Vite 8 with a relative `base`, so the build works from any folder or GitHub Pages path.

## Science checks

- Planet numbers match the NASA Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/). Sun diameter 1,391,400 km. Mercury and Venus "day" means the solar day, sunrise to sunrise.
- Moon counts change every year (NASA: Jupiter 95, Saturn 274, Uranus 28, Neptune 16; other sources already list more), so the game shows "95+", "270+", "28+", "16".
- Scale check: with Earth as a 1 cm marble, the Sun is 1.09 m across and 117 m away; Neptune is 3.5 km away.
- Stable isotopes for Z = 1 to 20 from the nuclide tables. K-40 is labelled radioactive (half-life 1.25 billion years), Ca-48 "very long-lived", C-14 and H-3 radioactive.
- The shell picture (2, 8, 8, then K 2,8,8,1 and Ca 2,8,8,2) is labelled as a model: real electrons form clouds (orbitals), not planet-like orbits.
- Nucleus: about 10,000 to 100,000 times smaller across than the atom, yet over 99.9% of its mass.
- Organelle functions from OpenStax Biology 2e, section 4.3 (https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells).
- Misconceptions the game avoids: "no gravity in space", "mitochondria make energy", "electrons are tiny planets", "all cells look the same", "nearer the Sun means hotter" (Venus is hotter than Mercury).
