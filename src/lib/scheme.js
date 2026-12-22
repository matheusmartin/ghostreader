// Theme (called "scheme" in the code). The choice is kept on this device. "Auto" follows the device:
// Paper in light mode, Dusk in dark mode. index.html applies the saved choice before the
// first paint, with the same rules, so the page never flashes the wrong colour.

/** The themes (styles/themes.css), in the order of the theme screen: a rainbow by base colour, pink
 * and red to violet, then the themes without a colour. The base colour is the page's if the page
 * is colourful, else the accent's. Each three run from light to dark: one row on a phone. */
export const SCHEMES = [
  { id: 'riso-pink', name: 'Riso Pink' },
  { id: 'fitness-pink', name: 'Fitness Pink' },
  { id: 'monokai-bright', name: 'Monokai Bright' },
  { id: 'salmon-press', name: 'Salmon Press' },
  { id: 'language-lab', name: 'Language Lab' },
  { id: 'paperback-cerise', name: 'Paperback Cerise' },
  { id: 'rose-pine-dawn', name: 'Rosé Pine Dawn' },
  { id: 'wine', name: 'Wine' },
  { id: 'project-alpha', name: 'Project Alpha' },
  { id: 'rose-garden', name: 'Rose Garden' },
  { id: 'gruvbox-dark-soft', name: 'Gruvbox Dark Soft' },
  { id: 'rose-pine', name: 'Rosé Pine' },
  { id: 'blossom-trip', name: 'Blossom Trip' },
  { id: 'crowd-pink', name: 'Crowd Pink' },
  { id: 'wada-slate', name: 'Slate & Coral' },
  { id: 'flight-lilac', name: 'Flight Lilac' },
  { id: 'national-park', name: 'National Park' },
  { id: 'flexoki-dark', name: 'Flexoki Dark' },
  { id: 'taxi', name: 'Taxi' },
  { id: 'rubric', name: 'Rubric' },
  { id: 'wada-kingfisher', name: 'Kingfisher' },
  { id: 'ember', name: 'Ember' },
  { id: 'terracotta-night', name: 'Terracotta Night' },
  { id: 'red', name: 'Red' },
  { id: 'dawn', name: 'Dawn' },
  { id: 'cosmetic', name: 'Cosmetic' },
  { id: 'beige-home', name: 'Beige Home' },
  { id: 'paper', name: 'Paper' },
  { id: 'celeste', name: 'Celeste' },
  { id: 'night', name: 'Night' },
  { id: 'campus', name: 'Campus' },
  { id: 'birds-of-paradise', name: 'Birds of Paradise' },
  { id: 'volcano', name: 'Volcano' },
  { id: 'slate-ember', name: 'Slate Ember' },
  { id: 'gruvbox-dark', name: 'Gruvbox Dark' },
  { id: 'dusk', name: 'Dusk' },
  { id: 'adobe', name: 'Adobe' },
  { id: 'paperback-orange', name: 'Paperback Orange' },
  { id: 'pine-forest', name: 'Pine Forest' },
  { id: 'peach', name: 'Peach' },
  { id: 'wada-cinnamon', name: 'Cinnamon' },
  { id: 'espresso-libre', name: 'Espresso Libre' },
  { id: 'wada-seashell', name: 'Seashell' },
  { id: 'apricot-ink', name: 'Apricot Ink' },
  { id: 'meditation', name: 'Meditation' },
  { id: 'geometric', name: 'Geometric' },
  { id: 'harvest', name: 'Harvest' },
  { id: 'mariana', name: 'Mariana' },
  { id: 'warm', name: 'Warm' },
  { id: 'solarized-dark', name: 'Solarized Dark' },
  { id: 'amber-phosphor', name: 'Amber Phosphor' },
  { id: 'kraft', name: 'Kraft' },
  { id: 'dashboard', name: 'Dashboard' },
  { id: 'ayu-dark', name: 'Ayu Dark' },
  { id: 'sunflower', name: 'Sunflower' },
  { id: 'olive-grove', name: 'Olive Grove' },
  { id: 'monokai', name: 'Monokai' },
  { id: 'legal-pad', name: 'Legal Pad' },
  { id: 'storm', name: 'Storm' },
  { id: 'yellow-on-black', name: 'Yellow on Black' },
  { id: 'gruvbox-light', name: 'Gruvbox Light' },
  { id: 'wada-sulphur', name: 'Sulphur & Violet' },
  { id: 'kanagawa-lotus', name: 'Kanagawa Lotus' },
  { id: 'gruvbox-light-soft', name: 'Gruvbox Light Soft' },
  { id: 'herbarium', name: 'Herbarium' },
  { id: 'matcha', name: 'Matcha' },
  { id: 'flexoki-light', name: 'Flexoki Light' },
  { id: 'wada-olive-buff', name: 'Olive Buff' },
  { id: 'gruvbox-dark-hard', name: 'Gruvbox Dark Hard' },
  { id: 'everforest-light', name: 'Everforest Light' },
  { id: 'monoindustrial', name: 'Monoindustrial' },
  { id: 'kanagawa-dragon', name: 'Kanagawa Dragon' },
  { id: 'everforest-dark', name: 'Everforest Dark' },
  { id: 'moss', name: 'Moss' },
  { id: 'catppuccin-macchiato', name: 'Catppuccin Macchiato' },
  { id: 'sweet-lime', name: 'Sweet Lime' },
  { id: 'watermelon', name: 'Watermelon' },
  { id: 'atom-dark', name: 'Atom Dark' },
  { id: 'invest', name: 'Invest' },
  { id: 'aurora', name: 'Aurora' },
  { id: 'green-phosphor', name: 'Green Phosphor' },
  { id: 'iplastic', name: 'iPlastic' },
  { id: 'invest-night', name: 'Invest Night' },
  { id: 'trail', name: 'Trail' },
  { id: 'mountain-scape', name: 'Mountain Scape' },
  { id: 'mint-chocolate', name: 'Mint Chocolate' },
  { id: 'gadget', name: 'Gadget' },
  { id: 'wada-cobalt-green', name: 'Cobalt Green' },
  { id: 'wanderluxe', name: 'Wanderluxe' },
  { id: 'paperback-green', name: 'Paperback Green' },
  { id: 'breakers', name: 'Breakers' },
  { id: 'resort', name: 'Resort' },
  { id: 'mountain-scape-night', name: 'Mountain Scape Night' },
  { id: 'sky-fitness', name: 'Sky & Orange' },
  { id: 'ayu-mirage', name: 'Ayu Mirage' },
  { id: 'midnight-ocean', name: 'Midnight Ocean' },
  { id: 'plant-shop', name: 'Plant Shop' },
  { id: 'lagoon', name: 'Lagoon' },
  { id: 'nord', name: 'Nord' },
  { id: 'atom-light', name: 'Atom Light' },
  { id: 'city-ride', name: 'City Ride' },
  { id: 'market', name: 'Market' },
  { id: 'gruvbox-light-hard', name: 'Gruvbox Light Hard' },
  { id: 'blueprint', name: 'Blueprint' },
  { id: 'petrol-coral', name: 'Petrol & Coral' },
  { id: 'social-kit', name: 'Social Kit' },
  { id: 'julie-night', name: 'Julie Night' },
  { id: 'cobalt', name: 'Cobalt' },
  { id: 'quiet', name: 'Quiet' },
  { id: 'doctor', name: 'Doctor' },
  { id: 'one-dark', name: 'One Dark' },
  { id: 'solarized-light', name: 'Solarized Light' },
  { id: 'paper-plane', name: 'Paper Plane' },
  { id: 'tokyo-night', name: 'Tokyo Night' },
  { id: 'eiffel', name: 'Eiffel' },
  { id: 'venice', name: 'Venice' },
  { id: 'mac-classic', name: 'Mac Classic' },
  { id: 'tomorrow-night-blue', name: 'Tomorrow Night Blue' },
  { id: 'blackboard', name: 'Blackboard' },
  { id: 'wada-indigo', name: 'Deep Indigo' },
  { id: 'language-lab-night', name: 'Language Lab Night' },
  { id: 'spacecadet', name: 'SpaceCadet' },
  { id: 'polyglot', name: 'Polyglot' },
  { id: 'magicwb-amiga', name: 'MagicWB (Amiga)' },
  { id: 'playlist', name: 'Playlist' },
  { id: 'creativity', name: 'Creativity' },
  { id: 'lazy', name: 'LAZY' },
  { id: 'metaverse', name: 'Metaverse' },
  { id: 'pastels-on-dark', name: 'Pastels on Dark' },
  { id: 'violet-bank', name: 'Violet Bank' },
  { id: 'messenger', name: 'Messenger' },
  { id: 'neon-stats', name: 'Neon Stats' },
  { id: 'paperback-purple', name: 'Paperback Purple' },
  { id: 'vinyl', name: 'Vinyl' },
  { id: 'night-flight', name: 'Night Flight' },
  { id: 'synthwave', name: "Synthwave '84" },
  { id: 'twilight', name: 'Twilight' },
  { id: 'all-hallows-eve', name: "All Hallow's Eve" },
  { id: 'catppuccin-latte', name: 'Catppuccin Latte' },
  { id: 'helpline', name: 'Helpline' },
  { id: 'amy', name: 'Amy' },
  { id: 'orchid', name: 'Orchid' },
  { id: 'neon-racer', name: 'Neon Racer' },
  { id: 'night-owl', name: 'Night Owl' },
  { id: 'base16-tomorrow-light', name: 'Base16 Tomorrow Light' },
  { id: 'lavender-field', name: 'Lavender Field' },
  { id: 'catppuccin-mocha', name: 'Catppuccin Mocha' },
  { id: 'one-light', name: 'One Light' },
  { id: 'sage-plum', name: 'Sage & Plum' },
  { id: 'plum', name: 'Plum' },
  { id: 'bubblegum', name: 'Bubblegum' },
  { id: 'dracula', name: 'Dracula' },
  { id: 'midnight-bank', name: 'Midnight Bank' },
  { id: 'black-on-white', name: 'Black on White' },
  { id: 'e-ink', name: 'E-ink' },
  { id: 'graphite', name: 'Graphite' },
];

/** The colour strip of the theme screen, left to right: the base colours of SCHEMES, blended. */
export const STRIP = [
  '#e56d97', '#cc597f', '#ba5b76', '#c97886', '#e4888c', '#ec726f', '#d7564f', '#b45143', '#a85e4b',
  '#bb6a4c', '#d97144', '#ec7d44', '#ef9155', '#eba46b', '#ecaf71', '#ebac5b', '#e2a443', '#dba946',
  '#e0bb4f', '#e4ca64', '#ded185', '#ceca8e', '#b3ba76', '#a0af65', '#9fbc6d', '#9ad17d', '#77d88a',
  '#4dce88', '#51c18a', '#5bb18c', '#53a391', '#58b0ae', '#68bbc4', '#5ba8bb', '#4388a8', '#447aa4',
  '#5384bb', '#5086d8', '#3b6dd3', '#3457ad', '#3e5295', '#4e5ea7', '#6d72ca', '#7e74d1', '#7160b0',
  '#654f90', '#74519c', '#9c6ac6', '#b17bce', '#b870ba', '#c46eb2', '#b97ba4', '#a27a93',
];

/** Themes of earlier versions that were too similar to another one, and the theme that replaces each.
 * A choice saved on the device moves to the replacement. */
export const REPLACED = {
  'ayu-light': 'gruvbox-light',
  'base16-tomorrow-dark': 'tokyo-night',
  'idle': 'paper',
  'sixteen': 'atom-light',
  'slush-and-poppies': 'taxi',
  'sunburst': 'yellow-on-black',
  'zenburnesque': 'dashboard',
};

/** @typedef {{ day: string, night: string }} SchemeChoice Theme ids: for light and for dark mode of the device. */

const KEY = 'ghostreader:scheme';
const IDS = SCHEMES.map((s) => s.id);
const DEFAULT = { day: 'paper', night: 'dusk' };
const darkQuery = () => matchMedia('(prefers-color-scheme: dark)');

/** @type {SchemeChoice} */
let current = DEFAULT;

/**
 * @param {SchemeChoice} choice
 * @param {boolean} deviceDark
 * @returns {string} The id of a theme.
 */
export function resolveScheme(choice, deviceDark) {
  return deviceDark ? choice.night : choice.day;
}

/**
 * Reads the saved setting: one id (that theme, always), two ids ("day night"), or 'auto' or nothing
 * (Paper by day, Dusk by night). Themes that are gone give their replacement. index.html does the
 * same before the first paint.
 * @param {string | null} saved
 * @returns {SchemeChoice}
 */
export function readScheme(saved) {
  const [day, night = day] = (saved ?? '').split(' ').map((id) => (Object.hasOwn(REPLACED, id) ? REPLACED[id] : id));
  return {
    day: IDS.includes(day) ? day : DEFAULT.day,
    night: IDS.includes(night) ? night : DEFAULT.night,
  };
}

/**
 * The setting to save for a choice.
 * @param {SchemeChoice} choice
 * @returns {string}
 */
export function writeScheme({ day, night }) {
  if (day === night) return day;
  return day === DEFAULT.day && night === DEFAULT.night ? 'auto' : `${day} ${night}`;
}

/** @returns {SchemeChoice} */
export function getSchemeChoice() {
  return current;
}

/** @param {SchemeChoice} choice */
export function setSchemeChoice(choice) {
  current = choice;
  try {
    localStorage.setItem(KEY, writeScheme(choice));
  } catch {
    /* not kept, but still applied for this visit */
  }
  applyScheme();
}

function applyScheme() {
  const root = document.documentElement;
  root.dataset.scheme = resolveScheme(current, darkQuery().matches);
  // Browser and system bars take the theme's page colour.
  const paper = getComputedStyle(root).getPropertyValue('--paper').trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', paper);
}

/** Applies the saved choice and follows the device's light or dark mode. */
export function startScheme() {
  try {
    current = readScheme(localStorage.getItem(KEY));
  } catch {
    /* no storage: the default */
  }
  applyScheme();
  darkQuery().addEventListener('change', applyScheme);
}
