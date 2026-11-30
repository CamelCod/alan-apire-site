import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { LOCALES } from './i18n/config';
import { DISCIPLINES } from './lib/case-publication';

/**
 * Case study framework. Every case uses the same fields, in the same order, in every locale.
 * The page is built from these fields only; the Markdown body is not rendered.
 * See docs/case-studies.md before adding or editing a case.
 */
const text = (min: number, max: number) => z.string().trim().min(min).max(max);

export const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      // Identity and publishing
      locale: z.enum(LOCALES),
      translationKey: z.string().regex(/^[a-z0-9-]+$/),
      discipline: z.enum(DISCIPLINES),
      order: z.number().int().min(0).max(99).default(99),
      evidenceStatus: z.enum(['pending', 'verified']).default('pending'),
      sourceRecord: z.string().regex(/^content\/[a-z0-9-]+\.md$/),

      // Header
      title: text(10, 70),
      summary: text(30, 160),

      // At a glance
      location: text(2, 40),
      year: text(4, 20),
      role: text(5, 60),
      scope: text(10, 160),
      facts: z.array(z.object({ label: text(2, 30), value: text(1, 80) })).min(2).max(4),

      // Story, always in this order
      brief: text(40, 320),
      work: text(40, 420),
      deliverables: z.array(text(3, 90)).max(6).default([]),
      fitsPackages: text(30, 240),
      limits: text(30, 320),

      // Image (illustrative unless the source record says otherwise)
      cover: image().optional(),
      coverUrl: z.string().regex(/^\/images\/projects\/[a-z0-9-]+\.(webp|avif|jpg)$/).optional(),
      coverAlt: text(10, 140),

      datePublished: z.string().optional(),
      dateModified: z.string().optional(),
    }).refine(d => d.cover || d.coverUrl, { message: 'A case needs cover or coverUrl', path: ['coverUrl'] }),
});

export const collections = { projects };
