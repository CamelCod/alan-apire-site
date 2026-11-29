import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const VISUAL_SOURCES = resolve(ROOT, 'scripts/visual-sources');
const BRAND_DIR = resolve(ROOT, 'public/brand');

mkdirSync(BRAND_DIR, { recursive: true });

const THEMES = ['home', 'services', 'projects', 'about', 'contact'];
const WIDTHS = [640, 1024, 1920, 3840];

for (const theme of THEMES) {
  const masterPath = resolve(VISUAL_SOURCES, `hero-4k-${theme}-master.png`);

  for (const w of WIDTHS) {
    const h = Math.round((w * 9) / 16);
    const pipeline = sharp(masterPath).resize(w, h, {
      fit: 'cover',
      position: 'centre',
      kernel: sharp.kernel.lanczos3,
    });

    await pipeline
      .clone()
      .webp({ quality: w >= 1920 ? 82 : 84, effort: 5 })
      .toFile(resolve(BRAND_DIR, `hero-4k-${theme}-${w}.webp`));

    await pipeline
      .clone()
      .avif({ quality: w >= 1920 ? 58 : 62, effort: 5 })
      .toFile(resolve(BRAND_DIR, `hero-4k-${theme}-${w}.avif`));
  }
  console.log(`Exported responsive 4K AVIF/WebP set from master for: ${theme}`);
}
