import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
type RecordName='portfolio.md'|'case-attribution.md'|'team-approved.md'|'authorisation.md';

/** A placeholder or file's mere existence is not approval. */
export function sourceApproved(name:RecordName) {
  try {
    const text=readFileSync(resolve(process.cwd(),'content',name),'utf8');
    const frontmatter=text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1] ?? '';
    return /^status:\s*verified\s*$/m.test(frontmatter) && /^public_use:\s*approved\s*$/m.test(frontmatter);
  } catch { return false; }
}
function approvedJson(name:RecordName) {
  if(!sourceApproved(name)) return null;
  try {
    const text=readFileSync(resolve(process.cwd(),'content',name),'utf8');
    return JSON.parse(text.match(/```json\s*\n([\s\S]*?)\n```/)?.[1] ?? 'null');
  } catch { return null; }
}
export function approvedPortfolio() {
  return approvedJson('portfolio.md');
}
export type ApprovedTeamMember = {
  name: string;
  roles: Record<'en' | 'ar' | 'ru', string>;
  bios: Record<'en' | 'ar' | 'ru', string>;
  photo?: string;
  photoFallback?: string;
  width?: number;
  height?: number;
};

export function approvedTeam(): ApprovedTeamMember[] {
  const data = approvedJson('team-approved.md');
  if (!Array.isArray(data)) return [];
  const locales = ['en', 'ar', 'ru'] as const;
  return data
    .filter(
      (item) =>
        typeof item?.name === 'string' &&
        item.name.trim() &&
        locales.every((locale) => typeof item?.roles?.[locale] === 'string' && item.roles[locale].trim()) &&
        locales.every((locale) => typeof item?.bios?.[locale] === 'string' && item.bios[locale].trim()),
    )
    .map((item) => {
      const hasPhoto = typeof item?.photo === 'string' && item.photo.trim().startsWith('/');
      const hasFallback = typeof item?.photoFallback === 'string' && item.photoFallback.trim().startsWith('/');
      return {
        name: item.name.trim(),
        roles: item.roles,
        bios: item.bios,
        ...(hasPhoto ? { photo: item.photo.trim() } : {}),
        ...(hasFallback ? { photoFallback: item.photoFallback.trim() } : {}),
        ...(typeof item?.width === 'number' && item.width > 0 ? { width: item.width } : {}),
        ...(typeof item?.height === 'number' && item.height > 0 ? { height: item.height } : {}),
      };
    });
}
