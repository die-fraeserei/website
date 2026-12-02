# Agent instructions — die-fraeserei.de

Website of "Die Fräserei" (CNC milling: guitar parts, woodworking parts). Astro 7 + Tailwind CSS 4, based on a pinned
copy of the AstroWind template, deployed to GitHub Pages.

- **Site content: German**, informal address with capitalised "Du/Dich/Dein/Euch" (not "Sie/Ihr"). **Code, comments, commits and docs: English.**
- Read [`docs/design.md`](docs/design.md) (architecture, decisions, customisation map) and
  [`docs/plan.md`](docs/plan.md) (backlog) before larger changes. Update both when decisions or scope change.

## Workflow

1. **Trunk-based on `main`.** Make changes directly on `main`; do not create feature branches and do not open pull
   requests. (Dependabot PRs are the exception: handle them only when asked.)
2. **Do not commit or push.** When a change is done and `npm run check && npm run build` pass, stop and ask the owner
   to test it locally (say what to look at, e.g. which URL in `npm run dev`) and to commit and push it themselves.
   Suggest a commit message (Conventional Commits, English).
3. **After the owner has committed and pushed**, ask whether to check the GitHub workflows. When confirmed, check the
   runs for the pushed commit (`gh run list --branch main`, `gh run watch <id>`, `gh run view <id> --log-failed`):
   both `CI` and `Deploy to GitHub Pages`. If a run failed, find the cause, fix it locally and go back to step 2 (the
   owner tests and commits the fix). Report green runs briefly.

## Commands

| Command                  | Purpose                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------- |
| `npm ci`                 | Install dependencies exactly as locked                                             |
| `npm run dev`            | Dev server at localhost:4321                                                       |
| `npm run check`          | astro check + ESLint + Prettier + markdownlint + unit tests (CI and prek run this) |
| `npm run fix`            | Auto-fix ESLint + Prettier + markdownlint                                          |
| `npm test`               | Unit tests (Vitest, `src/**/*.test.ts`)                                            |
| `npm run build`          | Production build to `dist/` (CI runs this)                                         |
| `npm run brand:assets`   | Regenerate favicons / OG image / sticker copy                                      |
| `npm run photos:prepare` | Resize/rotate project photos, strip EXIF/GPS                                       |

Always run `npm run check && npm run build` after changes. Pure helpers (no `astro:*` imports) get unit tests next to
them (`*.test.ts`); keep Astro-dependent code thin so the logic stays testable. The prek pre-commit hook
(`.pre-commit-config.yaml`) runs the same npm scripts as CI; when adding a check, add it to `npm run check` and as a
hook there, so both stay in sync.
New rehype/remark plugins that change rendered Markdown should get a `sourceHash` option like
`projectImagesRehypePlugin` in `astro.config.ts`, so Astro's Markdown cache (`.astro/data-store.json`) is cleared
when they change. Fallback: `npm run dev -- --force`.

## Conventions

- **npm only**, never commit other lockfiles. Add dependencies sparingly; Dependabot keeps them updated.
- **Light only:** do not add dark-mode styles or a theme toggle.
- **No external runtime requests** (fonts, images, scripts, embeds) — GDPR. Fonts go through Astro's Fonts API.
- **Colours:** use the tokens (`text-primary`, `bg-surface`, `bg-card`, `border-line`, `text-muted`, …) defined in
  `src/components/CustomStyles.astro` and `src/assets/styles/fraeserei.css`; no hard-coded colours.
- **Upstream code:** prefer adding our own components in `src/components/fraeserei/` over editing AstroWind files.
  If an upstream file must change, record it in the customisation map in `docs/design.md`.
- **Business data** (address, email, phone, legal) only in `src/data/business.ts`.
- **Projects** live in `src/data/projekte/<YYYY-MM-slug>/` (`index.md` + JPEGs, scaffold with `npx new-project "Titel"`; schema in `src/content.config.ts`,
  queries in `src/utils/projects.ts`). Run `npm run photos:prepare` before committing photos. See README.
- Any feature that processes personal data (forms, analytics, maps) requires updating `src/pages/datenschutz.astro`.

## AstroWind reference

- Site config: `src/config.yaml` → virtual module `astrowind:config` (`SITE`, `I18N`, `METADATA`, `APP_BLOG`, `UI`).
- Path alias `~/` → `src/`.
- Widgets (`src/components/widgets/`): `Hero`, `Features`, `Content`, `Steps`, `FAQs`, `CallToAction`, … — props in
  `src/types.d.ts`; wrap custom sections in `WidgetWrapper` + `Headline` (`src/components/ui/`).
- Images: `src/components/common/Image.astro` (local images optimised by Sharp to WebP).
- Icons: `astro-icon` with the Tabler set (`tabler:<name>`).
- Upstream how-to guides for common tasks: `.agents/skills/` (written for the generic template — check against our
  conventions above, e.g. ignore dark-mode advice).
