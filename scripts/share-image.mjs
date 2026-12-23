// Makes public/img/share.jpg, the picture shown when a link to the demo is pasted in a chat.
// It is a real view of the demo's island with the title set over it, 1200 x 630.
//
//   npm run build && node scripts/share-image.mjs
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { root, dist, loadPlaywright, launch, serve } from './browser.mjs';

if (!existsSync(join(dist, 'index.html'))) throw new Error('dist/ is missing: run `npm run build` first.');
const pw = await loadPlaywright();
const { server, url } = await serve();
const browser = await launch(pw);
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
await page.goto(url);
await page.waitForSelector('.title-card');
await page.evaluate(() => document.fonts.ready);

await page.addStyleTag({
  content: `
    #modal-root, #hud, #toasts, #prompt, #touch, #labels { display: none !important; }
    .share-shade { position: fixed; inset: 0; z-index: 90;
      background: linear-gradient(90deg, rgb(4 4 58 / 0.96) 0%, rgb(7 7 91 / 0.9) 34%, rgb(7 7 91 / 0.35) 58%, rgb(7 7 91 / 0) 74%); }
    .share-card { position: fixed; left: 72px; top: 50%; transform: translateY(-50%); width: 540px; z-index: 91; }
    .share-card .logo-row { justify-content: flex-start; margin-bottom: 34px; }
    .share-card .logo-row img { width: 64px; height: 64px; }
    .share-card .logo-row .org { font-size: 1.5rem; gap: 16px; }
    .share-card .eyebrow { font-size: 1.05rem; }
    .share-card h1 { font-size: 5.4rem; line-height: 1; margin: 10px 0 22px; }
    .share-card p { font-size: 1.65rem; line-height: 1.35; color: #fff; margin: 0; }
    .share-card .places { margin-top: 26px; font-family: var(--font-ui); font-weight: 800; font-size: 1.2rem; color: var(--gold-light); }
  `,
});
await page.evaluate(() => {
  // Move the island to the right half so the title has room on the left.
  const cam = window.gcg.engine.view.camera;
  cam.setViewOffset(1200, 630, -240, -10, 1200, 630);
  const shade = document.createElement('div');
  shade.className = 'share-shade';
  const card = document.createElement('div');
  card.className = 'title-card share-card';
  card.innerHTML = `
    <div class="logo-row"><div class="org"><img src="./img/gcg-mark-white.png" alt=""><span>Ghoussoub<br>Consulting Group</span></div></div>
    <span class="eyebrow">R&amp;D concept</span>
    <h1>Learning <span>World</span></h1>
    <p>Explore science from the inside.</p>
    <div class="places">The Solar System · An atom · A cell</div>`;
  document.body.append(shade, card);
});
await page.waitForTimeout(1500);
const out = join(root, 'public', 'img', 'share.jpg');
await page.screenshot({ path: out, type: 'jpeg', quality: 84 });
await browser.close();
server.close();
console.log(`wrote ${out}`);
