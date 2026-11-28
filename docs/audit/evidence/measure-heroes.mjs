import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer';

const BASE = 'http://localhost:4322';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const LH_DIR = path.resolve('docs/audit/evidence/lighthouse');
const SS_DIR = path.resolve('docs/audit/evidence/screenshots');
fs.mkdirSync(LH_DIR, { recursive: true });
fs.mkdirSync(SS_DIR, { recursive: true });

const LOCALES = ['en', 'ar', 'ru'];
const LH_PAGES = [
  { name: 'home', path: '/' },
  { name: 'services', path: '/services/' },
  { name: 'projects', path: '/projects/' },
  { name: 'contact', path: '/contact/' },
];

const lhRows = [];
for (const locale of LOCALES) {
  for (const page of LH_PAGES) {
    const url = `${BASE}/${locale}${page.path}`;
    const label = `${locale}-${page.name}`;
    for (const strategy of ['mobile', 'desktop']) {
      const outBase = path.join(LH_DIR, `${label}-${strategy}`);
      const existingPath = fs.existsSync(outBase)
        ? outBase
        : fs.existsSync(`${outBase}.json`)
          ? `${outBase}.json`
          : null;
      const jsonPath = existingPath ?? `${outBase}.json`;
      const flags =
        strategy === 'mobile'
          ? '--form-factor=mobile --screenEmulation.mobile=true --screenEmulation.width=390 --screenEmulation.height=844 --throttling-method=simulate'
          : '--preset=desktop';
      const cmd = `npx lighthouse "${url}" --chrome-flags="--headless=new --no-sandbox --disable-gpu" --output=json --output-path="${jsonPath}" ${flags} --quiet --max-wait-for-load=30000 --chrome-path="${CHROME}" --only-categories=performance`;
      try {
        if (!existingPath) {
          execSync(cmd, { timeout: 90000, stdio: 'pipe' });
        }
        const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
        const perf = Math.round((data.categories?.performance?.score ?? 0) * 100);
        const lcpMs = Math.round(data.audits?.['largest-contentful-paint']?.numericValue ?? 0);
        const cls = (data.audits?.['cumulative-layout-shift']?.numericValue ?? 0).toFixed(3);
        const tbtMs = Math.round(data.audits?.['total-blocking-time']?.numericValue ?? 0);
        lhRows.push({ locale, page: page.name, strategy, perf, lcpMs, tbtMs, cls });
        console.log(`LH ${label} ${strategy}: Perf=${perf} LCP=${lcpMs}ms TBT=${tbtMs}ms CLS=${cls}`);
      } catch (err) {
        console.error(`LH FAIL ${label} ${strategy}:`, err.message.slice(0, 150));
        lhRows.push({ locale, page: page.name, strategy, perf: 'ERR', lcpMs: 'ERR', tbtMs: 'ERR', cls: 'ERR' });
      }
    }
  }
}

fs.writeFileSync(path.join(LH_DIR, 'hero-lcp-summary.json'), JSON.stringify(lhRows, null, 2));

const SS_PAGES = [
  { name: 'about', path: '/about/' },
  { name: 'contact', path: '/contact/' },
  { name: 'projects', path: '/projects/' },
  { name: 'services', path: '/services/' },
];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu'],
});
try {
  for (const locale of LOCALES) {
    for (const page of SS_PAGES) {
      for (const width of [390, 1440]) {
        const p = await browser.newPage();
        await p.setViewport({ width, height: 900, deviceScaleFactor: 1 });
        await p.goto(`${BASE}/${locale}${page.path}`, { waitUntil: 'networkidle0', timeout: 25000 });
        await new Promise((r) => setTimeout(r, 300));
        const out = path.join(SS_DIR, `${locale}-${page.name}-${width}.png`);
        await p.screenshot({ path: out, fullPage: true });
        await p.close();
        console.log(`SS ${locale}-${page.name}-${width}.png`);
      }
    }
  }
} finally {
  await browser.close();
}
