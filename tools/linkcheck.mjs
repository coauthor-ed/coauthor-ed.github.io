// Link check for the built tree. Zero dependencies.
//   node tools/linkcheck.mjs
// Fails (exit 1) on a broken internal link or #anchor. Lists app links
// (/coauthor/...), external links and unset placeholders separately.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP = new Set(['content', 'tools', '_preview', 'node_modules', '.git']);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name) && dir === ROOT) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

const files = walk(ROOT);
const htmls = files.filter((f) => f.endsWith('.html'));
const ids = new Map();
const read = (f) => fs.readFileSync(f, 'utf8');
for (const f of htmls) ids.set(f, new Set([...read(f).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));

function target(from, href) {
  const p = href.startsWith('/') ? path.join(ROOT, href) : path.resolve(path.dirname(from), href);
  if (fs.existsSync(p) && fs.statSync(p).isFile()) return p;
  const idx = path.join(p, 'index.html');
  return fs.existsSync(idx) ? idx : null;
}

const broken = [], app = new Set(), ext = new Set(), unset = [];
let internal = 0;
for (const f of htmls) {
  const rel = path.relative(ROOT, f);
  for (const m of read(f).matchAll(/<(?:a|link|img|script|source)\b[^>]*?\s(?:href|src)="([^"]*)"/g)) {
    const tag = m[0];
    let href = m[1].replace(/&amp;/g, '&');
    if (!href || /^(mailto:|tel:|data:|javascript:)/.test(href)) continue;
    if (href === '#link-not-set' || /data-placeholder/.test(tag)) { unset.push(rel); continue; }
    if (/^https?:\/\//.test(href)) { ext.add(href); continue; }
    if (href.startsWith('/coauthor/')) { app.add(href); continue; }
    internal++;
    const [pathPart, hash] = href.split('#');
    const t = pathPart ? target(f, pathPart.split('?')[0]) : f;
    if (!t) { broken.push(rel + ' -> ' + href + ' (no such file)'); continue; }
    if (hash && t.endsWith('.html') && !(ids.get(t) || new Set()).has(hash)) broken.push(rel + ' -> ' + href + ' (no such anchor)');
  }
}
console.log('pages: ' + htmls.length + ', internal links checked: ' + internal);
console.log('app links (/coauthor/, not checked): ' + app.size); for (const a of [...app].sort()) console.log('  ' + a);
console.log('external links (not checked): ' + ext.size); for (const a of [...ext].sort()) console.log('  ' + a);
console.log('unset placeholder links: ' + unset.length + (unset.length ? ' (' + [...new Set(unset)].join(', ') + ')' : ''));
console.log('broken: ' + broken.length); for (const b of broken) console.log('  ' + b);
process.exit(broken.length ? 1 : 0);
