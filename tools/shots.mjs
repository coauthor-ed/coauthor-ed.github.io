#!/usr/bin/env node
// Layout check. Serves the built site, opens every page at 4 screen sizes in
// light and dark, and measures: sideways overflow, smallest text, smallest
// tap target, console errors. Optionally saves full-page shots.
//   node tools/shots.mjs [--out <dir>] [--only /learn/] [--sizes 390,1280] [--schemes light] [--drafts]
// Needs Playwright. If it is not next to this repo, point PLAYWRIGHT_DIR at
// the node_modules folder that has it.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : ''; };
const OUT = arg('--out');
const ONLY = arg('--only');
const require = createRequire(process.env.PLAYWRIGHT_DIR ? path.join(process.env.PLAYWRIGHT_DIR, 'x.js') : import.meta.url);
const { chromium } = require('playwright');

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.xml': 'application/xml', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const abs = path.join(ROOT, p);
  if (!abs.startsWith(ROOT) || !fs.existsSync(abs) || fs.statSync(abs).isDirectory()) {
    res.writeHead(404, { 'content-type': 'text/html' });
    res.end(fs.existsSync(path.join(ROOT, '404.html')) ? fs.readFileSync(path.join(ROOT, '404.html')) : 'not found');
    return;
  }
  res.writeHead(200, { 'content-type': TYPES[path.extname(abs)] || 'application/octet-stream' });
  res.end(fs.readFileSync(abs));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + server.address().port;

function pagesOf(dir, out = []) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (f.name.startsWith('.') || ['content', 'tools', 'assets', 'node_modules'].includes(f.name)) continue;
    if (f.name === '_preview' && !process.argv.includes('--drafts')) continue;
    const abs = path.join(dir, f.name);
    if (f.isDirectory()) pagesOf(abs, out);
    else if (f.name.endsWith('.html')) out.push('/' + path.relative(ROOT, abs).replace(/index\.html$/, ''));
  }
  return out;
}
const pages = pagesOf(ROOT).filter((p) => !ONLY || p === ONLY).sort();
const WANT = arg('--sizes') ? arg('--sizes').split(',').map(Number) : null;
const SCHEMES = arg('--schemes') ? arg('--schemes').split(',') : ['light', 'dark'];
const SIZES = [[390, 844], [360, 640], [820, 1180], [1280, 800]].filter((s) => !WANT || WANT.includes(s[0]));

const measure = () => {
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  let minFont = 99; let minFontAt = '';
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const n = walker.currentNode;
    if (!n.textContent.trim()) continue;
    const el = n.parentElement;
    if (!el || !vis(el) || el.closest('template, script, style')) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs < minFont) { minFont = fs; minFontAt = el.className || el.tagName; }
  }
  let minTap = 999; let minTapAt = ''; let inlineLinks = 0;
  for (const el of document.querySelectorAll('a, button')) {
    if (!vis(el)) continue;
    const par = el.parentElement;
    const own = el.textContent.trim().length;
    const inText = getComputedStyle(el).display === 'inline' && par.textContent.trim().length > own + 2;
    if (inText) { inlineLinks++; continue; }
    let r = el.getBoundingClientRect();
    const after = getComputedStyle(el, '::after');
    if (after.position === 'absolute' && after.content !== 'none') r = el.closest('li, article, div').getBoundingClientRect();
    const m = Math.min(r.width, r.height);
    if (m < minTap) { minTap = m; minTapAt = (el.className || el.tagName) + ' "' + el.textContent.trim().slice(0, 24) + '"'; }
  }
  const de = document.documentElement;
  let wide = '';
  if (de.scrollWidth > de.clientWidth) {
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.right > de.clientWidth + 1 && vis(el)) { wide = (el.className && el.className.baseVal === undefined ? el.className : el.tagName) + ' right=' + Math.round(r.right); break; }
    }
  }
  return { overflow: de.scrollWidth - de.clientWidth, wide, minFont, minFontAt, minTap: Math.round(minTap), minTapAt, inlineLinks, height: de.scrollHeight };
};

const browser = await chromium.launch();
const rows = [];
let bad = 0;
for (const scheme of SCHEMES) {
  for (const [w, h] of SIZES) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const errs = [];
    // The embed preflight asks the app (/coauthor/...) which is not served here: that 404 is expected.
    page.on('console', (m) => { if (m.type() === 'error' && !/\/coauthor\//.test(m.text() + ' ' + ((m.location() || {}).url || ''))) errs.push(m.text()); });
    page.on('pageerror', (e) => errs.push(String(e)));
    for (const p of pages) {
      errs.length = 0;
      await page.goto(base + p, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      const m = await page.evaluate(measure);
      const ok = m.overflow <= 0 && m.minFont >= 15 && m.minTap >= 44 && !errs.length;
      if (!ok) bad++;
      rows.push({ page: p, w, scheme, ...m, errors: errs.slice(0, 3), ok });
      if (OUT) {
        fs.mkdirSync(OUT, { recursive: true });
        const name = (p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/[\/.]/g, '-')) + '-' + w + '-' + scheme + '.jpg';
        // Walk down the page first so lazy images are in the shot.
        await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); });
        await page.evaluate(() => Promise.race([new Promise((r) => setTimeout(r, 2000)), Promise.all([...document.images].map((i) => i.complete || new Promise((r) => { i.onload = i.onerror = r; })))]));
        await page.screenshot({ path: path.join(OUT, name), fullPage: true, type: 'jpeg', quality: 55 });
      }
    }
    await ctx.close();
  }
}
await browser.close();
server.close();

const worst = (k, f) => rows.reduce((a, r) => (f(r[k], a[k]) ? r : a), rows[0]);
const wf = worst('minFont', (a, b) => a < b);
const wt = worst('minTap', (a, b) => a < b);
console.log('checked ' + rows.length + ' views (' + pages.length + ' pages x ' + SIZES.length + ' sizes x ' + SCHEMES.length + ' schemes)');
console.log('sideways overflow: ' + rows.filter((r) => r.overflow > 0).length + ' views');
console.log('smallest text: ' + wf.minFont + 'px (' + wf.minFontAt + ' on ' + wf.page + ')');
console.log('smallest tap target: ' + wt.minTap + 'px (' + wt.minTapAt + ' on ' + wt.page + ' at ' + wt.w + ')');
console.log('console errors: ' + rows.filter((r) => r.errors.length).length + ' views');
for (const r of rows.filter((x) => !x.ok)) console.log('  FAIL ' + r.page + ' ' + r.w + ' ' + r.scheme + ' overflow=' + r.overflow + ' ' + r.wide + ' font=' + r.minFont + ' (' + r.minFontAt + ') tap=' + r.minTap + ' (' + r.minTapAt + ') ' + r.errors.join(' | '));
if (OUT) fs.writeFileSync(path.join(OUT, 'metrics.json'), JSON.stringify(rows, null, 1));
process.exit(bad ? 1 : 0);
