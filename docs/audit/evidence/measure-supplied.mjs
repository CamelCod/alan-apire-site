import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer';

const BASE = 'http://localhost:4322';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const LH_DIR = path.resolve('docs/audit/evidence/lighthouse-supplied');
const SS_DIR = path.resolve('docs/audit/evidence/screenshots-supplied');
fs.mkdirSync(LH_DIR, { recursive: true });
fs.mkdirSync(SS_DIR, { recursive: true });

// 1. Compute exact worst-case WCAG contrast of hero text over #5C6A80 linework + navy overlay
function srgbToLin(c) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}
function relLum([r, g, b]) {
  return 0.2126 * srgbToLin(r) + 0.7152 * srgbToLin(g) + 0.0722 * srgbToLin(b);
}
function contrastRatio(rgb1, rgb2) {
  const l1 = relLum(rgb1);
  const l2 = relLum(rgb2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
function blendOver(fg, bg, alpha) {
  return [
    Math.round(fg[0] * alpha + bg[0] * (1 - alpha)),
    Math.round(fg[1] * alpha + bg[1] * (1 - alpha)),
    Math.round(fg[2] * alpha + bg[2] * (1 - alpha)),
  ];
}

const NAVY = [11, 25, 48];     // #0B1930
const LINE = [92, 106, 128];   // #5C6A80 (brightest line pixel)
const WHITE = [255, 255, 255]; // H1
const SLATE200 = [226, 232, 240]; // Eyebrow & Lead
const SLATE300 = [203, 213, 225]; // Caption

const bgStart = blendOver(NAVY, LINE, 0.92); // inline-start 92% overlay
const bgMid = blendOver(NAVY, LINE, 0.82);   // center 82% overlay
const bgEnd = blendOver(NAVY, LINE, 0.72);   // inline-end 72% overlay
console.log('CONTRAST_WORST_CASE (over brightest #5C6A80 linework):');
console.log(`  H1 (#FFFFFF)   start(92%)=${contrastRatio(WHITE, bgStart).toFixed(2)}:1  mid(82%)=${contrastRatio(WHITE, bgMid).toFixed(2)}:1  end(72%)=${contrastRatio(WHITE, bgEnd).toFixed(2)}:1`);
console.log(`  Lead (#E2E8F0) start(92%)=${contrastRatio(SLATE200, bgStart).toFixed(2)}:1  mid(82%)=${contrastRatio(SLATE200, bgMid).toFixed(2)}:1  end(72%)=${contrastRatio(SLATE200, bgEnd).toFixed(2)}:1`);
console.log(`  Cap (#CBD5E1)  start(92%)=${contrastRatio(SLATE300, bgStart).toFixed(2)}:1  mid(82%)=${contrastRatio(SLATE300, bgMid).toFixed(2)}:1  end(72%)=${contrastRatio(SLATE300, bgEnd).toFixed(2)}:1`);

const LOCALES = ['en', 'ar', 'ru'];
const PAGES = [
  { name: 'about', path: '/about/' },
  { name: 'contact', path: '/contact/' },
  { name: 'projects', path: '/projects/' },
];

// 2. Lighthouse runs (18 total)
const rows = [];
for (const locale of LOCALES) {
  for (const page of PAGES) {
    const url = `${BASE}/${locale}${page.path}`;
    const label = `${locale}-${page.name}`;
    for (const strategy of ['mobile', 'desktop']) {
      const jsonPath = path.join(LH_DIR, `${label}-${strategy}.json`);
      const flags =
        strategy === 'mobile'
          ? '--form-factor=mobile --screenEmulation.mobile=true --screenEmulation.width=390 --screenEmulation.height=844 --throttling-method=simulate'
          : '--preset=desktop';
      const cmd = `npx lighthouse "${url}" --chrome-flags="--headless=new --no-sandbox --disable-gpu" --output=json --output-path="${jsonPath}" ${flags} --quiet --max-wait-for-load=30000 --chrome-path="${CHROME}" --only-categories=performance`;
      try {
        execSync(cmd, { timeout: 90000, stdio: 'pipe' });
        const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
        const perf = Math.round((data.categories?.performance?.score ?? 0) * 100);
        const lcpMs = Math.round(data.audits?.['largest-contentful-paint']?.numericValue ?? 0);
        const cls = (data.audits?.['cumulative-layout-shift']?.numericValue ?? 0).toFixed(3);
        const tbtMs = Math.round(data.audits?.['total-blocking-time']?.numericValue ?? 0);
        rows.push({ locale, page: page.name, strategy, perf, lcpMs, tbtMs, cls });
        console.log(`LH ${label} ${strategy}: Perf=${perf} LCP=${lcpMs}ms TBT=${tbtMs}ms CLS=${cls}`);
      } catch (err) {
        console.error(`LH FAIL ${label} ${strategy}:`, err.message.slice(0, 150));
      }
    }
  }
}
fs.writeFileSync(path.join(LH_DIR, 'summary.json'), JSON.stringify(rows, null, 2));

// 3. Screenshots at 390 and 1440 px
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu'],
});
try {
  for (const locale of LOCALES) {
    for (const page of PAGES) {
      for (const width of [390, 1440]) {
        const p = await browser.newPage();
        await p.setViewport({ width, height: 900, deviceScaleFactor: 1 });
        await p.goto(`${BASE}/${locale}${page.path}`, { waitUntil: 'networkidle0', timeout: 25000 });
        await new Promise((r) => setTimeout(r, 300));
        await p.screenshot({ path: path.join(SS_DIR, `${locale}-${page.name}-${width}.png`), fullPage: true });
        await p.close();
        console.log(`SS ${locale}-${page.name}-${width}.png`);
      }
    }
  }
} finally {
  await browser.close();
}
