# Plan & backlog

Architecture and decisions: see [`design.md`](design.md).

## Iteration 1 — business card (current)

- [x] Import AstroWind at a pinned commit; remove demo content and unused dependencies
- [x] Theme: "Dark workshop – light" palette, Barlow Condensed + Inter (self-hosted), light only
- [x] Logo mark (SVG), favicons, OG image
- [x] Home page: hero, Leistungen, Über mich, Kontakt
- [x] Impressum, Datenschutz, 404 (German)
- [x] GitHub workflows: CI, deploy to Pages; Dependabot; `CNAME`
- [x] Docs: README, design.md, plan.md, AGENTS.md
- [ ] **Owner:** fill in `src/data/business.ts` and other `TODO(owner)` items (`grep -rn "TODO(owner)" src`)
- [ ] **Owner:** review texts (claims, services, about, facts) and the legal pages
- [x] GitHub org + repo, Pages (GitHub Actions), domain verified, DNS at Hetzner
- [ ] First push to `main`, enforce HTTPS
- [ ] Check the live site (HTTPS, `www` redirect, social preview, favicon)

## Iteration 2 — Projekte

- [x] Content collection `projekte` (folder per project, JPEGs not on the page → gallery), utilities
- [x] Overview `/projekte` (zigzag), project page (hero + facts, gallery with viewer, customer voice, newer/older)
- [x] "Neueste Projekte" on the home page, "Projekte" in header/footer (active on sub-pages)
- [x] `npm run photos:prepare` (resize, rotate, strip EXIF/GPS), sample draft project, docs
- [x] `npx new-project` scaffold command
- [x] Story photos: zoom into the gallery viewer on click, optional width via image title (`'500px'`)
- [ ] **Owner:** first real project (replace or delete `src/data/projekte/2026-11-beispielprojekt/`)
- [ ] **Owner:** customer consent for names/quotes/photos

## Iteration 3 — Über mich

- [x] "Über mich" as its own page `/ueber-mich` (removed from the home page), header/footer links updated
- [x] Portrait placeholder, key facts, CV-like timeline (`src/data/werdegang.ts`)
- [ ] **Owner:** portrait photo (`src/assets/images/portrait.jpg`), intro text, real milestones (years, texts)

## Backlog

Roughly in priority order.

### Content

- [ ] Real photos: workshop, machine, finished parts (hero/about), with alt texts
- [ ] Detail pages per service (Gitarrenteile, Schablonen, Werkstattzubehör, Sonderanfertigungen)
- [ ] FAQ (file formats, materials, lead times, pricing basics, shipping) — AstroWind `FAQs` widget adds FAQPage structured data
- [ ] Price information / "So läuft ein Auftrag ab" (process steps — `Steps` widget)

### Features

- [ ] Projects: filter overview by category; pagination once there are many projects
- [ ] Projects: structured data (`CreativeWork`) and per-project OG description tuning
- [ ] Contact form (e.g. Web3Forms/Formspree or own endpoint) with spam protection; update Datenschutz
- [ ] Shop or product catalogue (e.g. standard templates)
- [ ] Blog / "Werkstatt-Notizen" (re-enable AstroWind blog, add MDX back if needed)
- [ ] Privacy-friendly analytics (self-hosted/cookieless); update Datenschutz
- [ ] English version (i18n)
- [x] Social links (Instagram) in footer

### Design

- [ ] Full dark-mode removal: delete `dark:` classes, `ToggleTheme.astro`, `ApplyColorMode.astro`, theme option in
      `vendor/integration` and the `@variant dark` in `tailwind.css`
- [ ] Refine logo mark (end-mill flutes, wood block perspective) — possibly a professional vector version
- [ ] Subtle wood texture/grain accents (e.g. section dividers) without hurting the clean look
- [ ] Optimise `og-default.png` (claim text next to the sticker)

### Engineering

- [ ] Dependabot auto-merge for patch updates when CI is green
- [ ] Lighthouse / accessibility checks in CI (e.g. `lhci`, `pa11y`)
- [ ] `actionlint` in CI for workflow files
- [ ] Pin GitHub Actions to commit SHAs (Dependabot keeps them updated)
- [ ] Review inherited `overrides` in `package.json`; drop entries no longer needed
- [ ] TypeScript 7: once `@astrojs/check` and `typescript-eslint` accept 7.x, remove the `ignore` rule in
      `.github/dependabot.yml` and upgrade
- [ ] Remove unused AstroWind widgets/components and the `flat-color-icons` icon set
- [ ] Migrate to AstroWind v2 integration once released
