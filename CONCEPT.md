# GCG Learning World: concept (R&D, December 2026)

A small browser game for final-year students. You walk around a blocky island, step through a portal, and land inside a piece of science: the Solar System, an atom, or a cell. Each place lets you look, then play with it, then take a short challenge. Progress and badges are saved in the browser. It is a concept demo, separate from the GCG company website.

## Who it is for and what they should learn

Final-year students (17 to 18) in Lebanon, at Terminale, IB or A-level standard. It is a companion to GCG's physics, maths, chemistry and biology lessons, not a replacement for them.

| Place | Subjects | After 10 minutes a student can... |
|---|---|---|
| **The Solar System** | Physics, maths | Use W = m·g to compare their weight on each planet; use t = √(2h/g) to work out fall times; use Kepler's third law (T² = a³ in years and AU); explain why the drawing is not to scale and how big the real distances are. |
| **Inside an atom** | Chemistry, physics | Build an atom from protons, neutrons and electrons; read Z, A and charge; tell isotopes and ions apart; write the 2, 8, 8 shell arrangement for elements 1 to 20; say why the shell picture is only a model. |
| **Inside a cell** | Biology | Name the main organelles of an animal cell and what each one does; trace how a protein is made and exported (DNA, mRNA, ribosome, rough ER, Golgi, vesicle, membrane); give the size of a typical cell. |
| **The island** | All four | Pick up eight "sparks": one-line facts that join the subjects, such as folding paper 42 times to reach the Moon. |

Every scene follows the same loop: **Explore** (free look, tap anything for a fact card), **Challenges** (find or build something using the tools) and a **Quiz** of five questions, with feedback that explains why an answer is right or wrong. Badges come from showing understanding (for example "built carbon-14"), not from time spent.

## Controls

| | Desktop | Phone or tablet | Keyboard only |
|---|---|---|---|
| Move | W A S D | Joystick (left thumb) | W A S D or arrow keys |
| Look | Drag with the mouse, wheel to zoom | Drag with the right thumb | ← → turn, + − zoom |
| Jump / enter portal | Space / E | Jump and Enter buttons | Space / E or Enter |
| Travel menu, help, back | M, H, Esc | Buttons at the top | M, H, Esc; Tab through every panel |

There is no pointer lock: drag-to-look works the same on a laptop and a phone. Every 3D action also has a button in the side panel, so nothing needs the mouse. With "reduce motion" switched on (or the system setting), the camera cuts instead of flying, orbits pause, and the zoom-in transitions become a simple fade.

## Art direction

- **Original voxel style.** Flat-coloured blocks with soft, baked corner shading, no pixel textures. Planets, the atom and the cell are also built from small cubes, so the three places feel like one world.
- **GCG colours.** Sky and science scenes use GCG's deep-blue gradient (#04043A to #07075B to #1D1B6E). Gold #BA9D6C for frames, paths and badges; teal #1FA2A6 and yellow #FBB61B as accents. Type is Nunito Sans (standing in for Avenir, as in the brand guide) and Roboto.
- **The island:** dusk light, a calm teal sea, trees in two greens and GCG gold, gold paths from a central plaza to three portal arches. The plaza holds a large atom sculpture that echoes the GCG logo.
- **Science scenes stay clean.** A dark-blue backdrop and only the science objects, so decoration never competes with what students should learn. Each scene says plainly what is not to scale and why.
- **Characters and names are ours:** a small explorer in a deep-blue suit with a gold visor. Nothing is taken from Minecraft or any other game.

## Tech

Plain Three.js (r187) with Vite and TypeScript, as a static site. The island is one mesh per 16 × 16 chunk with hidden faces removed; science objects use instanced cubes. Each science scene loads only when you enter it. Phones get a lower pixel ratio and no shadows, and the resolution drops automatically if the frame rate falls. Progress is stored in localStorage. No accounts, no server, no tracking.

## Science sources

NASA Planetary Fact Sheet for planet data; the standard nuclide tables for stable isotopes 1 to 20; OpenStax Biology 2e for organelle functions. Moon counts are shown as "95+" style, because they keep changing. Design choices come from PhET's published design research and game-learning meta-analyses (details in `docs/research-notes.md`).
