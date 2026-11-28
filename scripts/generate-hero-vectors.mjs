/**
 * Generate pure-vector, locale-neutral editorial SVG illustrations (desktop 16:7, mobile 4:5,
 * plus 16:9 Services Environmental card placeholder) and rasterize clean preview PNGs via Chrome.
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer';

const VEC_DIR = path.resolve('scripts/visual-sources/vectors');
const PREV_DIR = path.resolve('scripts/visual-sources/vectors/previews');
fs.mkdirSync(VEC_DIR, { recursive: true });
fs.mkdirSync(PREV_DIR, { recursive: true });

const NAVY = '#0B1930';
const GOLD = '#B08D57';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

function subtleGrid(w, h, step = 40) {
  const lines = [];
  for (let x = step; x < w; x += step) {
    lines.push(`<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="#ffffff" stroke-opacity="0.045" stroke-width="1"/>`);
  }
  for (let y = step; y < h; y += step) {
    lines.push(`<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="#ffffff" stroke-opacity="0.045" stroke-width="1"/>`);
  }
  return lines.join('\n  ');
}

function wrapSvg(w, h, inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none">
  <rect width="${w}" height="${h}" fill="${NAVY}"/>
  ${subtleGrid(w, h, 40)}
  ${inner}
</svg>\n`;
}

/**
 * 1. ABOUT — "coordination": layered plan sheets, section cut through plant room,
 * dimension lines, and ONE continuous brass revision-cloud contour.
 * Horizontal flow; focal sheet anchored at inline-start of the illustration zone.
 */
function buildAboutSvg(rtl = false, mobile = false) {
  const W = mobile ? 640 : 1600;
  const H = mobile ? 800 : 700;
  // Illustration zone keeps text-safe zone clear:
  // Desktop LTR: x in [660..1540], y in [75..625]
  // Desktop RTL: x in [60..940], y in [75..625]
  // Mobile (4:5): placed in lower focal band y in [370..750]
  const ox = mobile ? 50 : rtl ? 70 : 660;
  const oy = mobile ? 380 : 88;
  const sx = mobile ? 0.62 : 1;
  const sy = mobile ? 0.62 : 1;

  // Notice: we mirror horizontal sheet cascade direction natively without reversing glyphs/hatching angles!
  const sheetBase = rtl ? 240 : 0;
  const layerDx = rtl ? -48 : 48;

  const content = `
  <g transform="translate(${ox}, ${oy}) scale(${sx}, ${sy})">
    <!-- Background stacked drawing sheets (horizontal cascade) -->
    <rect x="${sheetBase + layerDx * 2}" y="20" width="600" height="400" stroke="#ffffff" stroke-opacity="0.16" stroke-width="1.25"/>
    <rect x="${sheetBase + layerDx}" y="52" width="600" height="400" fill="${NAVY}" fill-opacity="0.85" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.5"/>

    <!-- Main focal plan/section sheet -->
    <rect x="${sheetBase}" y="86" width="620" height="410" fill="${NAVY}" fill-opacity="0.92" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2"/>
    <rect x="${sheetBase + 16}" y="102" width="588" height="378" stroke="#ffffff" stroke-opacity="0.18" stroke-width="1"/>
    <!-- Empty coordination table lines in bottom corner of sheet -->
    <rect x="${sheetBase + 414}" y="394" width="190" height="86" stroke="#ffffff" stroke-opacity="0.24" stroke-width="1.2"/>
    <line x1="${sheetBase + 414}" y1="422" x2="${sheetBase + 604}" y2="422" stroke="#ffffff" stroke-opacity="0.2"/>
    <line x1="${sheetBase + 414}" y1="450" x2="${sheetBase + 604}" y2="450" stroke="#ffffff" stroke-opacity="0.2"/>
    <line x1="${sheetBase + 494}" y1="422" x2="${sheetBase + 494}" y2="480" stroke="#ffffff" stroke-opacity="0.18"/>

    <!-- Section cut through generic industrial plant bay -->
    <!-- Structural bay roof truss + columns -->
    <rect x="${sheetBase + 56}" y="182" width="330" height="218" stroke="#ffffff" stroke-opacity="0.3" stroke-width="1.75"/>
    <polyline points="${sheetBase + 56},182 ${sheetBase + 221},142 ${sheetBase + 386},182" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.75"/>
    <line x1="${sheetBase + 138}" y1="162" x2="${sheetBase + 138}" y2="182" stroke="#ffffff" stroke-opacity="0.2"/>
    <line x1="${sheetBase + 221}" y1="142" x2="${sheetBase + 221}" y2="182" stroke="#ffffff" stroke-opacity="0.2"/>
    <line x1="${sheetBase + 304}" y1="162" x2="${sheetBase + 304}" y2="182" stroke="#ffffff" stroke-opacity="0.2"/>
    <!-- Slab foundation & plinths -->
    <line x1="${sheetBase + 38}" y1="400" x2="${sheetBase + 404}" y2="400" stroke="#ffffff" stroke-opacity="0.34" stroke-width="2.2"/>
    <rect x="${sheetBase + 86}" y="372" width="96" height="28" stroke="#ffffff" stroke-opacity="0.25" stroke-width="1.4"/>
    <rect x="${sheetBase + 242}" y="372" width="112" height="28" stroke="#ffffff" stroke-opacity="0.25" stroke-width="1.4"/>
    <!-- Equipment silhouettes in section: pressure tank & heat exchanger header -->
    <rect x="${sheetBase + 98}" y="302" width="72" height="70" rx="10" stroke="#ffffff" stroke-opacity="0.3" stroke-width="1.6"/>
    <line x1="${sheetBase + 134}" y1="302" x2="${sheetBase + 134}" y2="234" stroke="#ffffff" stroke-opacity="0.3" stroke-width="1.8"/>
    <polyline points="${sheetBase + 134},234 ${sheetBase + 298},234 ${sheetBase + 298},302" stroke="#ffffff" stroke-opacity="0.32" stroke-width="2"/>
    <rect x="${sheetBase + 258}" y="302" width="80" height="70" stroke="#ffffff" stroke-opacity="0.3" stroke-width="1.6"/>
    <circle cx="${sheetBase + 298}" cy="337" r="18" stroke="#ffffff" stroke-opacity="0.26" stroke-width="1.4"/>

    <!-- Section cut plane line & arrow heads -->
    <line x1="${sheetBase + 221}" y1="118" x2="${sheetBase + 221}" y2="436" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.4" stroke-dasharray="14 6 3 6"/>

    <!-- Dimension lines (outer width + bay height) -->
    <line x1="${sheetBase + 56}" y1="436" x2="${sheetBase + 386}" y2="436" stroke="#ffffff" stroke-opacity="0.24" stroke-width="1.2"/>
    <line x1="${sheetBase + 56}" y1="426" x2="${sheetBase + 56}" y2="446" stroke="#ffffff" stroke-opacity="0.24" stroke-width="1.2"/>
    <line x1="${sheetBase + 386}" y1="426" x2="${sheetBase + 386}" y2="446" stroke="#ffffff" stroke-opacity="0.24" stroke-width="1.2"/>
    <line x1="${sheetBase + 412}" y1="182" x2="${sheetBase + 412}" y2="400" stroke="#ffffff" stroke-opacity="0.24" stroke-width="1.2"/>
    <line x1="${sheetBase + 402}" y1="182" x2="${sheetBase + 422}" y2="182" stroke="#ffffff" stroke-opacity="0.24" stroke-width="1.2"/>
    <line x1="${sheetBase + 402}" y1="400" x2="${sheetBase + 422}" y2="400" stroke="#ffffff" stroke-opacity="0.24" stroke-width="1.2"/>

    <!-- ONE gold accent element: clean engineering revision-cloud contour around pipe header detail -->
    <path d="M ${sheetBase + 114} 214
      C ${sheetBase + 110} 194, ${sheetBase + 138} 188, ${sheetBase + 150} 202
      C ${sheetBase + 164} 184, ${sheetBase + 196} 186, ${sheetBase + 206} 202
      C ${sheetBase + 222} 184, ${sheetBase + 258} 186, ${sheetBase + 266} 204
      C ${sheetBase + 284} 192, ${sheetBase + 322} 200, ${sheetBase + 322} 222
      C ${sheetBase + 338} 234, ${sheetBase + 334} 262, ${sheetBase + 314} 268
      C ${sheetBase + 306} 288, ${sheetBase + 270} 288, ${sheetBase + 256} 274
      C ${sheetBase + 240} 290, ${sheetBase + 204} 290, ${sheetBase + 192} 274
      C ${sheetBase + 174} 290, ${sheetBase + 138} 286, ${sheetBase + 130} 270
      C ${sheetBase + 106} 268, ${sheetBase + 98} 234, ${sheetBase + 114} 214 Z"
      stroke="${GOLD}" stroke-width="2.2" stroke-opacity="0.95"/>
  </g>`;

  return wrapSvg(W, H, content);
}

/**
 * 2. CONTACT — "handoff": isometric single-line pipe route being surveyed,
 * survey target point + blank scale bar, drawing sheet with empty title block.
 * Diagonal, calm, open composition.
 */
function buildContactSvg(rtl = false, mobile = false) {
  const W = mobile ? 640 : 1600;
  const H = mobile ? 800 : 700;
  const ox = mobile ? 40 : rtl ? 60 : 640;
  const oy = mobile ? 360 : 50;
  const sc = mobile ? 0.65 : 1;

  // Keep isometric pipe route rising calmly across the open visual quadrant
  // In LTR, visual zone is right side (0..880 local); in RTL, visual zone is left side (0..880 local)
  const flipOffset = rtl ? 880 : 0;
  const flipScale = rtl ? -1 : 1;

  const content = `
  <g transform="translate(${ox}, ${oy}) scale(${sc}, ${sc})">
    <!-- Calm isometric sheet & empty title block on bottom outer corner -->
    <g transform="translate(${rtl ? 30 : 280}, 280)">
      <rect x="0" y="0" width="540" height="310" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.5"/>
      <!-- Scale bar (pure tick marks, zero numbers) -->
      <line x1="28" y1="274" x2="188" y2="274" stroke="#ffffff" stroke-opacity="0.3" stroke-width="1.5"/>
      <line x1="28" y1="266" x2="28" y2="282" stroke="#ffffff" stroke-opacity="0.3" stroke-width="1.5"/>
      <line x1="68" y1="268" x2="68" y2="274" stroke="#ffffff" stroke-opacity="0.25" stroke-width="1.2"/>
      <line x1="108" y1="266" x2="108" y2="282" stroke="#ffffff" stroke-opacity="0.3" stroke-width="1.5"/>
      <line x1="148" y1="268" x2="148" y2="274" stroke="#ffffff" stroke-opacity="0.25" stroke-width="1.2"/>
      <line x1="188" y1="266" x2="188" y2="282" stroke="#ffffff" stroke-opacity="0.3" stroke-width="1.5"/>
      <!-- Empty title block cells waiting to be filled -->
      <rect x="330" y="218" width="194" height="78" stroke="#ffffff" stroke-opacity="0.32" stroke-width="1.5"/>
      <line x1="330" y1="244" x2="524" y2="244" stroke="#ffffff" stroke-opacity="0.22"/>
      <line x1="330" y1="270" x2="524" y2="270" stroke="#ffffff" stroke-opacity="0.22"/>
      <line x1="418" y1="244" x2="418" y2="296" stroke="#ffffff" stroke-opacity="0.22"/>
    </g>

    <!-- Diagonal isometric construction plane & single-line pipe route -->
    <g transform="translate(${flipOffset}, 0) scale(${flipScale}, 1)">
      <!-- Isometric faint guide axes -->
      <line x1="140" y1="520" x2="780" y2="150" stroke="#ffffff" stroke-opacity="0.14" stroke-width="1" stroke-dasharray="8 8"/>
      <line x1="260" y1="450" x2="260" y2="110" stroke="#ffffff" stroke-opacity="0.14" stroke-width="1" stroke-dasharray="6 6"/>

      <!-- Secondary white isometric branch lines -->
      <polyline points="210,480 350,400 350,240 530,136" stroke="#ffffff" stroke-opacity="0.28" stroke-width="2"/>
      <polyline points="350,330 480,405 640,312" stroke="#ffffff" stroke-opacity="0.24" stroke-width="1.8"/>
      <!-- Branch flanged elbow / valve bowties -->
      <line x1="468" y1="398" x2="492" y2="412" stroke="#ffffff" stroke-opacity="0.34" stroke-width="2"/>
      <polygon points="552,350 572,338 572,362" stroke="#ffffff" stroke-opacity="0.3" stroke-width="1.4"/>
      <polygon points="592,350 572,338 572,362" stroke="#ffffff" stroke-opacity="0.3" stroke-width="1.4"/>

      <!-- ONE gold accent line: primary surveyed diagonal pipe run -->
      <polyline points="110,500 280,402 280,260 470,150 670,265 810,185" stroke="${GOLD}" stroke-width="2.5" stroke-opacity="0.92"/>

      <!-- Survey point crosshair rings at bend -->
      <circle cx="470" cy="150" r="18" stroke="#ffffff" stroke-opacity="0.34" stroke-width="1.5"/>
      <circle cx="470" cy="150" r="7" stroke="#ffffff" stroke-opacity="0.34" stroke-width="1.5"/>
      <line x1="442" y1="150" x2="498" y2="150" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.2"/>
      <line x1="470" y1="122" x2="470" y2="178" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.2"/>
    </g>
  </g>`;

  return wrapSvg(W, H, content);
}

/**
 * 3. PROJECTS — "experience": strip of three linked generic mini-wireframes:
 * (1) Thermal network twin pipe run, (2) Boiler plant drums + stacks, (3) Water supply pump loop.
 * Pure generic equipment silhouettes. Zero real site layouts, zero tag numbers, zero text.
 */
function buildProjectsSvg(rtl = false, mobile = false) {
  const W = mobile ? 640 : 1600;
  const H = mobile ? 800 : 700;

  // Frame builder (260x300 panel unit)
  const panel1 = `
    <!-- Panel 1: Thermal network twin pipe run with expansion U-loop -->
    <rect x="0" y="0" width="264" height="296" fill="${NAVY}" fill-opacity="0.92" stroke="#ffffff" stroke-opacity="0.32" stroke-width="1.8"/>
    <rect x="12" y="12" width="240" height="272" stroke="#ffffff" stroke-opacity="0.14" stroke-width="1"/>
    <!-- Twin main pipes with central U-bend -->
    <polyline points="24,168 84,168 84,80 180,80 180,168 240,168" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2.2"/>
    <polyline points="24,186 102,186 102,98 162,98 162,186 240,186" stroke="#ffffff" stroke-opacity="0.26" stroke-width="2"/>
    <!-- Flanges on expansion legs -->
    <line x1="76" y1="126" x2="110" y2="126" stroke="#ffffff" stroke-opacity="0.3" stroke-width="1.6"/>
    <line x1="154" y1="126" x2="188" y2="126" stroke="#ffffff" stroke-opacity="0.3" stroke-width="1.6"/>
    <!-- Trestle guide piers -->
    <line x1="54" y1="168" x2="54" y2="224" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.5"/>
    <line x1="42" y1="224" x2="66" y2="224" stroke="#ffffff" stroke-opacity="0.26" stroke-width="1.8"/>
    <line x1="210" y1="168" x2="210" y2="224" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.5"/>
    <line x1="198" y1="224" x2="222" y2="224" stroke="#ffffff" stroke-opacity="0.26" stroke-width="1.8"/>`;

  const panel2 = `
    <!-- Panel 2: Boiler plant schematic (dual packaged drums, burner ports, stacks, header) -->
    <rect x="0" y="0" width="264" height="296" fill="${NAVY}" fill-opacity="0.92" stroke="#ffffff" stroke-opacity="0.32" stroke-width="1.8"/>
    <rect x="12" y="12" width="240" height="272" stroke="#ffffff" stroke-opacity="0.14" stroke-width="1"/>
    <!-- Twin flue stacks -->
    <rect x="76" y="38" width="18" height="82" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.6"/>
    <rect x="166" y="38" width="18" height="82" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.6"/>
    <!-- Packaged cylindrical boiler shells -->
    <rect x="52" y="120" width="66" height="90" rx="14" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2"/>
    <rect x="142" y="120" width="66" height="90" rx="14" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2"/>
    <!-- Burner ports -->
    <circle cx="85" cy="172" r="14" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.5"/>
    <circle cx="175" cy="172" r="14" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.5"/>
    <!-- Collector header -->
    <line x1="34" y1="230" x2="230" y2="230" stroke="#ffffff" stroke-opacity="0.3" stroke-width="2"/>
    <line x1="85" y1="210" x2="85" y2="230" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.6"/>
    <line x1="175" y1="210" x2="175" y2="230" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.6"/>`;

  const panel3 = `
    <!-- Panel 3: Water supply pumping & storage loop -->
    <rect x="0" y="0" width="264" height="296" fill="${NAVY}" fill-opacity="0.92" stroke="#ffffff" stroke-opacity="0.32" stroke-width="1.8"/>
    <rect x="12" y="12" width="240" height="272" stroke="#ffffff" stroke-opacity="0.14" stroke-width="1"/>
    <!-- Reservoir/surge tank outline -->
    <rect x="38" y="56" width="76" height="120" rx="6" stroke="#ffffff" stroke-opacity="0.32" stroke-width="1.8"/>
    <line x1="38" y1="96" x2="114" y2="96" stroke="#ffffff" stroke-opacity="0.22" stroke-dasharray="6 4"/>
    <!-- Pump circle + discharge header -->
    <polyline points="114,152 152,152" stroke="#ffffff" stroke-opacity="0.3" stroke-width="1.8"/>
    <circle cx="174" cy="152" r="22" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2"/>
    <polygon points="166,141 188,152 166,163" stroke="#ffffff" stroke-opacity="0.34" stroke-width="1.5"/>
    <polyline points="196,152 224,152 224,218 52,218 52,176" stroke="#ffffff" stroke-opacity="0.3" stroke-width="1.8"/>`;

  if (mobile) {
    const content = `
    <g transform="translate(44, 470) scale(0.64, 0.64)">
      <g transform="translate(0, 0)">${panel1}</g>
      <g transform="translate(298, 0)">${panel2}</g>
      <g transform="translate(596, 0)">${panel3}</g>
      <!-- Single gold linking datum axis running cleanly across the base of all 3 frames -->
      <line x1="-18" y1="262" x2="878" y2="262" stroke="${GOLD}" stroke-width="2.4" stroke-opacity="0.95"/>
      <circle cx="132" cy="262" r="4.5" fill="${NAVY}" stroke="${GOLD}" stroke-width="2"/>
      <circle cx="430" cy="262" r="4.5" fill="${NAVY}" stroke="${GOLD}" stroke-width="2"/>
      <circle cx="728" cy="262" r="4.5" fill="${NAVY}" stroke="${GOLD}" stroke-width="2"/>
    </g>`;
    return wrapSvg(W, H, content);
  }

  // Desktop 1600x700: keep inline-start 38% empty/dark; place linked strip across opposite side
  const ox = rtl ? 56 : 668;
  const content = `
  <g transform="translate(${ox}, 202)">
    <g transform="translate(0, 0)">${panel1}</g>
    <g transform="translate(298, 0)">${panel2}</g>
    <g transform="translate(596, 0)">${panel3}</g>
    <!-- ONE gold accent datum line linking the three generic systems continuously -->
    <line x1="-22" y1="262" x2="882" y2="262" stroke="${GOLD}" stroke-width="2.4" stroke-opacity="0.95"/>
    <circle cx="132" cy="262" r="4.5" fill="${NAVY}" stroke="${GOLD}" stroke-width="2"/>
    <circle cx="430" cy="262" r="4.5" fill="${NAVY}" stroke="${GOLD}" stroke-width="2"/>
    <circle cx="728" cy="262" r="4.5" fill="${NAVY}" stroke="${GOLD}" stroke-width="2"/>
  </g>`;

  return wrapSvg(W, H, content);
}

/**
 * 4. SERVICES CARD #5 — "Environmental studies and impact documentation":
 * Site boundary & topographic contour loops, monitoring point pins, industrial stack,
 * and baseline chart with ONE clean gold trend line. Zero text or numbers.
 */
function buildEnvironmentalCardSvg() {
  const W = 1600;
  const H = 900;
  const content = `
  <!-- Site boundary & contour loops (left-center) -->
  <polygon points="140,170 860,120 960,640 240,760" stroke="#ffffff" stroke-opacity="0.3" stroke-width="2.5"/>
  <path d="M 240,420 C 310,270 590,230 700,340 C 790,430 720,620 530,660 C 340,700 180,560 240,420 Z" stroke="#ffffff" stroke-opacity="0.2" stroke-width="1.6"/>
  <path d="M 330,430 C 380,340 540,310 610,380 C 670,440 620,550 510,580 C 390,610 290,510 330,430 Z" stroke="#ffffff" stroke-opacity="0.16" stroke-width="1.4"/>

  <!-- Monitoring points (concentric rings + crosshairs) -->
  ${[
    [320, 290],
    [680, 260],
    [760, 560],
    [390, 620],
  ]
    .map(
      ([cx, cy]) => `
  <circle cx="${cx}" cy="${cy}" r="18" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2"/>
  <circle cx="${cx}" cy="${cy}" r="5" fill="#ffffff" fill-opacity="0.4"/>
  <line x1="${cx - 26}" y1="${cy}" x2="${cx + 26}" y2="${cy}" stroke="#ffffff" stroke-opacity="0.24" stroke-width="1.4"/>
  <line x1="${cx}" y1="${cy - 26}" x2="${cx}" y2="${cy + 26}" stroke="#ffffff" stroke-opacity="0.24" stroke-width="1.4"/>`
    )
    .join('')}

  <!-- Industrial flue stack silhouette & dispersion contour arcs (top-right) -->
  <polygon points="1180,410 1230,410 1216,185 1194,185" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2.4"/>
  <line x1="1120" y1="410" x2="1320" y2="410" stroke="#ffffff" stroke-opacity="0.3" stroke-width="2.2"/>
  <path d="M 1222,185 Q 1320,145 1445,165" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.6" stroke-dasharray="10 8"/>
  <path d="M 1222,192 Q 1345,180 1475,220" stroke="#ffffff" stroke-opacity="0.18" stroke-width="1.5" stroke-dasharray="10 8"/>

  <!-- Baseline chart box (bottom-right) with ONE gold trend curve -->
  <rect x="1030" y="470" width="460" height="310" fill="${NAVY}" fill-opacity="0.92" stroke="#ffffff" stroke-opacity="0.28" stroke-width="2"/>
  <line x1="1080" y1="520" x2="1080" y2="730" stroke="#ffffff" stroke-opacity="0.3" stroke-width="2"/>
  <line x1="1080" y1="730" x2="1450" y2="730" stroke="#ffffff" stroke-opacity="0.3" stroke-width="2"/>
  <line x1="1080" y1="660" x2="1450" y2="660" stroke="#ffffff" stroke-opacity="0.12" stroke-width="1"/>
  <line x1="1080" y1="590" x2="1450" y2="590" stroke="#ffffff" stroke-opacity="0.12" stroke-width="1"/>
  <polyline points="1095,695 1165,672 1225,680 1295,612 1365,624 1435,565" stroke="${GOLD}" stroke-width="3.2" stroke-opacity="0.95"/>`;

  return wrapSvg(W, H, content);
}

const files = [
  ['about-coordination-ltr.svg', buildAboutSvg(false, false), 1600, 700],
  ['about-coordination-rtl.svg', buildAboutSvg(true, false), 1600, 700],
  ['about-coordination-mobile-ltr.svg', buildAboutSvg(false, true), 640, 800],
  ['about-coordination-mobile-rtl.svg', buildAboutSvg(true, true), 640, 800],
  ['contact-handoff-ltr.svg', buildContactSvg(false, false), 1600, 700],
  ['contact-handoff-rtl.svg', buildContactSvg(true, false), 1600, 700],
  ['contact-handoff-mobile-ltr.svg', buildContactSvg(false, true), 640, 800],
  ['contact-handoff-mobile-rtl.svg', buildContactSvg(true, true), 640, 800],
  ['projects-experience-ltr.svg', buildProjectsSvg(false, false), 1600, 700],
  ['projects-experience-rtl.svg', buildProjectsSvg(true, false), 1600, 700],
  ['projects-experience-mobile.svg', buildProjectsSvg(false, true), 640, 800],
  ['services-environmental-studies.svg', buildEnvironmentalCardSvg(), 1600, 900],
];

const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true, args: ['--no-sandbox'] });
try {
  const page = await browser.newPage();
  for (const [name, svg, w, h] of files) {
    fs.writeFileSync(path.join(VEC_DIR, name), svg, 'utf8');
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html><body style="margin:0;padding:0;background:#0B1930;">${svg}</body></html>`);
    const outPng = path.join(PREV_DIR, name.replace('.svg', '.png'));
    await page.screenshot({ path: outPng, type: 'png' });
    console.log('Rendered:', name, `(${w}x${h})`);
  }
} finally {
  await browser.close();
}
