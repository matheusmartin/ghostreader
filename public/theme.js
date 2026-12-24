// Sets the theme before the first paint, so it never flashes. index.html loads this file as it is, before the app. It has
// the same rules as src/model/schemes.js and src/services/scheme.js, and src/app/themes.test.js checks the two lists.
(() => {
  const schemes = [
    'riso-pink', 'rose-garden', 'crowd-pink', 'blossom-trip', 'cosmetic', 'dawn', 'wada-seashell', 'peach', 'adobe',
    'paperback-orange', 'kraft', 'harvest', 'wada-cinnamon', 'geometric', 'meditation', 'beige-home', 'apricot-ink',
    'city-ride', 'rose-pine-dawn', 'salmon-press', 'flexoki-light', 'solarized-light', 'gruvbox-light-hard',
    'gruvbox-light', 'legal-pad', 'wada-sulphur', 'everforest-light', 'warm', 'kanagawa-lotus', 'eiffel', 'rubric',
    'sunflower', 'gruvbox-light-soft', 'wada-olive-buff', 'matcha', 'herbarium', 'sweet-lime', 'iplastic',
    'sage-plum', 'wanderluxe', 'invest', 'wada-cobalt-green', 'watermelon', 'atom-light', 'celeste', 'mountain-scape',
    'lagoon', 'plant-shop', 'sky-fitness', 'breakers', 'wada-kingfisher', 'market', 'language-lab', 'taxi', 'campus',
    'doctor', 'metaverse', 'venice', 'flight-lilac', 'lazy', 'base16-tomorrow-light', 'lavender-field', 'orchid',
    'bubblegum', 'paperback-cerise', 'wine', 'project-alpha', 'volcano', 'red', 'birds-of-paradise', 'ember',
    'terracotta-night', 'espresso-libre', 'mint-chocolate', 'amber-phosphor', 'olive-grove', 'moss',
    'paperback-green', 'pine-forest', 'green-phosphor', 'monoindustrial', 'mountain-scape-night', 'resort',
    'midnight-ocean', 'solarized-dark', 'mariana', 'petrol-coral', 'wada-slate', 'social-kit', 'storm',
    'invest-night', 'cobalt', 'everforest-dark', 'slate-ember', 'aurora', 'gadget', 'night-owl', 'ayu-dark',
    'wada-indigo', 'national-park', 'neon-racer', 'blackboard', 'creativity', 'tomorrow-night-blue',
    'catppuccin-macchiato', 'trail', 'ayu-mirage', 'dracula', 'one-dark', 'spacecadet', 'nord', 'julie-night',
    'paper-plane', 'blueprint', 'playlist', 'violet-bank', 'vinyl', 'fitness-pink', 'language-lab-night',
    'night-flight', 'pastels-on-dark', 'synthwave', 'twilight', 'midnight-bank', 'polyglot', 'catppuccin-mocha',
    'helpline', 'tokyo-night', 'rose-pine', 'all-hallows-eve', 'paperback-purple', 'plum', 'dusk', 'amy',
    'black-on-white', 'paper', 'one-light', 'catppuccin-latte', 'quiet', 'mac-classic', 'e-ink', 'magicwb-amiga',
    'dashboard', 'gruvbox-dark-soft', 'gruvbox-dark', 'monokai-bright', 'monokai', 'gruvbox-dark-hard', 'atom-dark',
    'messenger', 'graphite', 'kanagawa-dragon', 'flexoki-dark', 'neon-stats', 'night', 'yellow-on-black',
  ];
  // Themes of earlier versions, and the theme that replaces each.
  const replaced = {
    'ayu-light': 'gruvbox-light',
    'base16-tomorrow-dark': 'tokyo-night',
    'idle': 'paper',
    'sixteen': 'atom-light',
    'slush-and-poppies': 'taxi',
    'sunburst': 'yellow-on-black',
    'zenburnesque': 'dashboard',
  };
  let id = 'auto';
  try {
    // 'ghostwriter:scheme': the old name of the app. src/services/storage.js moves it to the new key.
    id = localStorage.getItem('ghostreader:scheme') || localStorage.getItem('ghostwriter:scheme') || id;
  } catch {
    // The browser blocks the storage: use the theme of the device.
  }
  id = id.split(' ')[0];
  if (Object.hasOwn(replaced, id)) id = replaced[id];
  if (!schemes.includes(id)) id = matchMedia('(prefers-color-scheme: dark)').matches ? 'dusk' : 'paper';
  document.documentElement.dataset.scheme = id;
})();
