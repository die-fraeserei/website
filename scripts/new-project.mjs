#!/usr/bin/env node
// Scaffolds a new project folder in src/data/projekte/.
//
//   npm run project:new                                   # asks for title, category, date
//   npm run project:new -- "Tele-Body aus Esche"          # title as argument
//   npm run project:new -- "Tele-Body aus Esche" --category Gitarrenteile --date 2026-10-12
//
// Creates src/data/projekte/<YYYY-MM>-<slug>/ with an index.md template (draft: true) and a placeholder
// cover.jpg, so the site keeps building until the real photos are added. See README → "Adding a project".
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { parseArgs } from 'node:util';
import * as prettier from 'prettier';
import sharp from 'sharp';

// Keep in sync with PROJECT_CATEGORIES in src/content.config.ts.
const CATEGORIES = ['Gitarrenteile', 'Schablonen', 'Werkstattzubehör', 'Sonderanfertigung'];
const ROOT = 'src/data/projekte';

const usage = `Usage: npm run project:new -- ["Titel"] [--category <${CATEGORIES.join('|')}>] [--date YYYY-MM-DD] [--slug <slug>]`;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    category: { type: 'string', short: 'c' },
    date: { type: 'string', short: 'd' },
    slug: { type: 'string', short: 's' },
    help: { type: 'boolean', short: 'h' },
  },
});

if (values.help) {
  console.log(usage);
  process.exit(0);
}

const fail = (message) => {
  console.error(`✗ ${message}\n${usage}`);
  process.exit(1);
};

/** "Tele-Body aus Esche & Ahorn" → "tele-body-aus-esche-ahorn" (German umlauts transliterated). */
const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const today = new Date().toLocaleDateString('sv-SE'); // local date as YYYY-MM-DD
const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

// --- Collect input (arguments first, ask for whatever is missing when run in a terminal) ---
let title = positionals.join(' ').trim();
let { category, date, slug } = values;

const interactive = process.stdin.isTTY && (!title || !category);
if (interactive) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  while (!title) title = (await rl.question('Titel des Projekts: ')).trim();
  if (!category) {
    console.log(CATEGORIES.map((c, i) => `  ${i + 1}) ${c}`).join('\n'));
    const answer = (await rl.question('Kategorie [1]: ')).trim() || '1';
    category = CATEGORIES[Number(answer) - 1] ?? answer;
  }
  if (!date) date = (await rl.question(`Datum [${today}]: `)).trim() || today;
  rl.close();
}

if (!title) fail('Bitte einen Titel angeben.');
category ??= CATEGORIES[0];
date ??= today;
if (!CATEGORIES.includes(category)) fail(`Unbekannte Kategorie "${category}". Erlaubt: ${CATEGORIES.join(', ')}.`);
if (!isDate(date)) fail(`Ungültiges Datum "${date}", erwartet YYYY-MM-DD.`);
slug = slugify(slug ?? title);
if (!slug) fail(`Aus "${title}" lässt sich kein URL-Name bilden, bitte --slug angeben.`);

// --- Create folder, index.md and placeholder cover ---
const folder = path.join(ROOT, `${date.slice(0, 7)}-${slug}`);
if (existsSync(folder)) fail(`${folder} existiert bereits.`);

const yamlString = (value) => JSON.stringify(value); // JSON strings are valid YAML scalars
const indexMd = `---
title: ${yamlString(title)}
date: ${date}
category: ${category} # ${CATEGORIES.join(' | ')}
tags: [] # z. B. [Esche, Binding]
teaser: TODO – ein bis zwei Sätze für die Übersicht und die Startseite.
cover: ./cover.jpg
coverAlt: TODO – was ist auf dem Titelbild zu sehen?
facts: # optional, Reihenfolge bleibt erhalten
  Material: TODO
  Dauer: TODO
# captions: # optional: Dateiname → Bildunterschrift (Galerie und unter dem Foto im Text)
#   01-rohling.jpg: Der verleimte Rohling
# testimonial: # optional, nur mit Einverständnis des Kunden
#   quote: …
#   name: Vorname N.
#   role: Hobby-Gitarrenbauer
draft: true # auf false setzen, sobald das Projekt online gehen soll
---

TODO: Erzähl hier die Geschichte des Projekts – was war gewünscht, was war besonders, wie wurde es umgesetzt?

<!-- Fotos im Text: ![Beschreibung](./01-rohling.jpg) -->
`;

await mkdir(folder, { recursive: true });
const indexPath = path.join(folder, 'index.md');
// Format with the repo's Prettier config, so `npm run check` (and CI) stays green.
const prettierOptions = { ...(await prettier.resolveConfig(indexPath)), filepath: indexPath };
await writeFile(indexPath, await prettier.format(indexMd, prettierOptions));

// Placeholder cover (the cover is required, so the build keeps working until the real photo is added).
const label = 'Titelbild ersetzen: cover.jpg';
const coverSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900">
  <rect width="100%" height="100%" fill="#b07a3f"/>
  ${Array.from({ length: 30 }, (_, i) => `<path d="M0 ${i * 30} C 500 ${i * 30 + 25}, 1000 ${i * 30 - 25}, 1600 ${i * 30 + 8}" stroke="rgba(60,30,10,${0.05 + (i % 3) * 0.04})" stroke-width="${5 + (i % 4) * 3}" fill="none"/>`).join('')}
  <rect x="380" y="400" width="840" height="100" rx="16" fill="rgba(23,17,12,.6)"/>
  <text x="800" y="452" dominant-baseline="middle" text-anchor="middle" font-family="Helvetica, Arial" font-size="44" font-weight="700" fill="#F7F2EA">${label}</text>
</svg>`;
await sharp(Buffer.from(coverSvg)).jpeg({ quality: 80 }).toFile(path.join(folder, 'cover.jpg'));

console.log(`✓ Neues Projekt angelegt: ${folder}/
    index.md     Texte und Angaben (draft: true)
    cover.jpg    Platzhalter – durch das echte Titelbild ersetzen

Nächste Schritte:
  1. Fotos in den Ordner legen (cover.jpg, 01-….jpg, 02-….jpg, …)
  2. npm run photos:prepare
  3. index.md ausfüllen (alle TODOs), dann draft: false
  4. npm run dev → http://localhost:4321/projekte/${slug}`);
