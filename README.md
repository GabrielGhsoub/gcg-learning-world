# GCG Learning World

An R&D concept for Ghoussoub Consulting Group: a small blocky island students walk around, with portals into three short science scenes.

**Play it:** https://gabrielghsoub.github.io/gcg-learning-world/

- **The Solar System** (physics, maths): fly to every planet, compare sizes and gravity, weigh yourself and drop a ball on other worlds, check Kepler's third law.
- **Inside an Atom** (chemistry, physics): add protons, neutrons and electrons, watch the element, isotope, charge and shells change, fill in a periodic table.
- **Inside a Cell** (biology): explore a cut-away animal cell, find its parts, put the protein pathway in order.

Each scene has an Explore tab, challenges and a five-question quiz. Sparks on the island give short facts. Points and 11 badges are saved in the browser (localStorage), so there is no account and no server.

It runs in any recent browser on a laptop or phone: WASD or arrow keys plus the mouse, or touch controls. It can be played with the keyboard only, and it follows the reduced-motion setting.

![The island and a portal](docs/screenshots/desktop-portal.jpg)

| Solar System | Atom | Cell |
| --- | --- | --- |
| ![](docs/screenshots/desktop-solar-saturn.jpg) | ![](docs/screenshots/desktop-atom-carbon.jpg) | ![](docs/screenshots/desktop-cell.jpg) |

| Phone: island | Phone: cell | Phone: Earth |
| --- | --- | --- |
| ![](docs/screenshots/phone-portal.jpg) | ![](docs/screenshots/phone-cell.jpg) | ![](docs/screenshots/phone-solar-earth.jpg) |

## Run it

Needs Node 20.19 or newer.

```bash
npm install
npm run dev       # local server with live reload
npm run build     # static site in dist/
npm run preview   # serve dist/
```

`dist/` is a plain static site with relative paths, so it can be served from any folder (GitHub Pages, any web host, or a USB stick with a local server).

## Where things are

- `src/hub/`: the island (world generator, mesher, explorer, portals, sky).
- `src/scenes/`: the three science scenes, each with a `data.ts` holding the facts, challenges and quiz.
- `src/ui/`: HUD, side panel, quiz, toasts, dialogs.
- `src/core/`: render loop, input, settings, progress and badges.
- `CONCEPT.md`: the one-page concept. `docs/research-notes.md`: why it is built this way, and the science sources.

## Credits

- [three.js](https://threejs.org) (MIT licence).
- Fonts: Nunito Sans and Roboto, under the SIL Open Font License, subset for the web.
- Science facts: the NASA Planetary Fact Sheet, the standard nuclide tables and OpenStax Biology 2e. Details in `docs/research-notes.md`.
