/** Inline SVG icons (original artwork). */

const svg = (body: string, vb = '0 0 24 24') =>
  `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;

export const ICON = {
  spark: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" fill="#fbb61b"/><path d="M19 2l.8 2.2L22 5l-2.2.8L19 8l-.8-2.2L16 5l2.2-.8z" fill="#d2b98c"/></svg>`,
  badge: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2l8 4.6v9.2L12 21l-8-5.2V6.6z" fill="#ba9d6c"/><path d="M12 7l1.5 3.2 3.5.4-2.6 2.4.7 3.5L12 14.8l-3.1 1.7.7-3.5L7 10.6l3.5-.4z" fill="#07075b"/></svg>`,
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  help: svg('<circle cx="12" cy="12" r="9.5"/><path d="M9.5 9.3a2.6 2.6 0 015 .9c0 1.7-2.5 2.2-2.5 3.8"/><circle cx="12" cy="17.3" r=".6" fill="currentColor"/>'),
  back: svg('<path d="M15 5l-7 7 7 7"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  map: svg('<path d="M9 4L3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5z"/><path d="M9 4v13M15 6.5v13"/>'),
  play: svg('<path d="M7 5l12 7-12 7z" fill="currentColor"/>'),
  pause: svg('<path d="M8 5v14M16 5v14"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  x: svg('<path d="M7 7l10 10M17 7L7 17"/>'),
  up: svg('<path d="M6 15l6-6 6 6"/>'),
  down: svg('<path d="M6 9l6 6 6-6"/>'),
  reset: svg('<path d="M4 12a8 8 0 108-8 8.3 8.3 0 00-6 2.6"/><path d="M4 4v4h4"/>'),
  target: svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>'),
};

/** Glyphs drawn inside the badge hexagon, in a 64 x 64 box. */
const GLYPH: Record<string, string> = {
  'island-scout':
    '<path d="M18 40h28l-4 6H22z" fill="#d2b98c"/><rect x="30" y="22" width="4" height="18" fill="#efe3c8"/><path d="M32 14l9 8H23z" fill="#1fa2a6"/><path d="M32 18l2 4 4 .5-3 2.6 1 4-4-2.2-4 2.2 1-4-3-2.6 4-.5z" fill="#fbb61b"/>',
  'planet-hopper':
    '<circle cx="32" cy="32" r="10" fill="#d2b98c"/><ellipse cx="32" cy="32" rx="19" ry="6" fill="none" stroke="#1fa2a6" stroke-width="3" transform="rotate(-20 32 32)"/><circle cx="46" cy="20" r="3" fill="#fbb61b"/>',
  'space-navigator':
    '<path d="M32 13c6 6 8 14 6 22l-6 6-6-6c-2-8 0-16 6-22z" fill="#efe3c8"/><circle cx="32" cy="27" r="3.5" fill="#1fa2a6"/><path d="M26 35l-6 5 2 5 6-3zM38 35l6 5-2 5-6-3z" fill="#d2b98c"/><path d="M29 43l3 8 3-8z" fill="#fbb61b"/>',
  'gravity-guru':
    '<circle cx="32" cy="20" r="6" fill="#fbb61b"/><path d="M32 30v14M26 39l6 6 6-6" stroke="#efe3c8" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="18" y="48" width="28" height="3" rx="1.5" fill="#d2b98c"/>',
  'element-collector':
    '<rect x="17" y="17" width="13" height="13" rx="2" fill="#d2b98c"/><rect x="34" y="17" width="13" height="13" rx="2" fill="#1fa2a6"/><rect x="17" y="34" width="13" height="13" rx="2" fill="#1fa2a6"/><rect x="34" y="34" width="13" height="13" rx="2" fill="#fbb61b"/>',
  'atom-architect':
    '<ellipse cx="32" cy="32" rx="18" ry="7" fill="none" stroke="#1fa2a6" stroke-width="2.5"/><ellipse cx="32" cy="32" rx="18" ry="7" fill="none" stroke="#1fa2a6" stroke-width="2.5" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="18" ry="7" fill="none" stroke="#1fa2a6" stroke-width="2.5" transform="rotate(-60 32 32)"/><circle cx="32" cy="32" r="5" fill="#fbb61b"/>',
  'atomic-ace':
    '<circle cx="28" cy="30" r="5" fill="#fbb61b"/><circle cx="36" cy="30" r="5" fill="#d2b98c"/><circle cx="32" cy="37" r="5" fill="#efe3c8"/><path d="M20 48h24" stroke="#1fa2a6" stroke-width="3" stroke-linecap="round"/>',
  'cell-explorer':
    '<ellipse cx="32" cy="32" rx="18" ry="15" fill="#1fa2a6" opacity=".55"/><ellipse cx="32" cy="32" rx="18" ry="15" fill="none" stroke="#5fd0d3" stroke-width="2.5"/><circle cx="29" cy="30" r="6" fill="#d2b98c"/><circle cx="29" cy="30" r="2" fill="#07075b"/><ellipse cx="41" cy="38" rx="4" ry="2" fill="#fbb61b"/>',
  'protein-pathfinder':
    '<circle cx="18" cy="40" r="4" fill="#d2b98c"/><circle cx="32" cy="26" r="4" fill="#1fa2a6"/><circle cx="46" cy="40" r="4" fill="#fbb61b"/><path d="M21 37l8-8M35 29l8 8" stroke="#efe3c8" stroke-width="3" stroke-linecap="round"/>',
  'cell-scholar':
    '<path d="M14 28l18-9 18 9-18 9z" fill="#d2b98c"/><path d="M22 32v8c0 3 5 5 10 5s10-2 10-5v-8l-10 5z" fill="#1fa2a6"/><path d="M48 29v10" stroke="#fbb61b" stroke-width="2.5"/>',
  'gcg-explorer':
    '<path d="M32 13l5.6 11.5 12.6 1.8-9.1 8.9 2.2 12.6L32 41.8l-11.3 6 2.2-12.6-9.1-8.9 12.6-1.8z" fill="#fbb61b"/><circle cx="32" cy="31" r="4" fill="#07075b"/>',
};

export function badgeSvg(id: string, size = 64): string {
  const g = GLYPH[id] ?? GLYPH['gcg-explorer'];
  const gid = `bg-${id}`;
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true" focusable="false">
<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#efe3c8"/><stop offset="1" stop-color="#ba9d6c"/></linearGradient></defs>
<path d="M32 3l25 14.5v29L32 61 7 46.5v-29z" fill="#07075b" stroke="url(#${gid})" stroke-width="4"/>${g}</svg>`;
}
