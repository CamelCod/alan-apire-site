import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const VISUAL_SOURCES = resolve(ROOT, 'scripts/visual-sources');
const BRAND_DIR = resolve(ROOT, 'public/brand');

mkdirSync(VISUAL_SOURCES, { recursive: true });
mkdirSync(BRAND_DIR, { recursive: true });

const ARTIFACT_DIR = '/Users/root1/.gemini/antigravity/brain/fd591202-5741-4e1b-91c7-f5e28d5e0b43';

const SOURCES = {
  home: resolve(ARTIFACT_DIR, 'hero_4k_home_master_1795920078801.jpg'),
  services: resolve(ARTIFACT_DIR, 'hero_4k_services_master_1795920080167.jpg'),
  projects: resolve(ARTIFACT_DIR, 'hero_4k_projects_master_1795920081849.jpg'),
};

const WIDTHS = [640, 1024, 1920, 3840];

for (const [theme, srcPath] of Object.entries(SOURCES)) {
  const masterPath = resolve(VISUAL_SOURCES, `hero-4k-${theme}-master.png`);
  await sharp(srcPath)
    .resize(3840, 2160, { fit: 'cover', position: 'centre', kernel: sharp.kernel.lanczos3 })
    .png({ compressionLevel: 9 })
    .toFile(masterPath);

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
  console.log(`Exported 4K master & responsive AVIF/WebP for: ${theme}`);
}
