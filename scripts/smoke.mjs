// Smoke check: loads the built demo in a real browser and walks through it.
//
//   npm run build && npm run smoke
//   node scripts/smoke.mjs --shots some/folder     also saves screenshots there
//   node scripts/smoke.mjs --only fr               one language only
//
// In English and in French it: loads the page, switches language from the title card,
// enters each of the three portals, finishes one quiz and completes the guided tour to its
// last card. It repeats the tour at phone size with touch, and once with reduced motion.
// Any console error fails the run.
//
// It needs Playwright but does not add it to the project: it uses the copy named in
// PLAYWRIGHT_PATH, or one already installed, or the newest one in the npx cache
// (run `npx playwright --version` once to put one there). It drives the Chrome installed
// on this machine, headless.
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { dist, loadPlaywright, launch, serve } from './browser.mjs';

const args = process.argv.slice(2);
const arg = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const shotsDir = arg('--shots') ? resolve(arg('--shots')) : null;
const only = arg('--only');
const CONTACT = 'https://gcginnovate.com/contact/';

const TEXT = {
  en: {
    start: 'Start exploring',
    solar: 'The Solar System',
    atom: 'Inside an Atom',
    cell: 'Inside a Cell',
    score: /You scored \d of 5/,
    end: 'GCG brings lessons like this into schools.',
    jupiter: 'Diameter',
    weight: 'W = m·g',
  },
  fr: {
    start: 'Commencer l’exploration',
    solar: 'Le Système solaire',
    atom: 'Dans un atome',
    cell: 'Dans une cellule',
    score: /Votre score\s: \d sur 5/,
    end: 'GCG fait entrer des cours comme celui-ci dans les écoles.',
    jupiter: 'Diamètre',
    weight: 'P = m·g',
  },
};

const results = [];
let failed = 0;
async function check(name, fn) {
  const t0 = Date.now();
  try {
    await fn();
    results.push(`  ok    ${name} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  } catch (err) {
    failed++;
    results.push(`  FAIL  ${name}\n        ${String(err?.message ?? err).split('\n').slice(0, 4).join('\n        ')}`);
  }
  console.log(results[results.length - 1]);
}
const expect = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

/** One browser page with its console watched. */
async function open(browser, base, opts, tag) {
  const context = await browser.newContext(opts);
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(`${tag}: ${m.text()}`));
  page.on('pageerror', (e) => errors.push(`${tag}: ${e.message}`));
  page.on('requestfailed', (r) => errors.push(`${tag}: request failed ${r.url()}`));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${tag}: ${r.status()} ${r.url()}`));
  const shot = async (name) => {
    if (!shotsDir) return;
    await page.waitForTimeout(700);
    await page.screenshot({ path: join(shotsDir, `${tag}-${name}.png`) });
  };
  const touch = !!opts.hasTouch;
  const press = (sel) => (touch ? page.locator(sel).first().tap() : page.locator(sel).first().click());
  /** Wait until a transition has finished and the title card or the world is ready. */
  const settled = () => page.waitForFunction(() => document.getElementById('transition')?.hidden !== false && !document.getElementById('loader'));
  return { context, page, errors, shot, press, settled, base, tag, touch };
}

async function titleCard(s, lang) {
  await s.page.waitForSelector('.title-card [data-act="start"]');
  await s.settled();
  expect((await s.page.getAttribute('html', 'lang')) === lang, `page lang should be ${lang}`);
  const label = (await s.page.textContent('.title-card [data-act="start"]')).trim();
  expect(label === TEXT[lang].start, `start button reads "${label}", expected "${TEXT[lang].start}"`);
}

/** Load in English, then switch from the title card when French is wanted. */
async function loadAndSwitch(s, lang) {
  await s.page.goto(s.base);
  await titleCard(s, 'en');
  if (lang === 'fr') {
    await Promise.all([s.page.waitForEvent('load'), s.press('.lang-switch [data-lang="fr"]')]);
    await titleCard(s, 'fr');
    // The choice is remembered: a plain reload stays in French.
    await s.page.reload();
    await titleCard(s, 'fr');
  }
  const overflow = await s.page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow <= 0, `page is ${overflow}px wider than the screen`);
}

async function enterByMenu(s, id, lang) {
  await s.press('.hud-map');
  await s.press(`[data-go="${id}"]`);
  await s.page.waitForSelector('#panel:not([hidden]) #tab-quiz');
  await s.settled();
  const title = (await s.page.textContent('.scene-title b')).trim();
  expect(title === TEXT[lang][id], `scene title reads "${title}", expected "${TEXT[lang][id]}"`);
}

async function backToIsland(s) {
  await s.press('.hud-back');
  await s.page.waitForSelector('.hud-map');
  await s.settled();
}

async function quiz(s, lang) {
  await s.press('#tab-quiz');
  await s.press('[data-act="quiz-start"]');
  for (let i = 0; i < 5; i++) {
    await s.press('.quiz-opt');
    await s.page.waitForSelector('.quiz-opt.correct');
    await s.press('[data-act="quiz-next"]');
  }
  const score = (await s.page.textContent('[data-quiz-score]')).trim();
  expect(TEXT[lang].score.test(score), `score line reads "${score}"`);
}

/** The step's control must be on screen with nothing over it. */
const reachable = (page, sel) =>
  page.waitForFunction((q) => {
    const node = document.querySelector(q);
    if (!node) return false;
    const r = node.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false;
    const hit = document.elementFromPoint(x, y);
    return !!hit && (hit === node || node.contains(hit));
  }, sel);

const STEPS = ['[data-body="jupiter"]', '#mass', '#drop-btn', '[data-act="p+"]', '[data-v="cloud"]', '[data-part="mitochondrion"]', '#tab-challenges'];

/** Walk the tour. `byHand` says which steps the visitor does without "Show me". */
async function tour(s, lang, byHand, shots = true) {
  const { page } = s;
  await page.waitForSelector('#coach[data-state="intro"]');
  if (shots) await s.shot('tour-start');
  await s.press('#coach [data-tour="next"]');
  for (let i = 0; i < STEPS.length; i++) {
    await page.waitForSelector(`#coach[data-step="${i}"][data-state="ask"]:not([hidden])`);
    await s.settled();
    await reachable(page, STEPS[i]);
    expect(await page.locator(`${STEPS[i]}.tour-target`).count(), `step ${i + 1}: the control is not highlighted`);
    await reachable(page, '#coach [data-tour="next"]');
    if (shots && i === 0) await s.shot('tour-step');
    if (byHand(i)) {
      if (STEPS[i] === '#mass' && !s.touch) await page.locator('#mass').press('ArrowRight');
      else await s.press(STEPS[i]);
    } else await s.press('#coach [data-tour="next"]');
    await page.waitForSelector(`#coach[data-step="${i}"][data-state="see"]`);
    if (i === 0) expect((await page.textContent('#panel')).includes(TEXT[lang].jupiter), 'Jupiter’s card did not open');
    if (i === 1) expect((await page.textContent('#weight-out')).includes(TEXT[lang].weight), 'the weight formula is missing');
    if (shots && i === 4) await s.shot('tour-atom');
    await s.press('#coach [data-tour="next"]');
  }
  await page.waitForSelector('.tour-end [data-tour="contact"]');
  const href = await page.getAttribute('.tour-end [data-tour="contact"]', 'href');
  expect(href === CONTACT, `contact link is ${href}`);
  const line = (await page.textContent('.tour-end h2')).replace(/\u00a0/g, ' ').trim();
  expect(line === TEXT[lang].end, `last card reads "${line}"`);
  expect((await page.locator('#coach').count()) === 0, 'the tour card should be gone at the end');
  if (shots) await s.shot('tour-end');
  await s.press('.tour-end [data-tour="keep"]');
  await page.waitForSelector('.tour-end', { state: 'detached' });
}

async function run() {
  if (!existsSync(join(dist, 'index.html'))) throw new Error('dist/ is missing: run `npm run build` first.');
  if (shotsDir) await mkdir(shotsDir, { recursive: true });
  const pw = await loadPlaywright();
  const { server, url } = await serve();
  const browser = await launch(pw);
  const allErrors = [];
  const langs = ['en', 'fr'].filter((l) => !only || l === only);

  for (const lang of langs) {
    console.log(`\n${lang === 'en' ? 'English' : 'French'}, desktop`);
    const s = await open(browser, url, { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 }, `${lang}-desktop`);
    await check('loads, and the language switch works and is remembered', async () => {
      await loadAndSwitch(s, lang);
      await s.shot('title');
    });
    await check('starts on the island', async () => {
      await s.press('.title-card [data-act="start"]');
      await s.page.waitForSelector('.hud-map');
      await s.shot('island');
    });
    for (const id of ['solar', 'atom', 'cell']) {
      await check(`enters the ${id} portal`, async () => {
        await enterByMenu(s, id, lang);
        if (id === 'solar') await s.press('[data-body="saturn"]');
        if (id === 'cell') await s.press('[data-part="nucleus"]');
        await s.page.waitForTimeout(1200);
        await s.shot(id);
        if (id === 'solar') {
          await quiz(s, lang);
          await s.shot('quiz');
        }
        await backToIsland(s);
      });
    }
    await check('completes the guided tour from the title card', async () => {
      await s.page.reload();
      await titleCard(s, lang);
      await s.press('.title-card [data-act="tour"]');
      await tour(s, lang, (i) => i % 2 === 0);
    });
    await check('the tour can be started from Help and skipped', async () => {
      await s.press('.hud-help');
      await s.press('#help-tour');
      await s.page.waitForSelector('#coach[data-state="intro"]');
      await s.press('#coach [data-tour="skip"]');
      await s.page.waitForSelector('#coach', { state: 'detached' });
      expect((await s.page.locator('.tour-target').count()) === 0, 'a control is still highlighted after skipping');
    });
    allErrors.push(...s.errors);
    await s.context.close();

    console.log(`\n${lang === 'en' ? 'English' : 'French'}, phone with touch`);
    const p = await open(browser, url, { ...pw.devices['iPhone 13'] }, `${lang}-phone`);
    await check('loads and switches language at phone size', async () => {
      await loadAndSwitch(p, lang);
      await p.shot('title');
    });
    await check('enters a portal by touch', async () => {
      await p.press('.title-card [data-act="start"]');
      await p.page.waitForSelector('.hud-map');
      await p.shot('island');
      await enterByMenu(p, 'cell', lang);
      await p.press('[data-part="golgi"]');
      await p.page.waitForTimeout(1200);
      await p.shot('cell');
      await backToIsland(p);
    });
    await check('completes the guided tour by touch', async () => {
      await p.page.goto(`${url}?tour=1`);
      await tour(p, lang, (i) => i % 2 === 1);
    });
    allErrors.push(...p.errors);
    await p.context.close();
  }

  if (!only) {
    console.log('\nReduced motion');
    const r = await open(browser, url, { viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }, 'reduced');
    await check('completes the guided tour with reduced motion', async () => {
      await r.page.goto(`${url}?tour=1`);
      await r.page.waitForSelector('#coach');
      expect(await r.page.evaluate(() => document.body.classList.contains('reduce-motion')), 'reduced motion is not on');
      await tour(r, 'en', () => false, false);
      const moving = await r.page.evaluate(() => {
        const probe = document.createElement('div');
        probe.className = 'tour-target';
        document.body.appendChild(probe);
        const d = parseFloat(getComputedStyle(probe).animationDuration);
        probe.remove();
        return d > 0.01;
      });
      expect(!moving, 'the highlight still pulses with reduced motion');
    });
    allErrors.push(...r.errors);
    await r.context.close();
  }

  await check('no console errors, failed requests or missing files', async () => {
    expect(allErrors.length === 0, allErrors.slice(0, 8).join('\n        '));
  });

  await browser.close();
  server.close();
  console.log(failed ? `\n${failed} check(s) failed.` : `\nAll ${results.length} checks passed.`);
  if (shotsDir) console.log(`Screenshots: ${shotsDir}`);
  process.exit(failed ? 1 : 0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
