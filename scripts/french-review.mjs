// Lists every English and French text pair of the demo, side by side, for proofreading.
//
//   node scripts/french-review.mjs            writes docs/french-review.md
//   node scripts/french-review.mjs --check    lists texts in src/ that have no French yet
//
// The pairs are read straight from the t(english, french) calls in src/, so the list
// cannot drift from what the demo shows.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'src');

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.ts') ? [p] : [];
  });

/** Science wording first, interface wording after. */
const ORDER = [
  ['Solar System (physics, maths)', (f) => f.startsWith('src/scenes/solar/')],
  ['Atom (chemistry, physics)', (f) => f.startsWith('src/scenes/atom/')],
  ['Cell (biology)', (f) => f.startsWith('src/scenes/cell/')],
  ['Island facts and scene introductions', (f) => f === 'src/hub/facts.ts' || f === 'src/scenes/info.ts'],
  ['Guided tour', (f) => f === 'src/ui/tour.ts'],
  ['Badges, menus, help and messages', () => true],
];

const isT = (node) => ts.isCallExpression(node) && ts.isIdentifier(node.expression) && (node.expression.text === 't' || node.expression.text === 'tr') && node.arguments.length === 2;
const textOf = (node, sf) => {
  if (ts.isStringLiteralLike(node)) return node.text;
  return node.getText(sf).replace(/^`|`$/g, '');
};
/** Tags and long expressions make the list hard to read: keep the words, shorten the code. */
const tidy = (s) =>
  s
    .replace(/<[^>]+>/g, '')
    .replace(/\$\{[^{}]*(\{[^{}]*\}[^{}]*)*\}/g, (m) => (m.length > 28 ? '${…}' : m))
    .replace(/\s+/g, ' ')
    .trim();

const files = walk(srcDir).sort();
const pairs = new Map();
const loose = [];

for (const file of files) {
  const rel = relative(root, file).split('\\').join('/');
  if (rel === 'src/core/i18n.ts') continue;
  const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const visit = (node, inside) => {
    if (isT(node)) {
      const [en, fr] = node.arguments;
      const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
      const pair = { line, en: tidy(textOf(en, sf)), fr: tidy(textOf(fr, sf)) };
      if (!pairs.has(rel)) pairs.set(rel, []);
      // Words that are the same in both languages, and repeats, have nothing to check.
      const list = pairs.get(rel);
      if (pair.en !== pair.fr && !list.some((p) => p.en === pair.en && p.fr === pair.fr)) list.push(pair);
      node.arguments.forEach((a) => ts.forEachChild(a, (c) => visit(c, true)));
      return;
    }
    if (!inside && (ts.isStringLiteralLike(node) || ts.isTemplateExpression(node)) && !ts.isImportDeclaration(node.parent)) {
      const words = tidy(textOf(node, sf)).replace(/\$\{[^}]*\}/g, ' ');
      if (/[A-Za-zÀ-ÿ]{3,} [A-Za-zÀ-ÿ]{2,}|^[A-Z][a-z]{3,}$/.test(words)) {
        const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
        loose.push(`${rel}:${line}  ${words.slice(0, 110)}`);
      }
    }
    ts.forEachChild(node, (c) => visit(c, inside));
  };
  visit(sf, false);
}

if (process.argv.includes('--check')) {
  console.log(loose.join('\n'));
  console.log(`\n${loose.length} texts outside t(). Class names, colours and ids are expected here; sentences are not.`);
  process.exit(0);
}

let total = 0;
let out = `# French wording to check

Every text of the demo, English first and French under it, in the order of the source files.
The science sections come first: these are the ones to read for wording a teacher would use
(terms, units, symbols, number formats). \`\${…}\` marks a value filled in while the demo runs.

To correct a text, change the French in the file named in the heading (the second text of the
pair), then run \`node scripts/french-review.mjs\` to refresh this list.

Points worth a decision:

- Weight is written P = m·g in French (W = m·g in English), and astronomical units are UA.
- "Surface gravity" is "pesanteur à la surface"; g is given in m/s².
- Isotopes are written "carbone 14" (no hyphen); half-life is "demi-vie".
- Electron shells are shown as 2, 8, 8, 2 ("couches"), not as K, L, M or 1s² 2s² 2p⁶.
- The cell membrane is "membrane plasmique"; the rough ER is "RE rugueux" (with "RE granuleux (REG)" given once).
- mRNA is "ARNm", DNA is "ADN", organelle is "organite", "parts" of the cell are "éléments".
- Readers are addressed as "vous".
`;
const used = new Set();
for (const [title, match] of ORDER) {
  const group = [...pairs.keys()].filter((f) => !used.has(f) && match(f));
  if (!group.length) continue;
  out += `\n## ${title}\n`;
  for (const f of group) {
    used.add(f);
    out += `\n### ${f}\n\n`;
    for (const p of pairs.get(f)) {
      total++;
      out += `- EN: ${p.en}\n  FR: ${p.fr}\n`;
    }
  }
}
out += `\n${total} texts.\n`;
writeFileSync(join(root, 'docs', 'french-review.md'), out);
console.log(`docs/french-review.md: ${total} texts from ${pairs.size} files`);
