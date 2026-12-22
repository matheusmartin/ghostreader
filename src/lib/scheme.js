// Theme (called "scheme" in the code). The choice is kept on this device. "Auto" follows the device:
// Paper in light mode, Dusk in dark mode. index.html applies the saved choice before the
// first paint, with the same rules, so the page never flashes the wrong colour.

/** The themes (styles/themes.css), in the order of the menu: Auto, then a rainbow of light pages
 * (pink and red to violet), a rainbow of dark pages, and the whites, greys and blacks. */
export const SCHEMES = [
  { id: 'auto', name: 'Auto', group: 'auto' },
  { id: 'riso-pink', name: 'Riso Pink', group: 'light' },
  { id: 'rose-garden', name: 'Rose Garden', group: 'light' },
  { id: 'crowd-pink', name: 'Crowd Pink', group: 'light' },
  { id: 'blossom-trip', name: 'Blossom Trip', group: 'light' },
  { id: 'cosmetic', name: 'Cosmetic', group: 'light' },
  { id: 'dawn', name: 'Dawn', group: 'light' },
  { id: 'wada-seashell', name: 'Seashell', group: 'light' },
  { id: 'peach', name: 'Peach', group: 'light' },
  { id: 'adobe', name: 'Adobe', group: 'light' },
  { id: 'paperback-orange', name: 'Paperback Orange', group: 'light' },
  { id: 'kraft', name: 'Kraft', group: 'light' },
  { id: 'harvest', name: 'Harvest', group: 'light' },
  { id: 'wada-cinnamon', name: 'Cinnamon', group: 'light' },
  { id: 'geometric', name: 'Geometric', group: 'light' },
  { id: 'meditation', name: 'Meditation', group: 'light' },
  { id: 'beige-home', name: 'Beige Home', group: 'light' },
  { id: 'apricot-ink', name: 'Apricot Ink', group: 'light' },
  { id: 'city-ride', name: 'City Ride', group: 'light' },
  { id: 'rose-pine-dawn', name: 'Rosé Pine Dawn', group: 'light' },
  { id: 'salmon-press', name: 'Salmon Press', group: 'light' },
  { id: 'flexoki-light', name: 'Flexoki Light', group: 'light' },
  { id: 'solarized-light', name: 'Solarized Light', group: 'light' },
  { id: 'gruvbox-light-hard', name: 'Gruvbox Light Hard', group: 'light' },
  { id: 'gruvbox-light', name: 'Gruvbox Light', group: 'light' },
  { id: 'legal-pad', name: 'Legal Pad', group: 'light' },
  { id: 'wada-sulphur', name: 'Sulphur & Violet', group: 'light' },
  { id: 'everforest-light', name: 'Everforest Light', group: 'light' },
  { id: 'warm', name: 'Warm', group: 'light' },
  { id: 'kanagawa-lotus', name: 'Kanagawa Lotus', group: 'light' },
  { id: 'eiffel', name: 'Eiffel', group: 'light' },
  { id: 'rubric', name: 'Rubric', group: 'light' },
  { id: 'sunflower', name: 'Sunflower', group: 'light' },
  { id: 'gruvbox-light-soft', name: 'Gruvbox Light Soft', group: 'light' },
  { id: 'wada-olive-buff', name: 'Olive Buff', group: 'light' },
  { id: 'matcha', name: 'Matcha', group: 'light' },
  { id: 'herbarium', name: 'Herbarium', group: 'light' },
  { id: 'sweet-lime', name: 'Sweet Lime', group: 'light' },
  { id: 'iplastic', name: 'iPlastic', group: 'light' },
  { id: 'sage-plum', name: 'Sage & Plum', group: 'light' },
  { id: 'wanderluxe', name: 'Wanderluxe', group: 'light' },
  { id: 'invest', name: 'Invest', group: 'light' },
  { id: 'wada-cobalt-green', name: 'Cobalt Green', group: 'light' },
  { id: 'watermelon', name: 'Watermelon', group: 'light' },
  { id: 'atom-light', name: 'Atom Light', group: 'light' },
  { id: 'celeste', name: 'Celeste', group: 'light' },
  { id: 'mountain-scape', name: 'Mountain Scape', group: 'light' },
  { id: 'lagoon', name: 'Lagoon', group: 'light' },
  { id: 'plant-shop', name: 'Plant Shop', group: 'light' },
  { id: 'sky-fitness', name: 'Sky & Orange', group: 'light' },
  { id: 'breakers', name: 'Breakers', group: 'light' },
  { id: 'wada-kingfisher', name: 'Kingfisher', group: 'light' },
  { id: 'market', name: 'Market', group: 'light' },
  { id: 'language-lab', name: 'Language Lab', group: 'light' },
  { id: 'taxi', name: 'Taxi', group: 'light' },
  { id: 'campus', name: 'Campus', group: 'light' },
  { id: 'doctor', name: 'Doctor', group: 'light' },
  { id: 'metaverse', name: 'Metaverse', group: 'light' },
  { id: 'venice', name: 'Venice', group: 'light' },
  { id: 'flight-lilac', name: 'Flight Lilac', group: 'light' },
  { id: 'lazy', name: 'LAZY', group: 'light' },
  { id: 'base16-tomorrow-light', name: 'Base16 Tomorrow Light', group: 'light' },
  { id: 'lavender-field', name: 'Lavender Field', group: 'light' },
  { id: 'orchid', name: 'Orchid', group: 'light' },
  { id: 'bubblegum', name: 'Bubblegum', group: 'light' },
  { id: 'paperback-cerise', name: 'Paperback Cerise', group: 'dark' },
  { id: 'wine', name: 'Wine', group: 'dark' },
  { id: 'project-alpha', name: 'Project Alpha', group: 'dark' },
  { id: 'volcano', name: 'Volcano', group: 'dark' },
  { id: 'red', name: 'Red', group: 'dark' },
  { id: 'birds-of-paradise', name: 'Birds of Paradise', group: 'dark' },
  { id: 'ember', name: 'Ember', group: 'dark' },
  { id: 'terracotta-night', name: 'Terracotta Night', group: 'dark' },
  { id: 'espresso-libre', name: 'Espresso Libre', group: 'dark' },
  { id: 'mint-chocolate', name: 'Mint Chocolate', group: 'dark' },
  { id: 'amber-phosphor', name: 'Amber Phosphor', group: 'dark' },
  { id: 'olive-grove', name: 'Olive Grove', group: 'dark' },
  { id: 'moss', name: 'Moss', group: 'dark' },
  { id: 'paperback-green', name: 'Paperback Green', group: 'dark' },
  { id: 'pine-forest', name: 'Pine Forest', group: 'dark' },
  { id: 'green-phosphor', name: 'Green Phosphor', group: 'dark' },
  { id: 'monoindustrial', name: 'Monoindustrial', group: 'dark' },
  { id: 'mountain-scape-night', name: 'Mountain Scape Night', group: 'dark' },
  { id: 'resort', name: 'Resort', group: 'dark' },
  { id: 'midnight-ocean', name: 'Midnight Ocean', group: 'dark' },
  { id: 'solarized-dark', name: 'Solarized Dark', group: 'dark' },
  { id: 'mariana', name: 'Mariana', group: 'dark' },
  { id: 'petrol-coral', name: 'Petrol & Coral', group: 'dark' },
  { id: 'wada-slate', name: 'Slate & Coral', group: 'dark' },
  { id: 'social-kit', name: 'Social Kit', group: 'dark' },
  { id: 'storm', name: 'Storm', group: 'dark' },
  { id: 'invest-night', name: 'Invest Night', group: 'dark' },
  { id: 'cobalt', name: 'Cobalt', group: 'dark' },
  { id: 'everforest-dark', name: 'Everforest Dark', group: 'dark' },
  { id: 'slate-ember', name: 'Slate Ember', group: 'dark' },
  { id: 'aurora', name: 'Aurora', group: 'dark' },
  { id: 'gadget', name: 'Gadget', group: 'dark' },
  { id: 'night-owl', name: 'Night Owl', group: 'dark' },
  { id: 'ayu-dark', name: 'Ayu Dark', group: 'dark' },
  { id: 'wada-indigo', name: 'Deep Indigo', group: 'dark' },
  { id: 'national-park', name: 'National Park', group: 'dark' },
  { id: 'neon-racer', name: 'Neon Racer', group: 'dark' },
  { id: 'blackboard', name: 'Blackboard', group: 'dark' },
  { id: 'creativity', name: 'Creativity', group: 'dark' },
  { id: 'tomorrow-night-blue', name: 'Tomorrow Night Blue', group: 'dark' },
  { id: 'catppuccin-macchiato', name: 'Catppuccin Macchiato', group: 'dark' },
  { id: 'trail', name: 'Trail', group: 'dark' },
  { id: 'ayu-mirage', name: 'Ayu Mirage', group: 'dark' },
  { id: 'dracula', name: 'Dracula', group: 'dark' },
  { id: 'one-dark', name: 'One Dark', group: 'dark' },
  { id: 'spacecadet', name: 'SpaceCadet', group: 'dark' },
  { id: 'nord', name: 'Nord', group: 'dark' },
  { id: 'julie-night', name: 'Julie Night', group: 'dark' },
  { id: 'paper-plane', name: 'Paper Plane', group: 'dark' },
  { id: 'blueprint', name: 'Blueprint', group: 'dark' },
  { id: 'playlist', name: 'Playlist', group: 'dark' },
  { id: 'violet-bank', name: 'Violet Bank', group: 'dark' },
  { id: 'vinyl', name: 'Vinyl', group: 'dark' },
  { id: 'fitness-pink', name: 'Fitness Pink', group: 'dark' },
  { id: 'language-lab-night', name: 'Language Lab Night', group: 'dark' },
  { id: 'night-flight', name: 'Night Flight', group: 'dark' },
  { id: 'pastels-on-dark', name: 'Pastels on Dark', group: 'dark' },
  { id: 'synthwave', name: "Synthwave '84", group: 'dark' },
  { id: 'twilight', name: 'Twilight', group: 'dark' },
  { id: 'midnight-bank', name: 'Midnight Bank', group: 'dark' },
  { id: 'polyglot', name: 'Polyglot', group: 'dark' },
  { id: 'catppuccin-mocha', name: 'Catppuccin Mocha', group: 'dark' },
  { id: 'helpline', name: 'Helpline', group: 'dark' },
  { id: 'tokyo-night', name: 'Tokyo Night', group: 'dark' },
  { id: 'rose-pine', name: 'Rosé Pine', group: 'dark' },
  { id: 'all-hallows-eve', name: "All Hallow's Eve", group: 'dark' },
  { id: 'paperback-purple', name: 'Paperback Purple', group: 'dark' },
  { id: 'plum', name: 'Plum', group: 'dark' },
  { id: 'dusk', name: 'Dusk', group: 'dark' },
  { id: 'amy', name: 'Amy', group: 'dark' },
  { id: 'black-on-white', name: 'Black on White', group: 'grey' },
  { id: 'paper', name: 'Paper', group: 'grey' },
  { id: 'one-light', name: 'One Light', group: 'grey' },
  { id: 'catppuccin-latte', name: 'Catppuccin Latte', group: 'grey' },
  { id: 'quiet', name: 'Quiet', group: 'grey' },
  { id: 'mac-classic', name: 'Mac Classic', group: 'grey' },
  { id: 'e-ink', name: 'E-ink', group: 'grey' },
  { id: 'magicwb-amiga', name: 'MagicWB (Amiga)', group: 'grey' },
  { id: 'dashboard', name: 'Dashboard', group: 'grey' },
  { id: 'gruvbox-dark-soft', name: 'Gruvbox Dark Soft', group: 'grey' },
  { id: 'gruvbox-dark', name: 'Gruvbox Dark', group: 'grey' },
  { id: 'monokai-bright', name: 'Monokai Bright', group: 'grey' },
  { id: 'monokai', name: 'Monokai', group: 'grey' },
  { id: 'gruvbox-dark-hard', name: 'Gruvbox Dark Hard', group: 'grey' },
  { id: 'atom-dark', name: 'Atom Dark', group: 'grey' },
  { id: 'messenger', name: 'Messenger', group: 'grey' },
  { id: 'graphite', name: 'Graphite', group: 'grey' },
  { id: 'kanagawa-dragon', name: 'Kanagawa Dragon', group: 'grey' },
  { id: 'flexoki-dark', name: 'Flexoki Dark', group: 'grey' },
  { id: 'neon-stats', name: 'Neon Stats', group: 'grey' },
  { id: 'night', name: 'Night', group: 'grey' },
  { id: 'yellow-on-black', name: 'Yellow on Black', group: 'grey' },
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

/** @typedef {string} SchemeChoice The id of an entry of SCHEMES: a theme, or 'auto'. */

let current = 'auto';

const KEY = 'ghostreader:scheme';
const IDS = SCHEMES.map((s) => s.id);
const darkQuery = () => matchMedia('(prefers-color-scheme: dark)');

/**
 * @param {SchemeChoice} choice
 * @param {boolean} deviceDark
 * @returns {string} The id of a theme, never 'auto'.
 */
export function resolveScheme(choice, deviceDark) {
  if (choice === 'auto') return deviceDark ? 'dusk' : 'paper';
  return choice;
}

/**
 * A saved choice as a theme of this version.
 * @param {string | null} saved
 * @returns {SchemeChoice}
 */
export function currentScheme(saved) {
  if (!saved) return 'auto';
  const id = Object.hasOwn(REPLACED, saved) ? REPLACED[saved] : saved;
  return IDS.includes(id) ? id : 'auto';
}

/** @returns {SchemeChoice} */
export function getSchemeChoice() {
  try {
    return currentScheme(localStorage.getItem(KEY));
  } catch {
    return 'auto';
  }
}

/** @param {SchemeChoice} choice */
export function setSchemeChoice(choice) {
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    /* not kept, but still applied for this visit */
  }
  current = choice;
  applyScheme();
}

function applyScheme() {
  const root = document.documentElement;
  root.dataset.scheme = resolveScheme(current, darkQuery().matches);
  // Browser and system bars take the theme's page colour.
  const paper = getComputedStyle(root).getPropertyValue('--paper').trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', paper);
}

/** Applies the saved choice and follows the device's light or dark mode for "Auto". */
export function startScheme() {
  current = getSchemeChoice();
  applyScheme();
  darkQuery().addEventListener('change', applyScheme);
}
