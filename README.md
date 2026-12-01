# die-fraeserei.de

Website of **Die Fräserei**, a small CNC milling business making guitar parts and parts for woodworking.
The site is in German; all development documentation is in English.

- **Live:** <https://die-fraeserei.de>
- **Stack:** [Astro 7](https://astro.build) · [Tailwind CSS 4](https://tailwindcss.com) · based on the
  [AstroWind](https://github.com/arthelokyo/astrowind) template
- **Hosting:** GitHub Pages (deployed by GitHub Actions), custom domain
- **Docs:** [`docs/design.md`](docs/design.md) (architecture & decisions) · [`docs/plan.md`](docs/plan.md) (backlog)

## Prerequisites

- Node.js — the version in [`.nvmrc`](.nvmrc) (CI uses exactly this one; `>=22.22.3` works locally)
- npm (ships with Node). **npm is the only supported package manager.**

## Getting started

```sh
npm ci                  # install exactly what package-lock.json specifies
npm run hooks:install   # once per clone: run the CI checks before every commit (see below)
npm run dev             # dev server at http://localhost:4321
```

### Git hooks (prek)

[prek](https://prek.j178.dev/) runs the same checks as CI before every commit, so formatting or lint errors are caught
on your machine instead of failing the PR. prek is a fast, drop-in replacement for
[pre-commit](https://pre-commit.com/); it is installed as a dev dependency, nothing else to install.

1. Install the hook once per clone (after `npm ci`):

   ```sh
   npm run hooks:install   # = npx prek install → writes .git/hooks/pre-commit
   ```

2. Commit as usual. prek runs these hooks (configured in [`.pre-commit-config.yaml`](.pre-commit-config.yaml)):

   | Hook         | npm script               | Checks                                              |
   | ------------ | ------------------------ | --------------------------------------------------- |
   | astro check  | `npm run check:astro`    | TypeScript, Astro components, project front matter  |
   | ESLint       | `npm run check:eslint`   | Code linting                                        |
   | Prettier     | `npm run check:prettier` | Formatting of code, Markdown, YAML, JSON            |
   | markdownlint | `npm run check:markdown` | Markdown structure (alt text, code languages, URLs) |
   | Unit tests   | `npm test`               | Vitest tests (`src/**/*.test.ts`)                   |

   These are exactly the steps of `npm run check`, which CI runs (plus `npm run build`, which is left to CI).

3. If a hook fails, the commit is aborted. Most problems fix themselves with **`npm run fix`** (ESLint, Prettier,
   markdownlint); then `git add` the changes and commit again.

Useful commands:

```sh
npx prek run --all-files   # run all hooks without committing
npx prek run prettier      # run a single hook (ids: astro-check, eslint, prettier, markdownlint, unit-tests)
git commit --no-verify     # skip the hooks in an emergency (CI will still run the checks)
npx prek uninstall         # remove the hook
```

If you prefer a global installation (`brew install prek` or `uv tool install prek`), the same commands work without
`npx`.

## Scripts

| Command                  | What it does                                                                                    |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| `npm run dev`            | Start the dev server with hot reload                                                            |
| `npm run build`          | Production build into `dist/`                                                                   |
| `npm run preview`        | Serve the production build locally                                                              |
| `npm run check`          | `astro check` + ESLint + Prettier + markdownlint + unit tests — the same checks CI and prek run |
| `npm run fix`            | Auto-fix ESLint, Prettier and markdownlint issues                                               |
| `npm test`               | Unit tests (Vitest); `npm run test:watch` re-runs them on every change                          |
| `npm run hooks:install`  | Install the prek Git hook that runs `npm run check` steps before every commit                   |
| `npm run brand:assets`   | Regenerate favicons, OG image and sticker copy from `design/`/`docs/`                           |
| `npm run project:new`    | Scaffold a new project folder (see [Adding a project](#adding-a-project))                       |
| `npm run photos:prepare` | Resize project photos to ≤ 2400 px, fix rotation, strip EXIF/GPS (run before committing photos) |

## Project structure

```text
.github/
  workflows/ci.yml          # PRs + main: npm ci → check → build
  workflows/deploy.yml      # main: build → deploy to GitHub Pages
  dependabot.yml            # weekly, grouped npm + GitHub Actions updates
design/logo-mark.svg        # source of the simplified logo mark
docs/                       # design.md, plan.md, sticker.png (original artwork)
public/CNAME                # custom domain for GitHub Pages
scripts/                    # generate-brand-assets.mjs, prepare-photos.mjs
src/
  config.yaml               # site settings (name, URL, SEO, language, blog off, light-only)
  navigation.ts             # header + footer links
  data/business.ts          # business/contact/legal data (single source of truth)
  data/projekte/<folder>/   # one folder per project: index.md + JPEG photos
  components/CustomStyles.astro      # colour + font tokens
  components/Logo.astro              # header logo (SVG mark + wordmark)
  components/fraeserei/              # our own components (footer, about, contact, projects, gallery)
  utils/projects.ts                  # project queries + gallery image lookup
  assets/styles/fraeserei.css        # our Tailwind additions
  pages/index.astro                  # home page (hero, services, about, contact)
  pages/projekte/index.astro         # project overview (/projekte)
  pages/projekte/[slug].astro        # project pages (/projekte/<slug>)
  pages/impressum.astro, datenschutz.astro, 404.astro
vendor/integration/         # AstroWind's config loader (upstream code)
```

Everything else under `src/` is AstroWind template code; we change it as little as possible
(see "Customisation map" in [`docs/design.md`](docs/design.md)).

## Editing content

- **Business details** (name, address, email, phone, VAT ID): `src/data/business.ts`. Used by the footer, contact
  section, Impressum and Datenschutz. Search for `TODO(owner)` to find all placeholders.
- **Home page texts:** `src/pages/index.astro`, `src/components/fraeserei/*.astro`.
- **Colours / fonts:** `src/components/CustomStyles.astro` and `astro.config.ts` (`fonts`).
- **Logo:** edit `design/logo-mark.svg`, update the inline copy in `src/components/Logo.astro`, then run
  `npm run brand:assets`.

## Adding a project

Projects are shown at [`/projekte`](https://die-fraeserei.de/projekte), each with its own page, and the newest three
appear on the home page. Each project is **one folder** in `src/data/projekte/`:

```text
src/data/projekte/
  2026-10-tele-body-esche/     # YYYY-MM[-DD]-<slug>  →  URL /projekte/tele-body-esche
    index.md                   # front matter + story (Markdown)
    cover.jpg                  # title photo
    01-rohling.jpg             # JPEGs not used in the story appear in the gallery
    02-fraesen.jpg             # below it, sorted by file name
```

1. **Scaffold the project** (from the repository root):

   ```sh
   npx new-project "Tele-Body aus Esche" --category Gitarrenteile --date 2026-10-12
   # or, equivalently
   npm run project:new -- "Tele-Body aus Esche" --category Gitarrenteile --date 2026-10-12
   ```

   This creates `src/data/projekte/2026-10-tele-body-aus-esche/` with an `index.md` template (`draft: true`, all
   places to fill in marked `TODO`) and a placeholder `cover.jpg`, so the site keeps building.

   | Option             | Default    | Description                                                                |
   | ------------------ | ---------- | -------------------------------------------------------------------------- |
   | `"Titel"`          | (asked)    | Project title; the URL slug is derived from it (`ä` → `ae`, `ß` → `ss`, …) |
   | `-c`, `--category` | (asked)    | `Gitarrenteile`, `Schablonen`, `Werkstattzubehör` or `Sonderanfertigung`   |
   | `-d`, `--date`     | today      | `YYYY-MM-DD`; also used for the folder name (`YYYY-MM-…`)                  |
   | `-s`, `--slug`     | from title | Custom URL slug, e.g. `--slug tele-esche` → `/projekte/tele-esche`         |
   | `-h`, `--help`     |            | Show usage                                                                 |

   Run without arguments (`npx new-project`) to be asked for title, category and date interactively. The command
   refuses to overwrite an existing folder.

2. Put your photos (`.jpg`/`.jpeg`) into the folder: replace the placeholder `cover.jpg` with the title photo and
   name the others `01-…`, `02-…` to control the gallery order. The gallery only shows the photos that are not
   already on the page (cover and photos in the story text); the viewer browses all of them in reading order.
3. Run **`npm run photos:prepare`**: it shrinks big phone photos to ≤ 2400 px, fixes the rotation and removes
   EXIF data (incl. GPS location). Astro then creates the small web versions (WebP) and a ≈ 2000 px version for the
   gallery viewer at build time.
4. Fill in `index.md` (all `TODO`s, see the reference below), set `draft: false`, and check the result with
   `npm run dev` → <http://localhost:4321/projekte>.
5. Commit and push (or open a PR). The site is redeployed automatically.

`src/data/projekte/2026-11-beispielprojekt/` is a filled-in example of a project (kept as `draft: true`).

Front matter reference:

| Field         | Required | Description                                                                                |
| ------------- | -------- | ------------------------------------------------------------------------------------------ |
| `title`       | yes      | Project title                                                                              |
| `date`        | yes      | `YYYY-MM-DD`; newest first in all lists                                                    |
| `category`    | yes      | `Gitarrenteile`, `Schablonen`, `Werkstattzubehör` or `Sonderanfertigung`                   |
| `tags`        | no       | List of chips, e.g. `[Esche, Binding]`                                                     |
| `teaser`      | yes      | 1–2 sentences for the overview, home page and as page description                          |
| `cover`       | yes      | Title photo, e.g. `./cover.jpg` (the build fails if the file is missing)                   |
| `coverAlt`    | yes      | Description of the title photo (accessibility)                                             |
| `facts`       | no       | Key/value pairs for the fact box, in the given order (`Kunde`, `Material`, `Dauer`, …)     |
| `captions`    | no       | File name → caption: shown in the gallery viewer and below the photo in the text; alt text |
| `testimonial` | no       | `quote`, `name`, optional `role` → "Stimme des Kunden" block (only with consent!)          |
| `draft`       | no       | `true` hides the project on the live site (still visible in `npm run dev`)                 |

The Markdown body is the project story. Photos can be placed in the text with `![Beschreibung](./01-rohling.jpg)`.

**Photos in the story text:**

- Every photo in the text (and the cover) can be clicked and opens in the gallery viewer (it must be a JPEG in the
  project folder). Photos used in the text are left out of the gallery grid below, so nothing is shown twice.
- By default a photo spans the full text column. To show it smaller, put the width in px as the image title:

  ```md
  ![Halterung für 6 Stege](./IMG_3669.jpeg '500px')
  ```

  Astro then generates the photo at 500 px (plus a 1000 px version for high-resolution screens), centred in the
  column; on phones it shrinks to the screen width. Any other title text is kept as a normal image title.

- To show a description **below the photo**, add it to `captions` in the front matter (file name → text, starting
  at the beginning of the line, not indented under `facts`):

  ```yaml
  captions:
    IMG_3669.jpeg: Halterung für 6 Stege
  ```

  The same text appears in the gallery viewer and serves as alt text. A caption is shown below a photo in the text
  when the photo stands in its own paragraph (an empty line before and after).

> **Note:** Astro caches the rendered Markdown in `.astro/data-store.json`. A change to
> `src/utils/rehype-project-images.ts` clears that cache automatically (its source hash is part of the config, see
> `astro.config.ts`). If the dev server ever shows outdated text, restart it with `npm run dev -- --force`.

## Deployment

Every push to `main` triggers `.github/workflows/deploy.yml`, which builds the site and publishes `dist/` to GitHub
Pages. Pull requests run `.github/workflows/ci.yml` only.

### One-time setup

1. GitHub organisation `die-fraeserei`, repository [`die-fraeserei/website`](https://github.com/die-fraeserei/website);
   push `main`.
2. **Verify the domain** for the organisation (Org settings → Pages → _Add a domain_) by adding the TXT record GitHub
   shows. This prevents domain takeover.
3. Repository → Settings → Pages → _Build and deployment_ → Source: **GitHub Actions**.
4. DNS records at the domain provider:

   | Name                                    | Type  | Value                                                                                      |
   | --------------------------------------- | ----- | ------------------------------------------------------------------------------------------ |
   | `@`                                     | A     | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`                 |
   | `@`                                     | AAAA  | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` |
   | `www`                                   | CNAME | `die-fraeserei.github.io.` (the organisation's Pages host)                                 |
   | `@`                                     | CAA   | `0 issue "letsencrypt.org"` (GitHub Pages certificates come from Let's Encrypt)            |
   | `_github-pages-challenge-die-fraeserei` | TXT   | value shown by GitHub in step 2                                                            |

   DNS is hosted at Hetzner (`*.ns.hetzner.com`); the records can be imported as a zone file in the Hetzner Console.

5. Settings → Pages → Custom domain: `die-fraeserei.de` (already set via `public/CNAME`), then tick
   **Enforce HTTPS** once the certificate is issued. GitHub redirects `www` to the apex automatically.

## Dependencies & updates

- `package-lock.json` is committed and is the source of truth; CI always runs `npm ci`.
- **Dependabot** opens grouped PRs every Monday (Astro, Tailwind, lint/types, everything else; GitHub Actions
  separately). Majors come as individual PRs. Merge when CI is green; for majors read the changelog first.
- **AstroWind** is not an npm package — it was copied in at a pinned commit. See
  [`docs/design.md`](docs/design.md#updating-from-upstream-astrowind) for how to pull in upstream fixes.

## License

Site content and branding © Die Fräserei. Template code from AstroWind is MIT-licensed, see [`LICENSE.md`](LICENSE.md).
