#!/usr/bin/env node
// Redraws assets/og.jpg, the one link-preview image (1200 x 630, under 150 KB).
// The picture is composed from the site's own parts (logo, headline, the
// hero answer card, Quill) and its own stylesheet, so it follows the tokens.
//   node tools/og.mjs [--out <file>]
// Needs Playwright. If it is not next to this repo, point PLAYWRIGHT_DIR at
// the node_modules folder that has it.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { logoMark } from './lib/quill.mjs';
import { heroAnswer, scribble } from './lib/parts.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : ''; };
const OUT = arg('--out') || path.join(ROOT, 'assets', 'og.jpg');
const MAX_BYTES = 150 * 1024;
const require = createRequire(process.env.PLAYWRIGHT_DIR ? path.join(process.env.PLAYWRIGHT_DIR, 'x.js') : import.meta.url);
const { chromium } = require('playwright');

// Layout only. Colours come from the tokens in assets/site.css.
const STYLE = [
  'html, body { width: 1200px; height: 630px; margin: 0; overflow: hidden; }',
  'body { background: var(--paper); font-size: 18px; }',
  '.og { position: relative; display: grid; grid-template-columns: 632px 1fr; align-items: center; box-sizing: border-box; width: 1200px; height: 630px; padding: 0 0 14px 68px; overflow: hidden; }',
  '.og::before { content: ""; position: absolute; inset: 0; background: radial-gradient(50% 80% at 79% 48%, var(--sun-wash), transparent 72%); }',
  '.og::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 14px; background: var(--brand); box-shadow: 0 -5px 0 var(--sun); }',
  '.og-copy { position: relative; }',
  '.og .logo { font-size: 34px; gap: 14px; }',
  '.og .logo-mark { width: 54px; height: 54px; }',
  '.og .headline { margin: 22px 0 0; font-size: 82px; line-height: 1; }',
  '.og .lede { margin-top: 28px; max-width: 540px; font-size: 27px; line-height: 1.4; }',
  '.og-art { position: relative; justify-self: center; width: 400px; margin-top: -14px; zoom: 1.1; }',
  '.og .pm-caret { animation: none; }',
].join('\n');

const PAGE = '<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="/assets/site.css"><style>' + STYLE + '</style></head>'
  + '<body><div class="og"><div class="og-copy">'
  + '<span class="logo">' + logoMark() + '<span class="logo-word">Co<b>Author</b></span></span>'
  + '<h1 class="headline headline--beats"><span class="beat">Content is everywhere.</span> '
  + '<span class="beat beat--turn"><span class="pen-under">Good teaching' + scribble() + '</span> isn&rsquo;t.</span></h1>'
  + '<p class="lede">Videos tell you. CoAuthor asks you first, then coaches what you write.</p>'
  + '</div><div class="og-art">' + heroAnswer() + '</div></div></body></html>';

const TYPES = { '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/og.html') { res.writeHead(200, { 'content-type': 'text/html' }); res.end(PAGE); return; }
  const abs = path.join(ROOT, p);
  if (!abs.startsWith(path.join(ROOT, 'assets')) || !fs.existsSync(abs)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(abs)] || 'application/octet-stream' });
  res.end(fs.readFileSync(abs));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1200, height: 630 }, colorScheme: 'light', deviceScaleFactor: 1 });
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:' + server.address().port + '/og.html', { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
let bytes = 0;
for (const quality of [88, 82, 76, 70, 62]) {
  const buf = await page.screenshot({ type: 'jpeg', quality, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  bytes = buf.length;
  if (bytes <= MAX_BYTES) { fs.writeFileSync(OUT, buf); console.log('wrote ' + path.relative(ROOT, OUT) + ' 1200x630 ' + (bytes / 1024).toFixed(1) + ' KB (quality ' + quality + ')'); break; }
}
await browser.close();
server.close();
if (bytes > MAX_BYTES) { console.error('ERROR: og image is over 150 KB even at quality 62'); process.exit(1); }
