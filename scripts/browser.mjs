// Shared by the smoke check and the share-image script: finds Playwright without adding it to
// the project, starts the browser, and serves the built demo from dist/ on a free local port.
import { createServer } from 'node:http';
import { readFile, readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, extname, dirname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { homedir } from 'node:os';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const dist = join(root, 'dist');

/** Playwright from PLAYWRIGHT_PATH, else an installed copy, else the newest one in the npx cache. */
export async function loadPlaywright() {
  const tries = [];
  if (process.env.PLAYWRIGHT_PATH) tries.push(process.env.PLAYWRIGHT_PATH);
  tries.push('playwright');
  const cache = join(homedir(), '.npm', '_npx');
  if (existsSync(cache)) {
    const found = [];
    for (const dir of await readdir(cache)) {
      const p = join(cache, dir, 'node_modules', 'playwright');
      if (existsSync(join(p, 'index.mjs'))) found.push({ p, at: (await stat(p)).mtimeMs });
    }
    found.sort((a, b) => b.at - a.at).forEach((f) => tries.push(f.p));
  }
  for (const name of tries) {
    try {
      const mod = await import(name === 'playwright' ? name : pathToFileURL(join(name, 'index.mjs')).href);
      return mod.default ?? mod;
    } catch {
      /* try the next place */
    }
  }
  throw new Error('Playwright not found. Run `npx playwright --version` once, or set PLAYWRIGHT_PATH to its folder.');
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
};

/** Serve dist/ on 127.0.0.1 and return the address. */
export function serve() {
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = resolve(dist, `.${path.endsWith('/') ? `${path}index.html` : path}`);
    if (file !== dist && !file.startsWith(dist + sep)) {
      res.writeHead(403).end();
      return;
    }
    try {
      const data = await readFile(file);
      res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(data);
    } catch {
      res.writeHead(404).end('Not found');
    }
  });
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done({ server, url: `http://127.0.0.1:${server.address().port}/` })));
}


/** The Chrome installed on this machine, headless; Playwright's own browser if Chrome is missing. */
export async function launch(pw) {
  try {
    return await pw.chromium.launch({ channel: 'chrome', headless: true });
  } catch {
    return await pw.chromium.launch({ headless: true });
  }
}
