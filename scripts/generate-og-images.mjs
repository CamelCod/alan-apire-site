/**
 * Generate localized 1200x630 Open Graph PNG cards (EN, AR-RTL, RU) using
 * self-hosted fonts and the cleaned pump-hall blueprint asset.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer';

const ROOT = process.cwd();
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const MIME = {
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.css': 'text/css',
};

const CARDS = [
  {
    locale: 'en',
    dir: 'ltr',
    eyebrow: 'ALANPIRE · DUBAI, UAE',
    title: 'Industrial engineering support. One Dubai contact.',
    subtitle: 'Thermal, water and environmental engineering coordination for UAE projects.',
    footer: 'alanpire.ae',
  },
  {
    locale: 'ar',
    dir: 'rtl',
    eyebrow: 'ألانباير · دبي، الإمارات',
    title: 'دعم المشاريع الهندسية الصناعية من دبي',
    subtitle: 'تنسيق المتطلبات والنطاق الفني وتسليم المستندات لمشاريع الإمارات.',
    footer: 'alanpire.ae',
  },
  {
    locale: 'ru',
    dir: 'ltr',
    eyebrow: 'ALANPIRE · ДУБАЙ, ОАЭ',
    title: 'Инженерная поддержка проектов. Один контакт в Дубае.',
    subtitle: 'Координация тепловых, водных и экологических проектов в ОАЭ.',
    footer: 'alanpire.ae',
  },
];

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  if (urlPath.startsWith('/card/')) {
    const loc = urlPath.replace('/card/', '');
    const card = CARDS.find((c) => c.locale === loc);
    if (card) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', Connection: 'close' });
      res.end(renderHtml(card));
      return;
    }
  }
  let filePath = null;
  if (urlPath.startsWith('/fonts/')) {
    filePath = path.join(ROOT, 'public', urlPath);
  } else if (urlPath === '/fonts.css') {
    filePath = path.join(ROOT, 'src/styles/fonts.css');
  } else if (urlPath === '/logo-mark.svg') {
    filePath = path.join(ROOT, 'public/brand/logo-mark.svg');
  } else if (urlPath === '/blueprint.png') {
    filePath = path.join(ROOT, 'scripts/visual-sources/assets/blueprint-pump-hall.png');
  }

  if (filePath && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', Connection: 'close' });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404, { Connection: 'close' });
    res.end();
  }
});

function renderHtml(card) {
  const isRtl = card.dir === 'rtl';
  const titleFont = isRtl
    ? "'IBM Plex Sans Arabic', 'IBM Plex Sans', 'Noto Sans Arabic', 'Noto Sans', sans-serif"
    : "'IBM Plex Sans', 'Noto Sans', sans-serif";
  const bodyFont = isRtl
    ? "'IBM Plex Sans Arabic', 'IBM Plex Sans', 'Noto Sans Arabic', 'Noto Sans', sans-serif"
    : "'IBM Plex Sans', 'Noto Sans', sans-serif";
  return `<!doctype html>
<html lang="${card.locale}" dir="${card.dir}">
<head>
<meta charset="utf-8" />
<link rel="stylesheet" href="/fonts.css" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background: #0b1930;
    color: #ffffff;
    font-family: ${bodyFont};
  }
  .canvas {
    position: relative;
    width: 1200px;
    height: 630px;
    padding: 56px;
    display: grid;
    grid-template-columns: 1fr 370px;
    gap: 48px;
    align-items: center;
    background:
      radial-gradient(circle at 80% 25%, rgba(11, 78, 162, 0.28), transparent 55%),
      linear-gradient(135deg, #0b1930 0%, #081325 100%);
  }
  .frame {
    position: absolute;
    inset: 20px;
    border: 1px solid rgba(176, 141, 87, 0.35);
    pointer-events: none;
  }
  .copy {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 100%;
    padding: 8px 0;
  }
  .brand-row {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .logo {
    width: 44px;
    height: 44px;
    display: block;
    flex: none;
  }
  .eyebrow {
    font-size: 17px;
    font-weight: 600;
    color: #efbf6c;
    letter-spacing: ${isRtl ? '0' : '0.1em'};
    border-inline-start: 2px solid #b08d57;
    padding-inline-start: 14px;
  }
  h1 {
    font-family: ${titleFont};
    font-size: ${isRtl ? '50px' : '48px'};
    font-weight: ${isRtl ? '700' : '600'};
    line-height: ${isRtl ? '1.3' : '1.16'};
    color: #ffffff;
    margin-top: 24px;
    text-wrap: balance;
  }
  .subtitle {
    font-size: 23px;
    line-height: ${isRtl ? '1.55' : '1.45'};
    color: #cbd5e1;
    margin-top: 22px;
    max-width: 640px;
  }
  .footer {
    display: flex;
    align-items: center;
    gap: 14px;
    font-family: 'IBM Plex Mono', ${bodyFont};
    font-size: 18px;
    color: #e2e8f0;
    padding-top: 18px;
    border-top: 1px solid rgba(226, 232, 240, 0.18);
  }
  .dot {
    width: 8px;
    height: 8px;
    background: #b08d57;
    display: inline-block;
  }
  .visual {
    height: 518px;
    width: 370px;
    border: 1px solid rgba(176, 141, 87, 0.55);
    background: #071529;
    overflow: hidden;
    position: relative;
  }
  .visual img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 72%;
    display: block;
    ${isRtl ? 'transform: scaleX(-1);' : ''}
  }
</style>
</head>
<body>
  <div class="canvas">
    <div class="frame"></div>
    <div class="copy">
      <div>
        <div class="brand-row">
          <img class="logo" src="/logo-mark.svg" alt="" />
          <div class="eyebrow">${card.eyebrow}</div>
        </div>
        <h1>${card.title}</h1>
        <p class="subtitle">${card.subtitle}</p>
      </div>
      <div class="footer">
        <span class="dot"></span>
        <span dir="ltr">${card.footer}</span>
      </div>
    </div>
    <div class="visual">
      <img src="/blueprint.png" alt="" />
    </div>
  </div>
</body>
</html>`;
}

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();

const browser = await puppeteer.launch({
  executablePath: CHROME_PATH,
  headless: true,
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  for (const card of CARDS) {
    await page.goto(`http://127.0.0.1:${port}/card/${card.locale}`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const outPath = path.join(ROOT, 'public/brand', `og-${card.locale}.png`);
    await page.screenshot({ path: outPath, type: 'png' });
    console.log('Generated OG card:', outPath);
  }
} finally {
  await browser.close();
  server.close();
}
