/**
 * Language: English by default, French on request. The choice is saved in localStorage
 * (or carried in the address as ?lang=fr when storage is blocked). Switching reloads the
 * page, so every label, panel and painted sign is rebuilt in the new language.
 */
export type Lang = 'en' | 'fr';

const KEY = 'gcg-lw-lang-v1';
const isLang = (v: unknown): v is Lang => v === 'en' || v === 'fr';

function read(): Lang {
  try {
    const asked = new URLSearchParams(location.search).get('lang');
    if (isLang(asked)) {
      try {
        localStorage.setItem(KEY, asked);
      } catch {
        /* storage blocked: the address keeps the choice */
      }
      return asked;
    }
    const saved = localStorage.getItem(KEY);
    if (isLang(saved)) return saved;
  } catch {
    /* storage blocked: use the default */
  }
  return 'en';
}

export const lang: Lang = read();
document.documentElement.lang = lang;

/**
 * French sets a space before : ; ? ! % and inside « », and groups digits in threes with a space
 * (384 400). Make those spaces non-breaking so a line never starts with a colon or splits a number.
 */
const frSpaces = (s: string) =>
  s
    .replace(/ ([:;?!»%])/g, '\u00a0$1')
    .replace(/« /g, '«\u00a0')
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0');

/** The text for the current language. */
export const t = (en: string, fr: string): string => (lang === 'fr' ? frSpaces(fr) : en);
/** The same, under a second name for files where `t` already means time. */
export const tr = t;

/** A counted noun: "1 proton", "6 protons". French keeps the singular for 0 and 1. */
export const count = (n: number, en1: string, enN: string, fr1: string, frN: string): string =>
  lang === 'fr' ? `${n} ${n < 2 ? fr1 : frN}` : `${n} ${n === 1 ? en1 : enN}`;

/** Locale for numbers: 384,400 in English, 384 400 in French. */
export const numberLocale = lang === 'fr' ? 'fr-FR' : 'en-US';

export const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'fr', label: 'Français' },
];

/** Save the language and reload the page in it. */
export function setLang(next: Lang) {
  if (next === lang) return;
  const url = new URL(location.href);
  url.searchParams.delete('lang');
  try {
    localStorage.setItem(KEY, next);
  } catch {
    url.searchParams.set('lang', next);
  }
  if (url.href === location.href) location.reload();
  else location.replace(url.href);
}
