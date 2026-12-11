---
name: instagram-reel-overlay
description: Render an Instagram reel overlay (transparent 1080x1920 PNG in the website colours) - either a reel title (title + optional subtitle, e.g. "Teil 2") or a section title within a reel (one headline). Use when the owner asks for a new reel title, reel section/chapter title, reel overlay or Instagram title graphic.
---

# Instagram reel title overlay

The owner lays these PNGs over a photo or video in DaVinci Resolve. Style "Verlauf oben": dark espresso gradient
from the top, gold logo mark with the kicker "Aus der Werkstatt", the title in cream Barlow Condensed (uppercase), a
gold bar, and the optional subtitle in gold below the bar.

## Input

The owner provides only:

- **Title** (required), e.g. "Einen Gitarrenhals fräsen". Pass it as written; CSS sets it in uppercase.
- **Subtitle** (optional), e.g. "Teil 1". Without one, nothing is shown below the gold bar.

Do not ask for more. Change the kicker (`--kicker "…"`) only when the owner asks for it.

## Render

```sh
node .claude/skills/instagram-reel-overlay/render.mjs "Einen Gitarrenhals fräsen" "Teil 1"
```

- Output: `docs/images/instagram/reel-title-<title-slug>[-<subtitle-slug>].png` (umlauts become ae/oe/ue/ss), e.g.
  `reel-title-einen-gitarrenhals-fraesen-teil-1.png`. `--out <file>` overrides the path.
- Needs Google Chrome (headless); set `CHROME_PATH` if it is not in the default location.

## Check before reporting

1. Read the PNG and look at it: title wraps cleanly (`text-wrap: balance`), nothing is cut off at the right edge.
2. Check size and alpha: `sips -g pixelWidth -g pixelHeight -g hasAlpha <file>` → 1080, 1920, `yes`.
3. The text block must stay between y ≈ 250 px and y ≈ 1560 px (Instagram UI). Very long titles (more than 4 lines)
   push the subtitle down: suggest a shorter title rather than shrinking the font.

## Section title within a reel

For a subsection (chapter) inside a reel, e.g. "Halsrohling vorbereiten": same gradient, title and gold bar, but **no
logo/kicker and no subtitle below the bar**. The owner provides the headline and optionally a sub header (e.g.
"Setup 1"), which is shown in gold **above** the headline.

```sh
node .claude/skills/instagram-reel-overlay/render.mjs --section "Halsrohling vorbereiten"
node .claude/skills/instagram-reel-overlay/render.mjs --section "Halsstab und Index Pins fräsen" "Setup 1"
```

Output: `docs/images/instagram/reel-section-[<sub-header-slug>-]<title-slug>.png`, e.g.
`reel-section-setup-1-halsstab-und-index-pins-fraesen.png`. Fix obvious typos in the headline and mention the fix to
the owner.

## Report

Run the checks above for every overlay, then give the owner the file path. Do not commit (see AGENTS.md); suggest e.g.
`docs: add Instagram reel overlay "<title>"`.

## Files

- `overlay.html`: the template (layout, colours from `src/components/CustomStyles.astro`, mark from
  `design/logo-mark.svg`). Change the design here, then re-render any overlays the owner still needs.
- `render.mjs`: builds the file name and runs headless Chrome with a transparent background.
- `fonts/`: Barlow Condensed 700/800 (latin), SIL Open Font License, copied from the Fontsource build so rendering
  works offline.
