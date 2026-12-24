# Colour system

All colours are tokens in `src/app/themes.css`, one block for each theme. `src/app/themes.test.js`
reads that file and checks every contrast rule below in every theme, so `npm test` fails if an edit breaks one.

## Roles

Colour has a meaning. Use a colour only for its role.

| Role | Token | Used for |
|---|---|---|
| Accent | `--acc` | The one key element of a diagram, the focus bar of a data chart, numbers, the progress strip |
| Accent text | `--acc-text`, `--acc-fg` | Labels and item titles; large numbers |
| Tint | `--tint` | Summary box, cover panel, entity boxes. The accent mixed into the page colour |
| Ink | `--ink`, `--body` | Text; ink shapes (`--ink-box`) such as an opening question; in some themes a second dark colour, not the text colour |
| Grey | `--muted`, `--mark` | Secondary text; ordinary data marks (bars, dots) |
| Faint | `--faint` | Borders of things not written yet or still to come. Never text |
| Negative | `--neg`, `--neg-line` | The negative side of a comparison |
| On accent | `--on-acc` | Text on accent and ink shapes: white on light pages, near-black on dark pages |

Rules:

- **One key element per diagram**, in the accent colour; everything else grey or ink. Colour shows
  focus, not decoration.
- **Colour is never the only cue.** Every data mark has a label or a value.
- **Contrast** (WCAG 2): text 4.5:1 on the page, on cards and on tints, and body text 7:1 on the page;
  shapes and data marks 3:1.
- **Rings of a layers chart** lie on each other, so their accent adds up. It stays at 27% or less
  (`LAYER_MAX` in `src/model/svg_text.js`), and the text on them is ink.

## Themes

156 themes, in `src/app/themes.css`. The menu's Theme button opens the theme screen
(`src/app/components/theme_screen.jsx`): every theme as a small page of a book, in rainbow order. The order goes by
one base colour for each theme: its page colour if the page is colourful, else its accent; themes
without a colour come last. So a touch of green gives green pages and dark pages with a green accent.
Each three themes, one row on a phone, run from light to dark. The strip at the top is the same
rainbow, blended; it and the list move together.

A tap on a theme shows three larger pages and one button, "Use this theme". The app then always uses
it, in light and in dark mode. Until a theme is picked, the app uses Paper, or Dusk when the device is
in dark mode.

Where the colours come from:

- **Ghostreader, Atom, Sublime Text, Zed.** The first themes of the app. The names stay, but many
  pages and accents changed, so that the themes differ from each other: a page takes a colour from
  the theme itself, or the accent is another colour of the same palette. They are no longer exact
  copies of the editors' themes.
- **Known palettes** (Dracula, Nord, Catppuccin and others). Published colours, moved only where a
  contrast rule needs it.
- **Paper, print and screens; places, plants and food.** Made for Ghostreader. Black on White and
  Yellow on Black have the most contrast.
- **Sanzo Wada's colour dictionary.** Colours of *A Dictionary of Colour Combinations*.
- **Colours of an app design.** Taken from pictures of app designs; only the colours.

**A new theme must look different.** Two themes are too similar when both the page and the accent are
nearly the same. Compare a new theme with its neighbours on the theme screen before you add it. It
needs an entry in `src/model/schemes.js`, beside the themes with the same base colour; a block in
`themes.css`; its id in `public/theme.js`; and a line in the tables below. When a theme goes, add it to
`REPLACED` in `schemes.js` and in `public/theme.js`, so a saved choice moves to its replacement.

### Light pages

| Theme | From | Page | Accent |
|---|---|---|---|
| Riso Pink | Paper, print and screens | `#ffc9dc` | `#2743b0` |
| Rose Garden | Places, plants and food | `#f5c4cc` | `#9d1f42` |
| Crowd Pink | Colours of an app design | `#fe8189` | `#0f4f70` |
| Blossom Trip | Colours of an app design | `#f6aca8` | `#3a2a54` |
| Cosmetic | Colours of an app design | `#fcd3d3` | `#9b6359` |
| Dawn | Sublime Text | `#f6dfd3` | `#794938` |
| Seashell | Sanzo Wada's colour dictionary | `#fdd4bd` | `#1c4286` |
| Peach | Places, plants and food | `#ffc9a3` | `#a8390f` |
| Adobe | Places, plants and food | `#dd9a76` | `#5e1600` |
| Paperback Orange | Paper, print and screens | `#f48a3c` | `#4a1500` |
| Kraft | Paper, print and screens | `#d0ae80` | `#7d1616` |
| Harvest | Colours of an app design | `#feac01` | `#15191c` |
| Cinnamon | Sanzo Wada's colour dictionary | `#eeb480` | `#004f46` |
| Geometric | Colours of an app design | `#fcb145` | `#0f5f5c` |
| Meditation | Colours of an app design | `#fec27b` | `#cd3e02` |
| Beige Home | Colours of an app design | `#dcccbc` | `#7d5c54` |
| Apricot Ink | Places, plants and food | `#ffc67d` | `#3a2f8c` |
| City Ride | Colours of an app design | `#f4d8c1` | `#097eaa` |
| Rosé Pine Dawn | Zed Legacy Themes extension | `#faf0e6` | `#ad5d74` |
| Salmon Press | Paper, print and screens | `#fff1e5` | `#990f3d` |
| Flexoki Light | Known palette | `#fffcf0` | `#657e07` |
| Solarized Light | Atom, Sublime Text | `#fdf6e3` | `#057ac0` |
| Gruvbox Light Hard | Zed | `#f9f5d7` | `#076678` |
| Gruvbox Light | Zed | `#fbf1c7` | `#af3a03` |
| Legal Pad | Paper, print and screens | `#fff3a0` | `#c0301f` |
| Sulphur & Violet | Sanzo Wada's colour dictionary | `#f5ecc2` | `#a93a72` |
| Everforest Light | Known palette | `#efebd4` | `#6d7c05` |
| Warm | Ghostreader | `#f7e8cc` | `#95661a` |
| Kanagawa Lotus | Known palette | `#f2ecbc` | `#624c83` |
| Eiffel | Sublime Text | `#ebe0c8` | `#0100b6` |
| Rubric | Paper, print and screens | `#eedfb8` | `#b3261a` |
| Sunflower | Places, plants and food | `#ffdc5c` | `#7a3300` |
| Gruvbox Light Soft | Zed | `#ebdbb2` | `#8f3f71` |
| Olive Buff | Sanzo Wada's colour dictionary | `#c1c494` | `#82241f` |
| Matcha | Places, plants and food | `#cfdca6` | `#3c5f1d` |
| Herbarium | Paper, print and screens | `#d9deae` | `#7a3b1c` |
| Sweet Lime | Colours of an app design | `#dde5a9` | `#3e4b53` |
| iPlastic | Sublime Text | `#cdebcd` | `#027c28` |
| Sage & Plum | Places, plants and food | `#bccab5` | `#6b2452` |
| Wanderluxe | Colours of an app design | `#81d18e` | `#2159e9` |
| Invest | Colours of an app design | `#00dda2` | `#334050` |
| Cobalt Green | Sanzo Wada's colour dictionary | `#96d1aa` | `#4f4086` |
| Watermelon | Places, plants and food | `#bdeccb` | `#c0203f` |
| Atom Light | Atom | `#e2f1ef` | `#008080` |
| Celeste | Sublime Text | `#c3ebe3` | `#b75c08` |
| Mountain Scape | Colours of an app design | `#81d9c1` | `#154943` |
| Lagoon | Places, plants and food | `#9fdcd8` | `#005a66` |
| Plant Shop | Colours of an app design | `#9ae1dd` | `#5c750a` |
| Sky & Orange | Colours of an app design | `#9bf2fd` | `#c55206` |
| Breakers | Sublime Text | `#cfe5ea` | `#1b7676` |
| Kingfisher | Sanzo Wada's colour dictionary | `#a7d4e4` | `#a62c37` |
| Market | Colours of an app design | `#55abc4` | `#4b2f9a` |
| Language Lab | Colours of an app design | `#d9e1e8` | `#be4c82` |
| Taxi | Colours of an app design | `#d8e4ed` | `#d92a15` |
| Campus | Colours of an app design | `#d8e0eb` | `#af6308` |
| Doctor | Colours of an app design | `#9dc4fe` | `#1c4fc4` |
| Metaverse | Colours of an app design | `#b5b4eb` | `#7212c3` |
| Venice | Colours of an app design | `#d0d2f8` | `#353edc` |
| Flight Lilac | Colours of an app design | `#e4dbfc` | `#e90b2b` |
| LAZY | Sublime Text | `#dee2fa` | `#3b5bb5` |
| Base16 Tomorrow Light | Atom | `#efe4f4` | `#8959a8` |
| Lavender Field | Places, plants and food | `#d6c8f0` | `#5b2a9c` |
| Orchid | Colours of an app design | `#c89cf3` | `#4a2882` |
| Bubblegum | Places, plants and food | `#ff9fd0` | `#4a149c` |

### Dark pages

| Theme | From | Page | Accent |
|---|---|---|---|
| Paperback Cerise | Paper, print and screens | `#99124a` | `#ffd3a8` |
| Wine | Places, plants and food | `#45091f` | `#e9b658` |
| Project Alpha | Colours of an app design | `#390118` | `#ff2f74` |
| Volcano | Places, plants and food | `#1d0d0a` | `#ff5a2a` |
| Red | Known palette | `#390000` | `#ff6262` |
| Birds of Paradise | Known palette | `#372725` | `#ef5d32` |
| Ember | Colours of an app design | `#8f2f0e` | `#fec27c` |
| Terracotta Night | Places, plants and food | `#5a2414` | `#ffb884` |
| Espresso Libre | Sublime Text | `#321d12` | `#e8a566` |
| Mint Chocolate | Places, plants and food | `#2f1b14` | `#86e3bd` |
| Amber Phosphor | Paper, print and screens | `#1c0f00` | `#ffa51f` |
| Olive Grove | Places, plants and food | `#40411f` | `#f0cf60` |
| Moss | Places, plants and food | `#26301a` | `#c5d84a` |
| Paperback Green | Paper, print and screens | `#0d5138` | `#f5d77a` |
| Pine Forest | Places, plants and food | `#0f2e22` | `#e6a55c` |
| Green Phosphor | Paper, print and screens | `#04180b` | `#3dff6e` |
| Monoindustrial | Known palette | `#222c28` | `#a39e64` |
| Mountain Scape Night | Colours of an app design | `#154943` | `#81d9c1` |
| Resort | Colours of an app design | `#006254` | `#fe9a4d` |
| Midnight Ocean | Places, plants and food | `#03262b` | `#2ed3de` |
| Solarized Dark | Atom, Sublime Text | `#002b36` | `#c79a08` |
| Mariana | Sublime Text | `#1f3d4d` | `#f9ae58` |
| Petrol & Coral | Colours of an app design | `#014960` | `#fe9079` |
| Slate & Coral | Sanzo Wada's colour dictionary | `#34454c` | `#f58e84` |
| Social Kit | Colours of an app design | `#005f80` | `#fec80a` |
| Storm | Places, plants and food | `#3b4a57` | `#ffd84d` |
| Invest Night | Colours of an app design | `#334050` | `#00dda2` |
| Cobalt | Sublime Text | `#003468` | `#ff9d00` |
| Everforest Dark | Known palette | `#2d353b` | `#a7c080` |
| Slate Ember | Colours of an app design | `#2a333c` | `#fc8424` |
| Aurora | Places, plants and food | `#0a2436` | `#63f2b4` |
| Gadget | Colours of an app design | `#0a1e33` | `#22ae83` |
| Night Owl | Known palette | `#011627` | `#c792ea` |
| Ayu Dark | Zed | `#0d1017` | `#e6b450` |
| Deep Indigo | Sanzo Wada's colour dictionary | `#051230` | `#f99d1b` |
| National Park | Colours of an app design | `#111324` | `#fc6f86` |
| Neon Racer | Colours of an app design | `#101629` | `#cc54fc` |
| Blackboard | Sublime Text | `#13203f` | `#fbde2d` |
| Creativity | Colours of an app design | `#051b61` | `#fe53ad` |
| Tomorrow Night Blue | Known palette | `#002451` | `#d1f1a9` |
| Catppuccin Macchiato | Known palette | `#24273a` | `#a6da95` |
| Trail | Colours of an app design | `#20283e` | `#0ccc6c` |
| Ayu Mirage | Zed | `#242936` | `#5ccfe6` |
| Dracula | Known palette | `#282a36` | `#ff79c6` |
| One Dark | Atom, Zed | `#282c34` | `#61afef` |
| SpaceCadet | Sublime Text | `#1d2951` | `#d9b77e` |
| Nord | Known palette | `#2e3440` | `#88c0d0` |
| Julie Night | Colours of an app design | `#283b63` | `#f46364` |
| Paper Plane | Colours of an app design | `#1138b6` | `#ffffff` |
| Blueprint | Paper, print and screens | `#174a8c` | `#a9dcff` |
| Playlist | Colours of an app design | `#3f3fa8` | `#fea401` |
| Violet Bank | Colours of an app design | `#5140a6` | `#d9c6ff` |
| Vinyl | Colours of an app design | `#3a3271` | `#e38be3` |
| Fitness Pink | Colours of an app design | `#353645` | `#fe6fb5` |
| Language Lab Night | Colours of an app design | `#2e2c61` | `#feba02` |
| Night Flight | Colours of an app design | `#3a2a54` | `#aa79ed` |
| Pastels on Dark | Sublime Text | `#2f2d45` | `#b4b4ff` |
| Synthwave '84 | Known palette | `#2a1f4a` | `#ff7edb` |
| Twilight | Sublime Text | `#2a1d45` | `#d9ac62` |
| Midnight Bank | Colours of an app design | `#22233b` | `#fc24e4` |
| Polyglot | Colours of an app design | `#1d1658` | `#feac2b` |
| Catppuccin Mocha | Known palette | `#1e1e2e` | `#cba6f7` |
| Helpline | Colours of an app design | `#280550` | `#a55dfc` |
| Tokyo Night | Known palette | `#1a1b26` | `#7aa2f7` |
| Rosé Pine | Zed Legacy Themes extension | `#191724` | `#ebbcba` |
| All Hallow's Eve | Sublime Text | `#1b0a26` | `#f58220` |
| Paperback Purple | Paper, print and screens | `#4c2a78` | `#ffcf5c` |
| Plum | Places, plants and food | `#46183e` | `#ff9fc4` |
| Dusk | Ghostreader. Default in dark mode | `#2c1f2a` | `#e5836b` |
| Amy | Sublime Text | `#2b0030` | `#a080ff` |

### Whites, greys and blacks

| Theme | From | Page | Accent |
|---|---|---|---|
| Black on White | Paper, print and screens | `#ffffff` | `#000000` |
| Paper | Ghostreader. Default in light mode | `#fafafa` | `#b5432b` |
| One Light | Atom, Zed | `#f3f3f6` | `#a626a4` |
| Catppuccin Latte | Known palette | `#e6e9ef` | `#8839ef` |
| Quiet | Ghostreader | `#dfe2e7` | `#4a5a72` |
| Mac Classic | Sublime Text | `#d0d0d0` | `#0000dd` |
| E-ink | Paper, print and screens | `#cfd1cb` | `#303430` |
| MagicWB (Amiga) | Sublime Text | `#9c9c9c` | `#1b2f8f` |
| Dashboard | Colours of an app design | `#3b3c42` | `#fbc33b` |
| Gruvbox Dark Soft | Zed | `#3c3836` | `#d3869b` |
| Gruvbox Dark | Zed | `#282828` | `#fe8019` |
| Monokai Bright | Sublime Text | `#272822` | `#f92672` |
| Monokai | Sublime Text | `#272822` | `#e6db74` |
| Gruvbox Dark Hard | Zed | `#1d2021` | `#b8bb26` |
| Atom Dark | Atom | `#1d1f21` | `#a8ff60` |
| Messenger | Colours of an app design | `#1d1d1d` | `#8962df` |
| Graphite | Colours of an app design | `#1a1a1c` | `#f2f2f3` |
| Kanagawa Dragon | Known palette | `#181616` | `#8a9a7b` |
| Flexoki Dark | Known palette | `#100f0f` | `#d14d41` |
| Neon Stats | Colours of an app design | `#010101` | `#855bed` |
| Night | Ghostreader. For reading in bed | `#000000` | `#b8694c` |
| Yellow on Black | Paper, print and screens | `#000000` | `#ffe600` |

## Accent

One accent for the whole book. Every part and every chapter uses the same colours: a reader moves
from chapter to chapter without a change of colour. The only sign of a new chapter is the small
break between segments in the progress strip at the top.

Each theme has three accent steps: `--acc` for shapes, `--acc-text` for small text and `--acc-fg` for
large numbers. Dark pages have a light accent with dark text on it; light pages the opposite.
A book file has no colour field: `npm run validate` reports a `theme` left in an old file.

## Charts with several series (not used yet)

For future charts that show several things at once, use one hue: the accent for the one series in
focus, grey for the others, and labels on every series. Magnitude: one hue, light to dark (tint,
fill, text step).

## Charts and the PDF

Charts follow the same roles: the one key element (the centre of a cast map, the turning-point
scene, the conclusion) in the accent colour, everything else in ink and grey, names on tint pills.
Data charts (bars, story threads) have no key element; their caption says what the marks mean.
A downloaded PDF has the colours of the theme in use: the page to its edges, text, charts and footer.
The build makes one PDF for each book, in Paper's colours, and the app replaces them at the download
(`src/services/pdf_colours.js`). So in Paper every token needs its own colour, and a new token needs an entry in
`TOKENS` in that file; `src/services/pdf_colours.test.js` checks both. A colour that is not a token does not change:
always use a token, alone or mixed with `transparent`.
