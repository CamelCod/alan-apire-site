# DESIGN.md: Arup / Masdar / WSP Engineering Typography & Alanpire Design System

## Source
- URL: https://www.arup.com/ (supplemented with https://www.masdar.ae/ar for Arabic typography and https://www.wsp.com/en-ae for Middle East engineering sans proportions)
- Capture date: 2026-11-27
- Evidence: Firecrawl `branding` + `images` + `screenshot` scrapes stored in `.firecrawl/arup-branding.json`, `.firecrawl/arup-screenshot.png`, `.firecrawl/masdar-ar-branding.json`, and `.firecrawl/wsp-branding.json`.

## Reference Screenshot
![Full-page screenshot of Arup](./.firecrawl/arup-screenshot.png)

Use this screenshot and the extracted branding JSONs as the factual source for the trilingual typography system adapted onto Alanpire's existing navy/cream/brass palette.

## Design Summary
Global engineering consultancies pair an authoritative screen serif for headline statements (Arup: `Spectral`, observed `h1: 68px`) with a neutral grotesque sans for body text and dense technical parameters (WSP Middle East: `PP Neue Montreal`, Dar: `Aktiv Grotesk`), while leading UAE clean-energy and infrastructure organizations use `Cairo` (`masdar.ae/ar`, observed `h1: 68px`, `body: 18px`) for crisp modern Arabic display and body hierarchy.

For Alanpire (`en` / `ar` RTL / `ru`), this system unifies all three scripts inside the open-source **IBM Plex** superfamily (`public/fonts/`) paired with self-hosted **Noto Sans / Noto Sans Arabic** fallback so unusual glyphs never render as missing boxes:
- **English (`en`) & Russian (`ru`) Display & Body**: `IBM Plex Sans` (variable `300–700`, Latin & Cyrillic subsets) — designed with matching proportions and stroke contrast across Latin and Cyrillic.
- **Arabic RTL (`ar`) Display & Body**: `IBM Plex Sans Arabic` (`400`, `500`, `600`, `700` Arabic subset) — assigned via `:lang(ar)` first in the stack so Arabic glyphs never fall back to system fonts, with weight-matched Latin (`375` variable weight inside Arabic contexts).
- **Technical Metadata / Indices**: `IBM Plex Mono` (`400`, `500`) — step indices (`01`, `02`, `03`), years, and domain tags.
- **Global Fallback**: `Noto Sans Arabic` & `Noto Sans` (`400`) placed at the end of every stack so script subsets load per language on demand while rare Unicode glyphs remain covered.

## Design Tokens

### Colors
Observed reference signals vs. Alanpire repository tokens:
- Reference primary backgrounds: `#FFFFFF` (Arup/Masdar), `#141212` (WSP dark theme).
- Alanpire production tokens (preserved):
  - `--bg-warm`: `#faf9f6` (primary light page surface)
  - `--text-navy`: `#0b1930` (primary text & hero/footer backdrop)
  - `--surface-blueprint`: `#081325` (deep blueprint frame)
  - `--border-hairline`: `#e2e5eb` (1px card/section hairlines)
  - `--accent-brass`: `#b08d57` (architectural border/divider rule; `#78592b` for small text on `#faf9f6` to satisfy WCAG AA)
  - Action accent: `#0b4ea2` (primary CTA), `#083c7d` (hover)

### Typography
- `--font-display`: `'IBM Plex Sans', 'IBM Plex Sans Arabic', 'Noto Sans', 'Noto Sans Arabic', system-ui, -apple-system, sans-serif` (EN & RU `h1`, `h2` weight `600`)
- `--font-sans`: `'IBM Plex Sans', 'IBM Plex Sans Arabic', 'Noto Sans', 'Noto Sans Arabic', system-ui, -apple-system, sans-serif` (EN & RU body weight `400`, UI, nav, forms)
- `--font-arabic`: `'IBM Plex Sans Arabic', 'IBM Plex Sans', 'Noto Sans Arabic', 'Noto Sans', system-ui, sans-serif` (AR `:lang(ar)` / `dir="rtl"` display `700` & body `400–600`, `line-height: 1.72`, `letter-spacing: 0`)
- `--font-mono`: `'IBM Plex Mono', 'IBM Plex Sans', 'Noto Sans', ui-monospace, monospace`
- Fluid & stepped scale (in `rem` / `clamp()` with `<meta name="text-scale" content="scale" />`):
  - `body`: `clamp(1.125rem, 1.08rem + 0.25vw, 1.25rem)` (18–20px)
  - `h1`: `clamp(2.5rem, 1.65rem + 2.8vw, 3.875rem)` (40–62px)
  - `h2`: `clamp(1.875rem, 1.4rem + 1.5vw, 2.5rem)` (30–40px)
  - `h3`: `clamp(1.3125rem, 1.2rem + 0.35vw, 1.5rem)` (21–24px)
  - `--text-xs`: `0.875rem` (14px), `--text-sm`: `1rem` (16px), `--text-base`: `1.125rem` (18px), `--text-lg`: `1.25rem` (20px)

### Spacing And Layout
- Base unit: `4px` (`0.25rem`, observed on Arup & Masdar).
- Container: `max-w-6xl` (`1152px`), generous section padding (`py-16 sm:py-24`).
- Sharp architectural geometry (`rounded-none` cards with `1px` `#e2e5eb` borders and `#b08d57` top rules; `rounded` 4px on interactive buttons/inputs).

## Components
- **Hero**: Deep `#0b1930` backdrop with translucent industrial piping & blueprint graphic, directional contrast scrim, `#b08d57` eyebrow rule, `IBM Plex Sans` / `IBM Plex Sans Arabic` `h1`, and primary/outline CTAs.
- **Process steps**: 3-column grid with `01`/`02`/`03` `IBM Plex Mono` indices and `#b08d57` top borders.
- **Capabilities grid**: 2-column responsive grid with full-width 5th card (`md:col-span-2`), `16:9` AVIF/WebP technical visuals, and bulleted deliverable records.
- **Project case cards**: `<dl>` scope/role/year metadata block with `IBM Plex Mono` location/year line and brass attribution border.

## Page Patterns
- Consistent trilingual parity (`en`, `ar` RTL, `ru`) via Astro static generation and `src/i18n/partner/*.json`.
- Localized `1200×630` Open Graph cards (`public/brand/og-{en,ar,ru}.png`) using the same `IBM Plex Sans` / `IBM Plex Sans Arabic` / `IBM Plex Mono` font stack.

## Content Style
- Direct, factual technical procurement copy with explicit UAE consultant boundaries, verified scope attribution, and zero em dashes in UI prose.

## Agent Build Instructions
1. Self-host script-subsetted `IBM Plex Sans`, `IBM Plex Sans Arabic`, `IBM Plex Mono`, `Noto Sans`, and `Noto Sans Arabic` WOFF2 files in `public/fonts/` and declare `@font-face` in `src/styles/fonts.css`.
2. Preload only the 1–3 critical above-the-fold WOFF2 files per active script (`en` Latin, `ru` Cyrillic, `ar` Arabic) in `src/layouts/Base.astro`.
3. Keep `html` free of hardcoded `font-size` overrides and include `<meta name="text-scale" content="scale" />`.

## Rerun Inputs
workflow: firecrawl-website-design-clone
source_url: https://www.arup.com/
target_stack: Astro 7 + Tailwind CSS v4
output: DESIGN.md
