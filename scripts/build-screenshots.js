#!/usr/bin/env node
// Makes the README's pictures in docs/images/ from the app itself, on a Vite
// dev server.
//
//   npm run build:screenshots                  every picture
//   npm run build:screenshots -- menu theme    only these (the names in STILLS,
//       or pdf)
//
// To add a picture: add an entry to STILLS, run the script with its name, and
// show the file in README.md. `pdf` needs a build (npm run build) and
// poppler-utils (pdftoppm).
//
// The Fiction pictures come from one chapter of a Fiction guide (STORY).
//
// Exit codes: 0 = done, 1 = a picture failed, or README.md and docs/images/ do
// not match.

import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { createServer } from 'vite';
import { recolourPdf } from '../src/services/pdf_colours.js';
import { buildPlan } from '../src/model/plan.js';

/**
 * @import { Browser, Locator, Page } from 'playwright'
 * @import { PlanScreen } from '../src/model/plan.js'
 */

const BOOK = 'nexus-summary';
const STORY = 'plexus-fiction';
const STORY_CHAPTER = 'ch14';
const SIZE = { width: 360, height: 660 };
const BORDER = '#c9cacc';

const root = resolve(import.meta.dirname, '..');
const out = join(root, 'docs/images');
const plans = {};
function planOf(book) {
  return (plans[book] ??= buildPlan(
    JSON.parse(readFileSync(join(root, `src/books/${book}.json`), 'utf8')),
  ));
}

/**
 * The address of the first screen of a chapter that passes the test. Screens
 * are found by what they are, not by number, so an edit of the book does not
 * move the pictures to other screens.
 * @param {string} chapterId
 * @param {(screen: PlanScreen) => boolean} test
 * @param {string} [book]
 * @returns {string}
 */
function at(chapterId, test, book = BOOK) {
  const s = planOf(book).screens.find(
    (x) => x.chapter.id === chapterId && test(x),
  );
  if (!s) {
    throw new Error(
      `no such screen in ${chapterId}: change the entry in scripts/build-screenshots.js`,
    );
  }
  return `#/read/${book}/${chapterId}/${s.inChapter + 1}`;
}
function opener(ch) {
  return at(ch, (s) => s.content.type === 'opener');
}
function section(ch, title) {
  return at(ch, (s) => s.section?.title === title);
}
function chart(ch, kind) {
  return at(ch, (s) => s.content.chart === kind);
}
function story(test) {
  return at(STORY_CHAPTER, test, STORY);
}

/**
 * Opens the menu, then the theme screen, with a theme in the middle of the
 * list.
 * @param {Page} page
 * @param {string} name
 * @returns {Promise<Locator>} The card of the theme.
 */
async function toTheme(page, name) {
  await page.keyboard.press('Escape');
  await page.waitForTimeout(700);
  await page.locator('.menu-theme').tap();
  await page.waitForTimeout(700);
  const card = page.locator(`.ts-card:has(.ts-name:text-is("${name}"))`);
  await card.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(300);
  return card;
}

/**
 * One screen each: name → address, or [address, what to do there before the
 * picture].
 */
const STILLS = {
  library: () => '#/',
  cover: () => `#/read/${BOOK}`,
  menu: () => [chart('ch5', 'flow'), (page) => page.keyboard.press('Escape')],
  theme: () => [chart('ch5', 'flow'), (page) => toTheme(page, 'Nord')],
  'new-theme': () => [
    chart('ch5', 'flow'),
    async (page) => {
      await (await toTheme(page, 'Nord')).tap();
      await page.locator('.ts-pick').tap();
      await page.waitForTimeout(500);
      for (
        let i = 0;
        i < 3 && (await page.locator('html.menu-open').count());
        i++
      ) {
        await page.keyboard.press('Escape');
        await page.waitForTimeout(400);
      }
    },
  ],
  opener: () => opener('ch5'),
  before: () => section('ch5', 'Before this chapter'),
  recap: () => section('ch5', 'Recap'),
  'in-short': () => section('ch5', 'In short'),
  'mind-map': () => chart('ch5', 'mindmap'),
  'where-it-stands': () => section('ch5', 'Where it stands'),
  timeline: () => chart('ch5', 'timeline'),
  compare: () =>
    at('ch5', (s) => s.content.label === 'Chernobyl and Three Mile Island'),
  cycle: () => chart('ch8', 'cycle'),
  matrix: () => chart('ch2', 'matrix'),
  branches: () => chart('ch2', 'branches'),
  bars: () => chart('prologue', 'bars'),
  // Fiction: one chapter of the story.
  scenes: () => story((s) => s.content.type === 'scenes'),
  'what-happens': () =>
    story((s) => s.content.type === 'scene-list' && s.content.from > 0),
  relations: () => story((s) => s.content.chart === 'network'),
  'story-map': () => story((s) => s.content.type === 'figure'),
};

function framed(png, width) {
  return sharp(png).removeAlpha().extend({
    top: width,
    bottom: width,
    left: width,
    right: width,
    background: BORDER,
  });
}

/**
 * Opens an address in a new window with the size of a phone.
 * @param {Browser} browser
 * @param {string} base The address of the app.
 * @param {string} hash
 * @param {number} scale The device pixels of one CSS pixel.
 * @returns {Promise<Page>}
 */
async function open(browser, base, hash, scale) {
  const context = await browser.newContext({
    viewport: SIZE,
    deviceScaleFactor: scale,
    hasTouch: true,
    isMobile: true,
    colorScheme: 'light',
  });
  const page = await context.newPage();
  await page.goto(`${base}${hash}`);
  await page.waitForSelector(hash === '#/' ? '.bc-open' : '.reader');
  await page.waitForTimeout(800);
  return page;
}

async function still(browser, base, name) {
  const [address, act] = [STILLS[name]()].flat();
  const page = await open(browser, base, address, 2);
  if (act) {
    await act(page);
    await page.waitForTimeout(900);
  }
  await framed(await page.screenshot(), 2)
    .png({ palette: true, colours: name === 'theme' ? 256 : 128, dither: 0 })
    .toFile(join(out, `${name}.png`));
  await page.context().close();
}

/**
 * Two pages of the built PDF, one above the other, each in another theme: the
 * cover and the start of Chapter 1. The picture has the size of a phone screen,
 * like all the others. The app's own code changes the colours.
 * @param {Browser} browser
 * @param {string} app
 */
async function pdf(browser, app) {
  const file = join(root, `dist/pdf/${BOOK}.pdf`);
  if (!existsSync(file)) {
    throw new Error('no PDF in dist/pdf: run `npm run build` first');
  }
  const dir = mkdtempSync(join(tmpdir(), 'ghostreader-'));
  try {
    const page = await browser.newPage();
    await page.goto(app);
    const pages = [];
    for (const [n, theme] of [
      [1, 'paper'],
      [6, 'matcha'],
    ]) {
      const map = await page.evaluate(
        async (id) =>
          (await import('/src/services/pdf_colours.js')).colourMap(id),
        theme,
      );
      const themed = join(dir, `${theme}.pdf`);
      writeFileSync(
        themed,
        await (
          await recolourPdf(new Uint8Array(readFileSync(file)), map)
        ).bytes(),
      );
      execFileSync(
        'pdftoppm',
        [
          '-r',
          '120',
          '-png',
          '-singlefile',
          '-f',
          n,
          '-l',
          n,
          themed,
          join(dir, String(n)),
        ].map(String),
      );
      const sheet = await sharp(join(dir, `${n}.png`))
        .resize({ height: 620 })
        .png()
        .toBuffer();
      pages.push(await framed(sheet, 2).png().toBuffer());
    }
    await page.close();
    const { width } = await sharp(pages[0]).metadata();
    const [w, h] = [SIZE.width * 2, SIZE.height * 2];
    const both = await sharp({
      create: { width: w, height: h, channels: 3, background: '#e9eaec' },
    })
      .composite(
        pages.map((input, i) => ({
          input,
          left: Math.round((w - width) / 2),
          top: 24 + i * 648,
        })),
      )
      .png()
      .toBuffer();
    await framed(both, 2)
      .png({ palette: true, colours: 256 })
      .toFile(join(out, 'pdf.png'));
  } finally {
    rmSync(dir, { recursive: true });
  }
}

const all = [...Object.keys(STILLS), 'pdf'];
const asked = process.argv.slice(2);
const unknown = asked.filter((n) => !all.includes(n));
if (unknown.length) {
  console.error(
    `build-screenshots: no picture ${unknown.join(', ')}. Names: ${all.join(', ')}`,
  );
  process.exit(1);
}

const server = await createServer({
  root,
  logLevel: 'silent',
  server: { port: 5318, host: '127.0.0.1' },
});
await server.listen();
const app = server.resolvedUrls.local[0];
const browser = await chromium.launch();
let failed = 0;

const queue = [...(asked.length ? asked : all)];
async function worker() {
  for (let name = queue.shift(); name; name = queue.shift()) {
    try {
      if (name === 'pdf') await pdf(browser, app);
      else await still(browser, app, name);
      console.log(`${name}: done`);
    } catch (e) {
      failed++;
      console.log(`${name}: FAILED, ${e.message.split('\n')[0]}`);
    }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
await browser.close();
await server.close();

// Every picture in the README exists, and every picture in the folder is in the
// README.
const shown = new Set(
  [
    ...readFileSync(join(root, 'README.md'), 'utf8').matchAll(
      /docs\/images\/([\w.-]+)/g,
    ),
  ].map((m) => m[1]),
);
const files = new Set(readdirSync(out));
for (const f of shown) {
  if (!files.has(f)) {
    failed++;
    console.log(`README.md shows ${f}, but docs/images/ does not have it`);
  }
}
for (const f of files) {
  if (!shown.has(f)) {
    failed++;
    console.log(`docs/images/${f} is not in README.md: show it or delete it`);
  }
}
process.exit(failed ? 1 : 0);
