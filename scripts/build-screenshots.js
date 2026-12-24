#!/usr/bin/env node
// Makes the README's pictures in docs/images/ from the app itself, on a Vite dev server.
//
//   npm run build:screenshots                  every picture
//   npm run build:screenshots -- menu theme    only these (the names in STILLS and GIFS, or pdf)
//
// To add a picture: add an entry to STILLS (one screen) or GIFS (a series of actions), run the
// script with its name, and show the file in README.md. `pdf` needs a build (npm run build) and
// poppler-utils (pdftoppm).
//
// The Fiction pictures come from one chapter of a Fiction guide (STORY), in its four styles.
//
// Exit codes: 0 = done, 1 = a picture failed, or README.md and docs/images/ do not match.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { createServer } from 'vite';
import { recolourPdf } from '../src/lib/pdf-colours.js';
import { buildPlan } from '../src/model/plan.js';

const BOOK = 'nexus-summary';
const STORY = 'plexus-fiction';
const STORY_CHAPTER = 'ch14';
const SIZE = { width: 360, height: 660 };
const BORDER = '#c9cacc';

const root = resolve(import.meta.dirname, '..');
const out = join(root, 'docs/images');
const plans = {};
const planOf = (book) => (plans[book] ??= buildPlan(JSON.parse(readFileSync(join(root, `src/books/${book}.json`), 'utf8'))));

/** The address of the first screen of a chapter that passes the test. Screens are found by what they
 * are, not by number, so an edit of the book does not move the pictures to other screens. */
function at(chapterId, test, book = BOOK) {
  const s = planOf(book).screens.find((x) => x.chapter.id === chapterId && test(x));
  if (!s) throw new Error(`no such screen in ${chapterId}: change the entry in scripts/build-screenshots.js`);
  return `#/read/${book}/${chapterId}/${s.inChapter + 1}`;
}
const opener = (ch) => at(ch, (s) => s.content.type === 'opener');
const section = (ch, title) => at(ch, (s) => s.section?.title === title);
const chart = (ch, kind) => at(ch, (s) => s.content.chart === kind);
const story = (style, test) => at(STORY_CHAPTER, test, `${STORY}-${style}`);

/** One screen each: name → address. */
const STILLS = {
  opener: () => opener('ch5'),
  before: () => section('ch5', 'Before this chapter'),
  recap: () => section('ch5', 'Recap'),
  'in-short': () => section('ch5', 'In short'),
  'mind-map': () => chart('ch5', 'mindmap'),
  'where-it-stands': () => section('ch5', 'Where it stands'),
  timeline: () => chart('ch5', 'timeline'),
  compare: () => at('ch5', (s) => s.content.label === 'Chernobyl and Three Mile Island'),
  cycle: () => chart('ch8', 'cycle'),
  matrix: () => chart('ch2', 'matrix'),
  branches: () => chart('ch2', 'branches'),
  bars: () => chart('prologue', 'bars'),
  // Fiction: one chapter of the story, then the same chapter in each style.
  scenes: () => story('map', (s) => s.content.type === 'scenes'),
  'what-happens': () => story('map', (s) => s.content.type === 'scene-list' && s.content.from > 0),
  relations: () => story('map', (s) => s.content.chart === 'network'),
  'story-map': () => story('map', (s) => s.content.type === 'figure'),
  'style-map': () => story('map', (s) => s.content.chart === 'flow'),
  'style-recap': () => story('recap', (s) => s.content.label === 'Key moments'),
  'style-recall': () => story('recall', (s) => s.content.type === 'quiz'),
  'style-layers': () => story('layers', (s) => s.content.label === 'In three points'),
};

/** Moving pictures: name → first address and the actions. `f` is the finger (see finger()). */
const GIFS = {
  // The whole app in one picture, at the top of the README.
  reading: [() => opener('ch5'), async (f) => {
    await f.wait(1500);
    for (const ms of [1300, 1500, 1500, 1900, 1700]) await f.up(ms);
    await f.left(1500);
    await f.hold(2400);
  }],
  open: [() => '#/', async (f) => {
    await f.wait(1300);
    await f.tap('.book-card:has-text("Harari") .bc-open', 1600);
    await f.up(1500);
  }],
  screen: [() => section('ch5', 'In short'), async (f) => {
    await f.wait(1200);
    for (let i = 0; i < 3; i++) await f.up(1300);
  }],
  chapter: [() => opener('ch4'), async (f) => {
    await f.wait(1200);
    for (let i = 0; i < 3; i++) await f.left(1200);
  }],
  menu: [() => chart('ch5', 'flow'), async (f) => {
    await f.wait(1000);
    await f.hold(1500);
    const target = '.toc-ch:has-text("Stories: Unlimited") .toc-sections button:has-text("Key moments")';
    await f.scroll('.menu-sheet', target, 6, 50);
    await f.tap(target, 1900);
  }],
  theme: [() => chart('ch5', 'flow'), async (f) => {
    await f.wait(1000);
    await f.hold(1000);
    await f.tap('.theme-row', 1100);
    const target = '.ts-card:has(.ts-name:text-is("Nord"))';
    await f.scroll('.ts-list', target, 10, 90);
    await f.tap(target, 1300);
    await f.tap('.ts-pick', 900);
    await f.closeMenu(1900);
  }],
};

/** Acts on the page like a finger, shows where it is, and collects frames: { png, ms }. */
async function finger(page) {
  const frames = [];
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Animation.enable');
  await page.evaluate(() => {
    const dot = document.createElement('div');
    dot.id = 'finger';
    dot.style.cssText = 'position:fixed;z-index:99999;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;'
      + 'background:rgba(40,60,120,.35);border:2px solid rgba(40,60,120,.6);box-sizing:border-box;pointer-events:none;display:none';
    document.body.append(dot);
  });
  const shot = async (ms) => { frames.push({ png: await page.screenshot(), ms }); };
  const show = (x, y) => page.evaluate(([l, t]) => {
    const { style } = document.getElementById('finger');
    style.display = l === null ? 'none' : 'block';
    style.left = `${l}px`;
    style.top = `${t}px`;
  }, [x, y]);
  const hide = () => show(null, null);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const speed = (playbackRate) => cdp.send('Animation.setPlaybackRate', { playbackRate });

  const swipe = async (x0, y0, x1, y1, ms) => {
    await show(x0, y0);
    await shot(150);
    await touch('touchStart', x0, y0);
    for (let i = 1; i <= 6; i++) {
      const x = x0 + ((x1 - x0) * i) / 6;
      const y = y0 + ((y1 - y0) * i) / 6;
      await touch('touchMove', x, y);
      await show(x, y);
      await shot(40);
    }
    // The slide runs at a tenth of its speed while the frames are taken.
    await speed(0.1);
    await touch('touchEnd');
    await hide();
    for (let i = 0; i < 6; i++) {
      await page.waitForTimeout(330);
      await shot(50);
    }
    await speed(1);
    await page.waitForTimeout(450);
    await shot(ms);
  };
  const menuOpen = () => page.evaluate(() => document.documentElement.classList.contains('menu-open'));

  return {
    frames,
    wait: shot,
    up: (ms) => swipe(250, 520, 250, 230, ms),
    left: (ms) => swipe(300, 430, 70, 430, ms),
    async tap(selector, ms) {
      const target = page.locator(selector).first();
      await target.scrollIntoViewIfNeeded();
      const r = await target.boundingBox();
      const [x, y] = [r.x + r.width / 2, r.y + r.height / 2];
      await show(x, y);
      await shot(450);
      await hide();
      await page.touchscreen.tap(x, y);
      await page.waitForTimeout(700);
      await shot(ms);
    },
    /** A long press: opens the menu, at its top. */
    async hold(ms) {
      await show(180, 470);
      await touch('touchStart', 180, 470);
      for (let i = 0; i < 9 && !(await menuOpen()); i++) {
        await shot(80);
        await page.waitForTimeout(20);
      }
      await page.waitForFunction(() => document.documentElement.classList.contains('menu-open'), null, { timeout: 3000 });
      await page.waitForTimeout(600);
      await touch('touchEnd');
      await hide();
      await page.waitForTimeout(600);
      await page.evaluate(() => { document.querySelector('.menu-sheet').scrollTop = 0; });
      await page.waitForTimeout(100);
      await shot(ms);
    },
    /** Scrolls a list until the target is in the middle. */
    async scroll(list, target, steps, ms) {
      const box = page.locator(list);
      const from = await box.evaluate((e) => e.scrollTop);
      const a = await box.boundingBox();
      const b = await page.locator(target).first().boundingBox();
      const by = b.y + b.height / 2 - (a.y + a.height / 2);
      for (let i = 1; i <= steps; i++) {
        await box.evaluate((e, top) => { e.scrollTop = top; }, from + (by * i) / steps);
        await page.waitForTimeout(60);
        await shot(i < steps ? ms : 650);
      }
    },
    async closeMenu(ms) {
      for (let i = 0; i < 3 && (await menuOpen()); i++) {
        await page.keyboard.press('Escape');
        await page.waitForTimeout(400);
      }
      await shot(ms);
    },
  };
}

const framed = (png, width) => sharp(png).removeAlpha().extend({ top: width, bottom: width, left: width, right: width, background: BORDER });

/** Opens an address in a new phone-sized window, with the gesture hint already seen. */
async function open(browser, base, hash, scale) {
  const context = await browser.newContext({ viewport: SIZE, deviceScaleFactor: scale, hasTouch: true, isMobile: true, colorScheme: 'light' });
  await context.addInitScript(() => localStorage.setItem('ghostreader:hint-seen', '1'));
  const page = await context.newPage();
  await page.goto(`${base}${hash}`);
  await page.waitForSelector(hash === '#/' ? '.bc-open' : '.reader');
  await page.waitForTimeout(800);
  return page;
}

async function still(browser, base, name) {
  const page = await open(browser, base, STILLS[name](), 2);
  await framed(await page.screenshot(), 2).png({ palette: true, colours: 128, dither: 0 }).toFile(join(out, `${name}.png`));
  await page.context().close();
}

async function gif(browser, base, name) {
  const [start, act] = GIFS[name];
  const page = await open(browser, base, start(), 1);
  const f = await finger(page);
  await act(f);
  await page.context().close();
  const pages = await Promise.all(f.frames.map(({ png }) => framed(png, 1).png().toBuffer()));
  await sharp(pages, { join: { animated: true } })
    .gif({ delay: f.frames.map(({ ms }) => ms), loop: 0, colours: name === 'theme' ? 256 : 128, dither: 0 })
    .toFile(join(out, `${name}.gif`));
}

/** Three pages of the built PDF, side by side, each in another theme: the cover and the start of
 * Chapter 1. The app's own code changes the colours. */
async function pdf(browser, app) {
  const file = join(root, `dist/pdf/${BOOK}.pdf`);
  if (!existsSync(file)) throw new Error('no PDF in dist/pdf: run `npm run build` first');
  const dir = mkdtempSync(join(tmpdir(), 'ghostreader-'));
  try {
    const page = await browser.newPage();
    await page.goto(app);
    const pages = [];
    for (const [n, theme] of [[1, 'paper'], [6, 'matcha'], [7, 'dusk']]) {
      const map = await page.evaluate(async (id) => (await import('/src/lib/pdf-colours.js')).colourMap(id), theme);
      const themed = join(dir, `${theme}.pdf`);
      writeFileSync(themed, await (await recolourPdf(new Uint8Array(readFileSync(file)), map)).bytes());
      execFileSync('pdftoppm', ['-r', '80', '-png', '-singlefile', '-f', n, '-l', n, themed, join(dir, String(n))].map(String));
      pages.push(framed(join(dir, `${n}.png`), 2).png().toBuffer());
    }
    await page.close();
    await sharp(await Promise.all(pages), { join: { across: 3 } }).png({ palette: true, colours: 256 }).toFile(join(out, 'pdf.png'));
  } finally {
    rmSync(dir, { recursive: true });
  }
}

const all = [...Object.keys(STILLS), ...Object.keys(GIFS), 'pdf'];
const asked = process.argv.slice(2);
const unknown = asked.filter((n) => !all.includes(n));
if (unknown.length) {
  console.error(`build-screenshots: no picture ${unknown.join(', ')}. Names: ${all.join(', ')}`);
  process.exit(1);
}

const server = await createServer({ root, logLevel: 'silent', server: { port: 5318, host: '127.0.0.1' } });
await server.listen();
const app = server.resolvedUrls.local[0];
const browser = await chromium.launch();
let failed = 0;

const queue = [...(asked.length ? asked : all)];
const worker = async () => {
  for (let name = queue.shift(); name; name = queue.shift()) {
    try {
      if (name === 'pdf') await pdf(browser, app);
      else if (STILLS[name]) await still(browser, app, name);
      else await gif(browser, app, name);
      console.log(`${name}: done`);
    } catch (e) {
      failed++;
      console.log(`${name}: FAILED, ${e.message.split('\n')[0]}`);
    }
  }
};
await Promise.all(Array.from({ length: 4 }, worker));
await browser.close();
await server.close();

// Every picture in the README exists, and every picture in the folder is in the README.
const shown = new Set([...readFileSync(join(root, 'README.md'), 'utf8').matchAll(/docs\/images\/([\w.-]+)/g)].map((m) => m[1]));
const files = new Set(readdirSync(out));
for (const f of shown) if (!files.has(f)) { failed++; console.log(`README.md shows ${f}, but docs/images/ does not have it`); }
for (const f of files) if (!shown.has(f)) { failed++; console.log(`docs/images/${f} is not in README.md: show it or delete it`); }
process.exit(failed ? 1 : 0);
