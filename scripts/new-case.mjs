#!/usr/bin/env node
// Starts a new case study in EN, AR and RU from the fixed template.
// Usage: npm run new-case -- <slug> <discipline>
// Example: npm run new-case -- booster-station pumping-pipelines
import { existsSync, writeFileSync } from 'node:fs';

const DISCIPLINES = ['water-networks', 'wastewater', 'pumping-pipelines', 'boiler-plant', 'process-upgrades'];
const [slug, discipline] = process.argv.slice(2);
if (!slug || !/^[a-z0-9-]+$/.test(slug) || !DISCIPLINES.includes(discipline)) {
  console.error(`Usage: npm run new-case -- <slug> <discipline>\n  slug: lowercase letters, digits, hyphens\n  discipline: ${DISCIPLINES.join(' | ')}`);
  process.exit(1);
}
const key = `case-${slug}`;
const source = `content/${slug}-source.md`;
const files = ['en', 'ar', 'ru'].map(l => `src/content/projects/${l}-${slug}.md`);
for (const f of [...files, source]) if (existsSync(f)) { console.error(`${f} already exists. Pick another slug.`); process.exit(1); }

const T = 'TO CONFIRM';
const caseFile = locale => `---
# Draft. Stays off the site until order < 99, evidenceStatus: verified, no "${T}" text,
# and ${source} is approved and names \`${key}\`. Guide: docs/case-studies.md
locale: ${locale}
translationKey: ${key}
discipline: ${discipline}
order: 99
evidenceStatus: pending
sourceRecord: ${source}

# Header. Title up to 70 characters, summary up to 160.
title: "${T}: system and type of work"
summary: "${T}: one sentence. What was designed, for what kind of customer."

# At a glance. Use the source wording. 2 to 4 facts, each value up to 80 characters.
location: "${T}"
year: "${T}"
role: "${T}: e.g. Engineering team — design"
scope: "${T}: one line of technical scope from the source record."
facts:
  - label: "${T}"
    value: "${T}: e.g. 400 mm HDPE"
  - label: "${T}"
    value: "${T}"

# Story. Short, plain sentences. No savings, performance or outcome claims the source doesn't prove.
brief: "${T}: the customer's problem in one or two sentences (40–320 characters)."
work: "${T}: what the engineering team did, in one to three sentences (40–420 characters)."
deliverables: []   # up to 6 items, only if the source lists them, e.g. ["Hydraulic calculations", "BOQ"]
fitsPackages: "${T}: the kind of UAE package this experience helps with (30–240 characters)."
limits: "${T}: what this case does not claim (30–320 characters)."

# Image. Illustrative unless the source record says it is a project photo.
coverUrl: /images/projects/to-confirm.webp
coverAlt: "${T}: describe what the image shows"
---
`;
files.forEach((f, i) => writeFileSync(f, caseFile(['en', 'ar', 'ru'][i])));
writeFileSync(source, `---
status: pending
public_use: pending
---
# Source record — ${slug}

Change both values above to \`verified\` and \`approved\` only after the owner has confirmed
every fact used in the case. This record must name the case key: \`${key}\`

| Field | Source (document, page or line) | Confirmed by | Date |
|---|---|---|---|
| Location and period | | | |
| Team role | | | |
| Each fact | | | |
| Deliverables | | | |
| Image rights and caption | | | |

## Claims left out
List anything in the source that the case must not say (savings, performance, approvals).
`);
console.log(`Created:\n  ${files.join('\n  ')}\n  ${source}\nNext: fill the EN file, then AR and RU with the same facts and deliverables. See docs/case-studies.md.`);
