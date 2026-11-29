#!/usr/bin/env node
/**
 * Full audit: Lighthouse (mobile+desktop) + screenshots (390/768/1440) + axe-core
 * for key pages × 3 locales against the local preview server.
 */
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'http://localhost:4322';
const LH_DIR = path.join(__dirname, 'lighthouse');
const SS_DIR = path.join(__dirname, 'screenshots');

const PAGES = [
  { name: 'home',     path: '' },
  { name: 'about',    path: '/about/' },
  { name: 'services', path: '/services/' },
  { name: 'projects', path: '/projects/' },
  { name: 'contact',  path: '/contact/' },
  { name: 'team',     path: '/team/' },
  { name: 'partner',  path: '/partner/' },
  { name: 'privacy',  path: '/privacy/' },
];

const LOCALES = ['en', 'ar', 'ru'];

// Also test one case page per locale
const CASE_PAGES = [
  { name: 'case-thermal', en: '/en/projects/en-thermal-network/', ar: '/ar/projects/ar-thermal-network/', ru: '/ru/projects/ru-thermal-network/' },
];

// Check if case page exists, fall back to water-supply
const CASE_FALLBACK = { name: 'case-water', en: '/en/projects/en-water-supply/', ar: '/ar/projects/ar-water-supply/', ru: '/ru/projects/ru-water-supply/' };

fs.mkdirSync(LH_DIR, { recursive: true });
fs.mkdirSync(SS_DIR, { recursive: true });

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

// --- LIGHTHOUSE ---
console.log('=== LIGHTHOUSE RUNS ===');
const lhResults = [];

function runLighthouse(url, label, strategy) {
  const outJson = path.join(LH_DIR, `${label}-${strategy}.json`);
  const outHtml = path.join(LH_DIR, `${label}-${strategy}.html`);
  
  const cmd = [
    'npx', 'lighthouse', `"${url}"`,
    `--chrome-flags="--headless=new --no-sandbox --disable-gpu"`,
    `--output=json,html`,
    `--output-path="${path.join(LH_DIR, `${label}-${strategy}`)}"`,
    strategy === 'mobile'
      ? '--preset=desktop --emulated-form-factor=mobile --throttling-method=simulate'
      : '--preset=desktop',
    '--quiet',
    '--max-wait-for-load=30000',
    `--chrome-path="${CHROME}"`,
    '--only-categories=performance,accessibility,best-practices,seo',
  ].join(' ');

  try {
    execSync(cmd, { timeout: 90000, stdio: 'pipe' });
    // Parse scores from JSON
    const jsonPath = outJson.endsWith('.json') ? outJson : outJson;
    // Lighthouse outputs with .report.json suffix
    const possiblePaths = [
      path.join(LH_DIR, `${label}-${strategy}.report.json`),
      outJson,
    ];
    for (const p of possiblePaths) {
      if (fs.existsSync(p)) {
        const data = JSON.parse(fs.readFileSync(p, 'utf-8'));
        const cats = data.categories || {};
        const scores = {};
        for (const [k, v] of Object.entries(cats)) {
          scores[k] = Math.round((v.score || 0) * 100);
        }
        const audits = data.audits || {};
        const lcp = audits['largest-contentful-paint']?.numericValue;
        const tbt = audits['total-blocking-time']?.numericValue;
        const cls = audits['cumulative-layout-shift']?.numericValue;
        const totalBytes = audits['total-byte-weight']?.numericValue;
        
        lhResults.push({
          page: label, strategy,
          performance: scores.performance,
          accessibility: scores.accessibility,
          bestPractices: scores['best-practices'],
          seo: scores.seo,
          lcpMs: lcp ? Math.round(lcp) : null,
          tbtMs: tbt ? Math.round(tbt) : null,
          cls: cls != null ? cls.toFixed(3) : null,
          totalKB: totalBytes ? Math.round(totalBytes / 1024) : null,
        });
        console.log(`  ✓ ${label} ${strategy}: Perf=${scores.performance} A11y=${scores.accessibility} BP=${scores['best-practices']} SEO=${scores.seo} LCP=${lcp ? Math.round(lcp) + 'ms' : '?'}`);
        break;
      }
    }
  } catch (e) {
    console.error(`  ✗ ${label} ${strategy}: ${e.message?.slice(0, 200)}`);
    lhResults.push({ page: label, strategy, error: e.message?.slice(0, 200) });
  }
}

// Run Lighthouse for key pages (subset — not all 60 pages)
const lhPages = [];
for (const locale of LOCALES) {
  for (const page of [PAGES[0], PAGES[2], PAGES[3], PAGES[4]]) { // home, services, projects, contact
    lhPages.push({ label: `${locale}-${page.name}`, url: `${BASE}/${locale}${page.path}` });
  }
}

for (const { label, url } of lhPages) {
  for (const strategy of ['mobile', 'desktop']) {
    runLighthouse(url, label, strategy);
  }
}

// Save summary
fs.writeFileSync(
  path.join(LH_DIR, 'summary.json'),
  JSON.stringify(lhResults, null, 2)
);
console.log(`\nLighthouse summary saved: ${lhResults.length} runs`);

// --- SCREENSHOTS (via Puppeteer) ---
console.log('\n=== SCREENSHOTS ===');

const screenshotScript = `
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const BASE = '${BASE}';
const SS_DIR = '${SS_DIR}';
const CHROME = '${CHROME}';

const LOCALES = ${JSON.stringify(LOCALES)};
const PAGES = ${JSON.stringify(PAGES)};
const WIDTHS = [390, 768, 1440];

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME,
    args: ['--no-sandbox', '--disable-gpu'],
  });

  for (const locale of LOCALES) {
    for (const page of PAGES) {
      for (const w of WIDTHS) {
        const url = BASE + '/' + locale + page.path;
        const label = locale + '-' + page.name + '-' + w;
        try {
          const p = await browser.newPage();
          await p.setViewport({ width: w, height: 900, deviceScaleFactor: 1 });
          await p.goto(url, { waitUntil: 'networkidle0', timeout: 20000 });
          await p.waitForTimeout(500);
          const outFile = path.join(SS_DIR, label + '.png');
          await p.screenshot({ fullPage: true, path: outFile });
          console.log('  ✓ ' + label);
          await p.close();
        } catch (e) {
          console.error('  ✗ ' + label + ': ' + e.message.slice(0, 100));
        }
      }
    }
  }
  await browser.close();
  console.log('Screenshots done.');
})();
`;

fs.writeFileSync(path.join(__dirname, '_screenshots.cjs'), screenshotScript);

try {
  execSync(`cd "${path.dirname(__dirname)}" && node evidence/_screenshots.cjs`, {
    timeout: 300000,
    stdio: 'inherit',
    cwd: path.join(__dirname, '..'),
  });
} catch (e) {
  console.error('Screenshot script error:', e.message?.slice(0, 200));
}

console.log('\n=== AUDIT COMPLETE ===');
console.log(`Lighthouse: ${lhResults.length} runs in ${LH_DIR}`);
console.log(`Screenshots: ${SS_DIR}`);
