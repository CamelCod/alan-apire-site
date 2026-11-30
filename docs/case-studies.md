# Case study publishing framework

Every Alanpire case study has the same shape, in the same order, in English, Arabic and Russian.
The page is built from frontmatter fields only, so a case can't drift from the template.
The build fails if a published case breaks the rules below.

## The fixed page structure

| # | Section on the page | Field(s) | Limit |
|---|---|---|---|
| 1 | Discipline tag, title, one-line summary | `discipline`, `title`, `summary` | title ≤ 70, summary ≤ 160 characters |
| 2 | **At a glance** grid + illustrative image | `location`, `year`, `role`, 2–4 `facts`, `scope`, `coverUrl`/`cover`, `coverAlt` | fact value ≤ 80 |
| 3 | **The brief** | `brief` | 40–320 |
| 3 | **What the team did** | `work` | 40–420 |
| 3 | **Deliverables** | `deliverables` (list, may be empty) | ≤ 6 items |
| 4 | **Useful if your package includes** + CTA "Discuss a {discipline} package" | `fitsPackages` | 30–240 |
| 5 | **What this case does not claim** + attribution and licensed-partner note | `limits` | 30–320 |
| 6 | **More project experience** (three other cases, automatic) | — | — |

`discipline` is one of the five offers: `water-networks`, `wastewater`, `pumping-pipelines`,
`boiler-plant`, `process-upgrades`. Labels live in `src/i18n/partner/*.json` under `case.disciplines`.

The Markdown body is not rendered. Leave it empty.

## Writing rules

- **Facts come from the source record only.** If the source doesn't say it, the case doesn't either.
- **Numbers make it engaging.** Prefer facts with a size or count (pipe diameter, length, flow, capacity,
  number of stations) over adjectives.
- **Design is not performance.** Never turn design intent into measured savings, reliability,
  compliance or commissioning. Say what was designed. Put what isn't proven in `limits`.
- **No UAE work implied.** Russian projects are the engineering team's experience through
  OOO Energodiagnostika, not contracts of the UAE entity. The page adds that line automatically.
- **`fitsPackages` is about the reader.** Name the kind of UAE package this experience helps with,
  in the reader's terms. Don't claim a UAE project.
- **Deliverables only if listed in the source.** If empty, the page says the source doesn't list them.
- **Voice:** calm, British spelling, short sentences, no superlatives. See `skills/writing/SKILL.md`.
- **Same facts in every language.** AR and RU have the same number of facts and deliverables as EN,
  in the same order. Units and numbers stay identical.

## Publishing a new case: step by step

1. **Start the files.**
   `npm run new-case -- <slug> <discipline>`
   This creates `src/content/projects/{en,ar,ru}-<slug>.md` and `content/<slug>-source.md`,
   all as drafts (`order: 99`, `evidenceStatus: pending`).
2. **Fill the source record** `content/<slug>-source.md`: where each fact comes from and who confirmed it.
3. **Write the English case.** Replace every `TO CONFIRM`.
4. **Add the image** under `public/images/projects/` (WebP, 400 px wide is enough) and set `coverUrl`
   and `coverAlt`. Images are captioned "Illustrative image" unless they are real project photos
   with permission.
5. **Translate to AR and RU**, keeping the same facts, deliverables and order. Get a native-speaker read.
6. **Approve the source record.** Set `status: verified` and `public_use: approved` once the owner
   confirms. The record must contain the case key in backticks, e.g. `` `case-<slug>` ``.
7. **Publish.** In all three files set `evidenceStatus: verified` and `order` to the position you want
   (0 is first; drafts stay at 99).
8. **Run `npm run build`.** It fails if a published case is missing a locale, has mismatched facts,
   deliverables, discipline or order between languages, or still has placeholder text.

## What decides whether a case is public

`isPublishedCase` in `src/lib/case-publication.ts`. All must be true:

- `order` < 99 and `evidenceStatus: verified`
- no `TO CONFIRM`, `TBC` or `lorem` anywhere in the case fields
- the `sourceRecord` file in `content/` has `status: verified` and `public_use: approved`
  and names the `translationKey`
- `content/case-attribution.md` is approved

If any check fails, the case has no page, no card and no sitemap entry. `assertConsistentCases`
then checks the published set across languages and stops the build on a mismatch.
