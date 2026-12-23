# GCG Learning World

An R&D concept for Ghoussoub Consulting Group: a small blocky island students walk around, with portals into three short science scenes.

**Play it:** https://gabrielghsoub.github.io/gcg-learning-world/

- **The Solar System** (physics, maths): fly to every planet, compare sizes and gravity, weigh yourself and drop a ball on other worlds, check Kepler's third law.
- **Inside an Atom** (chemistry, physics): add protons, neutrons and electrons, watch the element, isotope, charge and shells change, fill in a periodic table.
- **Inside a Cell** (biology): explore a cut-away animal cell, find its parts, put the protein pathway in order.

Each scene has an Explore tab, challenges and a five-question quiz. Sparks on the island give short facts. Points and 11 badges are saved in the browser (localStorage), so there is no account and no server.

It runs in any recent browser on a laptop or phone: WASD or arrow keys plus the mouse, or touch controls. It can be played with the keyboard only, and it follows the reduced-motion setting.

**English and French.** The switch is on the title card and in Help, and the choice is saved in the browser. A link ending in `?lang=fr` opens in French.

**Guided tour.** The title card has a three-minute guided tour for showing the demo to someone: one or two highlights in each scene, a "Show me" button at every step, and a skip button. A link ending in `?tour=1` opens straight on it.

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

Checks and tools (run `npm run build` first):

```bash
npm run smoke           # walks the built demo in a real browser, in both languages
npm run share-image     # retakes public/img/share.jpg, the picture shown when the link is pasted in a chat
npm run french-review   # refreshes docs/french-review.md from the texts in src/
```

The smoke check and the share image need Playwright and the Chrome installed on the machine. Playwright is not a dependency of the project: the scripts use the copy in the npx cache (`npx playwright --version` puts one there) or the folder named in `PLAYWRIGHT_PATH`.

`dist/` is a plain static site with relative paths, so it can be served from any folder (GitHub Pages, any web host, or a USB stick with a local server).

## Where things are

- `src/hub/`: the island (world generator, mesher, explorer, portals, sky).
- `src/scenes/`: the three science scenes, each with a `data.ts` holding the facts, challenges and quiz.
- `src/ui/`: HUD, side panel, quiz, toasts, dialogs, and the guided tour (`tour.ts`).
- `src/core/`: render loop, input, settings, progress and badges, and the language (`i18n.ts`).
- Every text sits in the code as a pair, `t('English', 'Français')`. `docs/french-review.md` lists all the pairs side by side for proofreading.
- `scripts/`: the smoke check, the share image and the French review list.
- `CONCEPT.md`: the one-page concept. `docs/research-notes.md`: why it is built this way, and the science sources.

## Credits

- [three.js](https://threejs.org) (MIT licence).
- Fonts: Nunito Sans and Roboto, under the SIL Open Font License, subset for the web.
- Science facts: the NASA Planetary Fact Sheet, the standard nuclide tables and OpenStax Biology 2e. Details in `docs/research-notes.md`.
