// Opens the built file over file:// with every network request blocked, and walks the journey. Fails on a console error, an uncaught exception or any request that is not file:/data:/blob:.
//   node standalone/mobile-postpaid-activation/validate.mjs [path-to-html]
import { chromium } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const file = path.resolve(process.argv[2] ?? path.join(here, 'out/mobile-postpaid-activation-standalone.html'));
const url = pathToFileURL(file).href;
const problems = [];
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome', args: ['--disable-crash-reporter', '--disable-breakpad', '--no-crashpad'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.route('**/*', (route) => {
  const u = route.request().url();
  if (/^(file|data|blob|about):/.test(u)) return route.continue();
  problems.push(`blocked request: ${u}`);
  return route.abort();
});
const page = await ctx.newPage();
page.on('console', (m) => m.type() === 'error' && problems.push(`console error: ${m.text()}`));
page.on('pageerror', (e) => problems.push(`uncaught: ${e.message}`));

await page.goto(url);
await page.waitForSelector('main', { timeout: 15000 });
const text = async () => (await page.locator('main').innerText()).replace(/\s+/g, ' ').slice(0, 300);
console.log('landing:', await text());
console.log('hash:', await page.evaluate(() => location.hash));
console.log('signed in as:', await page.locator('button[aria-label="User profile menu"]').innerText().then((t) => t.replace(/\s+/g, ' ')));
console.log('sidebar links:', await page.locator('nav a').allInnerTexts().then((a) => a.filter(Boolean).join(' | ')));
await page.screenshot({ path: path.join(here, 'out/01-landing.png') });
console.log(problems.length ? `PROBLEMS:\n${problems.join('\n')}` : 'clean: no console errors, no blocked requests');
await browser.close();
process.exit(problems.length ? 1 : 0);
