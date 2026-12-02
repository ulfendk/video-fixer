/** Tiny i18n: English + Danish, auto-detected from the browser, overridable and remembered. */

const ICONS: Record<string, string> = {
  share:
    '<svg class="inline-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4M6 11H5v10h14V11h-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  add: '<svg class="inline-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  menu: '<svg class="inline-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="19" r="1.8" fill="currentColor"/></svg>',
};

const en = {
  'meta.description': 'Turn long videos into time-lapses, entirely on your device.',
  tagline: 'Long video in, short time-lapse out. Nothing leaves your phone.',
  install: 'Install',
  'install.title': 'Install the app',
  'install.close': 'Close',
  'install.intro': 'Install it on your home screen so it opens full screen and works offline.',
  'install.now': 'Install now',
  'ios.1': 'Open this page in <b>Safari</b>. Other browsers on iOS may not offer this option.',
  'ios.2': 'Tap the <b>Share</b> button {share} in the toolbar. On iOS 26 it may be behind the <b>⋯</b> button.',
  'ios.3': 'Scroll down and tap <b>Add to Home Screen</b> {add}.',
  'ios.4': 'Make sure <b>Open as Web App</b> is on, then tap <b>Add</b>.',
  'ios.5': 'Open <b>Time-lapse</b> from your home screen.',
  'android.1': 'Open this page in <b>Chrome</b>.',
  'android.2': 'Tap the menu button {menu} in the top-right corner.',
  'android.3': 'Tap <b>Add to home screen</b>, then <b>Install</b>. Some phones label it <b>Install app</b>.',
  'android.4': 'Open <b>Time-lapse</b> from your home screen or app drawer.',
  unsupported:
    'This browser does not support WebCodecs, which is needed to process video on-device. Use Chrome on Android or Safari 17+ on iOS.',
  choose: 'Choose video',
  settings: 'Settings',
  'f.length': 'Output length',
  'f.length.ph': 'm:ss or seconds',
  'f.trim': 'Trim source',
  'f.start': 'Start (m:ss)',
  'f.end': 'End (m:ss)',
  'f.fps': 'Frame rate',
  'f.res': 'Resolution',
  'f.res.orig': 'Original',
  'f.quality': 'Quality',
  'q.low': 'Low (small file)',
  'q.good': 'Good',
  'q.high': 'High',
  'f.keyframes': 'Keyframes only',
  create: 'Create time-lapse',
  processing: 'Processing…',
  'keep.open': 'Keep this screen open until it finishes.',
  cancel: 'Cancel',
  done: 'Done',
  save: 'Save / Share',
  download: 'Download',
  again: 'Start over',
  'footer.offline': 'Works offline',
  'footer.install': 'How to install',
  // dynamic
  'm.file': 'File',
  'm.size': 'Size',
  'm.duration': 'Duration',
  'm.video': 'Video',
  reading: 'Reading video…',
  'err.decode': "This browser can't decode {codec} video.",
  'err.read': "Couldn't read this video: {msg}",
  'err.failed': 'Failed: {msg}',
  'err.trim': 'Trim end must be after start.',
  'err.length': 'Enter an output length.',
  'speed.fast': '×{factor} speed',
  'speed.slow': 'slowed down (frames will repeat)',
  'kf.good': '(fastest; keyframe every {kf}s, you need one every {step}s)',
  'kf.bad': '(keyframe every {kf}s, you need one every {step}s, so this would stutter)',
  estimate: '{w}×{h}, {frames} frames, ≈{size}',
  starting: 'Starting…',
  progress: 'Frame {done} / {total} · {pct}% · ~{eta} left',
  result: '{name} · {size} · took {time}',
  downloaded: 'Downloaded {name}',
  'err.encode': 'This browser cannot encode H.264 at {w}×{h}.',
  'err.notrack': 'No video track found in this file.',
};

type Key = keyof typeof en;

const da: Record<Key, string> = {
  'meta.description': 'Lav lange videoer om til time-lapse direkte på din enhed.',
  tagline: 'Lang video ind, kort time-lapse ud. Intet forlader din telefon.',
  install: 'Installer',
  'install.title': 'Installer appen',
  'install.close': 'Luk',
  'install.intro': 'Læg den på din hjemmeskærm, så den åbner i fuld skærm og virker offline.',
  'install.now': 'Installer nu',
  'ios.1': 'Åbn siden i <b>Safari</b>. Andre browsere på iOS har muligvis ikke denne mulighed.',
  'ios.2': 'Tryk på <b>Del</b>-knappen {share} i værktøjslinjen. På iOS 26 kan den ligge under <b>⋯</b>-knappen.',
  'ios.3': 'Rul ned, og tryk på <b>Føj til hjemmeskærm</b> {add}.',
  'ios.4': 'Sørg for, at <b>Åbn som webapp</b> er slået til, og tryk så på <b>Tilføj</b>.',
  'ios.5': 'Åbn <b>Time-lapse</b> fra din hjemmeskærm.',
  'android.1': 'Åbn siden i <b>Chrome</b>.',
  'android.2': 'Tryk på menuknappen {menu} øverst til højre.',
  'android.3': 'Tryk på <b>Føj til startskærm</b> og derefter <b>Installer</b>. På nogle telefoner hedder det <b>Installer app</b>.',
  'android.4': 'Åbn <b>Time-lapse</b> fra din startskærm eller appskuffen.',
  unsupported:
    'Denne browser understøtter ikke WebCodecs, som er nødvendigt for at behandle video på enheden. Brug Chrome på Android eller Safari 17+ på iOS.',
  choose: 'Vælg video',
  settings: 'Indstillinger',
  'f.length': 'Længde på resultat',
  'f.length.ph': 'm:ss eller sekunder',
  'f.trim': 'Beskær kilde',
  'f.start': 'Start (m:ss)',
  'f.end': 'Slut (m:ss)',
  'f.fps': 'Billedfrekvens',
  'f.res': 'Opløsning',
  'f.res.orig': 'Original',
  'f.quality': 'Kvalitet',
  'q.low': 'Lav (lille fil)',
  'q.good': 'God',
  'q.high': 'Høj',
  'f.keyframes': 'Kun keyframes',
  create: 'Lav time-lapse',
  processing: 'Behandler…',
  'keep.open': 'Hold skærmen åben, indtil den er færdig.',
  cancel: 'Annuller',
  done: 'Færdig',
  save: 'Gem / Del',
  download: 'Hent',
  again: 'Start forfra',
  'footer.offline': 'Virker offline',
  'footer.install': 'Sådan installerer du',
  'm.file': 'Fil',
  'm.size': 'Størrelse',
  'm.duration': 'Varighed',
  'm.video': 'Video',
  reading: 'Læser video…',
  'err.decode': 'Denne browser kan ikke afkode {codec}-video.',
  'err.read': 'Kunne ikke læse videoen: {msg}',
  'err.failed': 'Fejlede: {msg}',
  'err.trim': 'Slut skal være efter start.',
  'err.length': 'Angiv en længde.',
  'speed.fast': '×{factor} hastighed',
  'speed.slow': 'sænket (billeder gentages)',
  'kf.good': '(hurtigst; keyframe for hver {kf} sek., du skal bruge én for hver {step} sek.)',
  'kf.bad': '(keyframe for hver {kf} sek., du skal bruge én for hver {step} sek., så det ville hakke)',
  estimate: '{w}×{h}, {frames} billeder, ≈{size}',
  starting: 'Starter…',
  progress: 'Billede {done} / {total} · {pct} % · ca. {eta} tilbage',
  result: '{name} · {size} · tog {time}',
  downloaded: 'Hentede {name}',
  'err.encode': 'Denne browser kan ikke kode H.264 i {w}×{h}.',
  'err.notrack': 'Der er ikke noget videospor i filen.',
};

export type Lang = 'en' | 'da';
const dicts: Record<Lang, Record<Key, string>> = { en, da };
const STORAGE_KEY = 'lang';

function detect(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'da') return saved;
  } catch {
    /* storage unavailable */
  }
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  // First supported language in the user's preference order wins (e.g. da-DK → Danish).
  const first = langs.map((l) => l.toLowerCase().split('-')[0]).find((l) => l === 'da' || l === 'en');
  return first === 'da' ? 'da' : 'en';
}

export let lang: Lang = detect();
const listeners: (() => void)[] = [];

export function t(key: Key, vars: Record<string, string | number> = {}): string {
  return (dicts[lang][key] ?? en[key]).replace(/\{(\w+)\}/g, (m, k) => String(vars[k] ?? ICONS[k] ?? m));
}

/** Number formatting with the right decimal separator. */
export const num = (n: number, digits = 0) =>
  n.toLocaleString(lang === 'da' ? 'da-DK' : 'en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });

export function onLangChange(fn: () => void) {
  listeners.push(fn);
}

export function setLang(l: Lang) {
  lang = l;
  try {
    localStorage.setItem(STORAGE_KEY, l);
  } catch {
    /* ignore */
  }
  apply();
  listeners.forEach((fn) => fn());
}

/** Translate static markup: data-i18n (innerHTML), data-i18n-ph (placeholder), data-i18n-aria (aria-label). */
export function apply() {
  document.documentElement.lang = lang;
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'));
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => (el.innerHTML = t(el.dataset.i18n as Key)));
  document
    .querySelectorAll<HTMLInputElement>('[data-i18n-ph]')
    .forEach((el) => (el.placeholder = t(el.dataset.i18nPh as Key)));
  document
    .querySelectorAll<HTMLElement>('[data-i18n-aria]')
    .forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria as Key)));
  document.querySelectorAll<HTMLButtonElement>('[data-set-lang]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.setLang === lang));
  });
}
