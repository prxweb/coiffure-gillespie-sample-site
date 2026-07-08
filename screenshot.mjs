// Screenshot a URL with Playwright → ./temporary screenshots/screenshot-N[-label].png
// Usage: node screenshot.mjs http://localhost:3000 [label]
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(import.meta.url);

// Resolve a usable playwright module across possible install locations
const NPM_GLOBAL = 'C:/Users/User/AppData/Roaming/npm/node_modules';
const candidates = [
  join(NPM_GLOBAL, 'playwright'),
  join(NPM_GLOBAL, 'playwright-core'),
  join(NPM_GLOBAL, '@playwright/mcp/node_modules/playwright'),
  join(NPM_GLOBAL, '@playwright/mcp/node_modules/playwright-core'),
  'playwright',
  'playwright-core',
];
let chromium = null;
for (const c of candidates) {
  try { ({ chromium } = require(c)); if (chromium) { console.log('playwright from', c); break; } } catch {}
}
if (!chromium) { console.error('Could not resolve playwright module'); process.exit(1); }

const url = process.argv[2] || 'http://localhost:3000';
const label = process.argv[3] ? '-' + process.argv[3] : '';

const outDir = join(process.cwd(), 'temporary screenshots');
mkdirSync(outDir, { recursive: true });

let n = 1;
try {
  const nums = readdirSync(outDir)
    .map(f => (f.match(/^screenshot-(\d+)/) || [])[1])
    .filter(Boolean).map(Number);
  if (nums.length) n = Math.max(...nums) + 1;
} catch {}
const out = join(outDir, `screenshot-${n}${label}.png`);

// Try bundled chromium first, then fall back to system Edge / Chrome channels
async function launch() {
  const attempts = [{}, { channel: 'msedge' }, { channel: 'chrome' }];
  let lastErr;
  for (const opts of attempts) {
    try { return await chromium.launch(opts); }
    catch (e) { lastErr = e; console.log('launch failed', JSON.stringify(opts), '-', e.message.split('\n')[0]); }
  }
  throw lastErr;
}

const VW = Number(process.env.VIEW_W) || 1440;
const VH = Number(process.env.VIEW_H) || 900;
const FULL = process.env.FULLPAGE !== '0';
const browser = await launch();
const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(600);
if (process.env.FR === '1') { await page.click('#lang'); await page.waitForTimeout(400); }
for (const sel of (process.env.PRECLICK || '').split(',').filter(Boolean)) { await page.click(sel).catch(() => {}); await page.waitForTimeout(300); }
if (process.env.SCROLLY) { await page.evaluate(y => window.scrollTo(0, y), Number(process.env.SCROLLY)); await page.waitForTimeout(500); }
if (process.env.CLICK) { await page.click(process.env.CLICK).catch(() => {}); await page.waitForTimeout(500); }
if (!FULL) {
  await page.waitForTimeout(600);
  await page.screenshot({ path: join(outDir, `screenshot-${n}${label}.png`) });
  await browser.close();
  console.log('Saved viewport shot');
  process.exit(0);
}
// Scroll through the page so IntersectionObserver reveal animations trigger
await page.evaluate(async () => {
  await new Promise((resolve) => {
    let y = 0;
    const step = window.innerHeight * 0.8;
    const timer = setInterval(() => {
      window.scrollTo(0, y);
      y += step;
      if (y >= document.body.scrollHeight) { clearInterval(timer); resolve(); }
    }, 120);
  });
});
await page.waitForTimeout(800);
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(400);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log('Saved', out);
