import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { sourceApproved } from './approved-content';

/** The five offers. Every case belongs to exactly one. Labels live in src/i18n/partner/*.json → case.disciplines. */
export const DISCIPLINES = [
  'water-networks',
  'wastewater',
  'pumping-pipelines',
  'boiler-plant',
  'process-upgrades',
] as const;
export type Discipline = (typeof DISCIPLINES)[number];

export const CASE_LOCALES = ['en', 'ar', 'ru'] as const;

const PLACEHOLDER = /\bTO CONFIRM\b|\bTBC\b|\blorem\b/i;

/** A source record is approved only by its own frontmatter, and must name the case key. */
function recordApprovesKey(sourceRecord: string, translationKey: string) {
  const name = sourceRecord.replace(/^content\//, '');
  try {
    const text = readFileSync(resolve(process.cwd(), 'content', name), 'utf8');
    const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1] ?? '';
    return /^status:\s*verified\s*$/m.test(frontmatter) &&
      /^public_use:\s*approved\s*$/m.test(frontmatter) &&
      text.includes('`' + translationKey + '`');
  } catch { return false; }
}

type CaseData = {
  order: number; translationKey: string; evidenceStatus: string; sourceRecord: string;
  title: string; summary: string; scope: string; role: string; year: string; location: string;
  brief: string; work: string; fitsPackages: string; limits: string;
  facts: { label: string; value: string }[]; deliverables: string[];
};

/**
 * Fail closed. A case is public only when it is out of draft (order < 99), marked verified,
 * has no placeholder text, and an approved source record in content/ names its translationKey.
 */
export function isPublishedCase(data: CaseData) {
  if (!sourceApproved('case-attribution.md')) return false;
  if (data.order >= 99 || data.evidenceStatus !== 'verified') return false;
  const texts = [data.title, data.summary, data.scope, data.role, data.year, data.location,
    data.brief, data.work, data.fitsPackages, data.limits,
    ...data.facts.flatMap(f => [f.label, f.value]), ...data.deliverables];
  if (texts.some(t => PLACEHOLDER.test(t))) return false;
  return recordApprovesKey(data.sourceRecord, data.translationKey);
}

type Entry = { id: string; data: CaseData & { locale: string; discipline: string } };

/**
 * Consistency gate, run at build time. A published case must exist in EN, AR and RU with the
 * same discipline, order, source record and the same number of facts and deliverables.
 * Throws so `npm run build` fails instead of publishing a lopsided case.
 */
export function assertConsistentCases(entries: Entry[]) {
  const byKey = new Map<string, Entry[]>();
  for (const e of entries) byKey.set(e.data.translationKey, [...(byKey.get(e.data.translationKey) ?? []), e]);
  const errors: string[] = [];
  for (const [key, set] of byKey) {
    const locales = set.map(e => e.data.locale).sort();
    if (locales.join() !== [...CASE_LOCALES].sort().join()) errors.push(`${key}: needs exactly one published file per locale (has ${locales.join(', ')})`);
    const [first] = set;
    for (const e of set) {
      for (const field of ['discipline', 'order', 'sourceRecord'] as const)
        if (e.data[field] !== first.data[field]) errors.push(`${e.id}: ${field} differs from ${first.id}`);
      if (e.data.facts.length !== first.data.facts.length) errors.push(`${e.id}: ${e.data.facts.length} facts, ${first.id} has ${first.data.facts.length}`);
      if (e.data.deliverables.length !== first.data.deliverables.length) errors.push(`${e.id}: deliverable count differs from ${first.id}`);
      if (!e.id.startsWith(`${e.data.locale}-`)) errors.push(`${e.id}: file name must start with "${e.data.locale}-"`);
    }
  }
  if (errors.length) throw new Error('Case study framework check failed:\n- ' + errors.join('\n- '));
}
