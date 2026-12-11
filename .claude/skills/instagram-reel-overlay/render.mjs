// Renders an Instagram reel title overlay (transparent PNG, 1080 x 1920) with headless Google Chrome.
//
// Usage: node .claude/skills/instagram-reel-overlay/render.mjs "<title>" ["<subtitle>"] [--kicker "<text>"] [--out <file>]
//        node .claude/skills/instagram-reel-overlay/render.mjs --section "<title>" ["<sub header>"] [--out <file>]
// Default output: docs/images/instagram/reel-title-<slug of title>[-<slug of subtitle>].png,
//                 with --section: docs/images/instagram/reel-section-[<slug of sub header>-]<slug of title>.png
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../../..');

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  if (i === -1) return undefined;
  const [, value] = args.splice(i, 2);
  return value;
};
const kicker = opt('--kicker');
const sectionIndex = args.indexOf('--section');
const section = sectionIndex !== -1;
if (section) args.splice(sectionIndex, 1);
const out = opt('--out');
const [title, second = ''] = args;
// The second argument is the subtitle below the bar, or in section mode the sub header above the title.
const subtitle = section ? '' : second;
const over = section ? second : '';
if (!title) {
  console.error('Usage: render.mjs [--section] "<title>" ["<subtitle>"] [--kicker "<text>"] [--out <file>]');
  process.exit(1);
}

const slug = (s) =>
  s
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const file = resolve(
  out ??
    `${repo}/docs/images/instagram/reel-${section ? 'section' : 'title'}-${[slug(over), slug(title), slug(subtitle)].filter(Boolean).join('-')}.png`
);
mkdirSync(dirname(file), { recursive: true });

const chrome = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p));
if (!chrome) {
  console.error('Google Chrome not found; set CHROME_PATH.');
  process.exit(1);
}

const url = pathToFileURL(resolve(here, 'overlay.html'));
url.search = new URLSearchParams({
  h: title,
  s: subtitle,
  o: over,
  ...(kicker ? { k: kicker } : {}),
  ...(section ? { m: 'section' } : {}),
}).toString();

execFileSync(
  chrome,
  [
    '--headless',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1080,1920',
    '--default-background-color=00000000',
    '--allow-file-access-from-files',
    '--virtual-time-budget=2000',
    `--screenshot=${file}`,
    url.href,
  ],
  { stdio: 'ignore' }
);
console.log(file);
