# Sculptbodywears: design tokens

Layout, spacing and type sizes are the same as the original landing and home page designs. Only the colours, fonts and logo below are Sculptbodywears' own.

## Colours
| Token | Value | Use |
|---|---|---|
| Ink | #1F1A17 | text, primary buttons, announcement bar, footer (`--ink`, `--black`, `--deep`, home `--btn`) |
| Ink hover | #3A322D | button hover |
| Cocoa | #6B4A3A | accent: links, tags, badges, selected borders, focus rings, stars, final CTA and home bundle band (`--plum`, `--focus`) |
| Sand | #E9D5C3 | soft section backgrounds, cards, table heads (`--petal`, `--nude-ground`, `--card`, `--blush`, `--sand`) |
| Ivory | #F7F2EC | page background, text on Ink and Cocoa (`--paper`) |
| Muted | #5C5048 | secondary text (AA on Ivory 7.0, on Sand 5.5) |
| Line | #E2D3C4 | borders, dividers |
| Stage | #EFE4D9 | gallery and image backgrounds |
| Selected card | #FFFFFF | selected bundle tier, shade and finder option |
| Error | #A3233A | form errors (AA on Ivory 6.6) |

Allowed text pairs: Ink on Ivory (15.5), Ink on Sand (12.1), Cocoa on Ivory (7.1), Ivory on Cocoa (7.1), Ivory on Ink (15.5). Never Cocoa on Sand or Ink on Cocoa.

Shade swatches (product colours): Cocoa #5B3B31 · Black #1B1B1B · Nude #E3C29E. Gallery tints: #EFE2D6 · #EAE4DE · #F4EADF.

## Type
- Headlines: Marcellus (one weight, 400; headings are set at 400, never bold). Body, UI, buttons and nav: Jost 400–700.
- Self-hosted with @fontsource (latin subset). Preloaded: Marcellus 400, Jost 400 and 500.
- Sizes, line heights and letter spacing as in the original design: scale 13 / 15 / 16 / 18 / 22 / 28 / 40 / 56 / 76.

## Logo
- Ink wordmark, 1200 × 68 px PNG on a transparent background (Shopify CDN `sculptbodywears-A-waistband-ink-1200w.png`). Light backgrounds only.
- Header 19 px tall (14 px on phones), menu 14 px, footer 17 px.
- Favicon: `sculptbody-favicon.svg` (CDN) with `/favicon.ico` fallback and `/apple-touch-icon.png`.

## Layout
- Max width 1320px; margin 40px (20px ≤ 760px); 12-column grid, gutter 24px (16px ≤ 760px).
- Breakpoints: 960px, 760px, 600px, 480px.
