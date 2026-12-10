#!/usr/bin/env node
// Builds the CoAuthor org site: content/*.md + doors.json + og.json -> static
// HTML in the repo root. Node 20+, zero dependencies.
//
//   node tools/build.mjs            build the public site
//   node tools/build.mjs --drafts   also build draft posts into _preview/
//   node tools/build.mjs --strict   fail if any link placeholder is not set
//
// Hand-written, never generated: assets/site.css, assets/site.js, fonts, img.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { parseFrontMatter, parseBlocks, splitSections, inline, plain, esc, escAttr, smart, slugify } from './lib/md.mjs';
import { quillPeek, quillFull, logoMark, quillLoader, faviconSvg, resetQuillIds } from './lib/quill.mjs';
import { icon, scribble, EMBEDS, heroAnswer } from './lib/parts.mjs';

// ---------------------------------------------------------------- config --
// THE one place that knows where a live embed lives. Every slot's iframe
// address and every "Open in the app" link comes from this function.
// Site embed id -> card id in the app's showcase/landing.json.
export const EMBED_CARD = {
  'landing-maths': 'mw', 'landing-descriptive': 'sd', 'landing-predict': 'mm',
  'flame-and-seed-trailer': 'fs', 'flame-and-seed-lesson': 'fs',
};
export const EMBED_URL = (id) => '/coauthor/#/try/' + (EMBED_CARD[id] || id);

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(ROOT, 'content');
// Draft posts live outside the public repo; --drafts reads them from here.
const PRIVATE_BLOG = path.resolve(ROOT, '..', 'org-site-private', 'content', 'blog');
const ARGS = new Set(process.argv.slice(2));
const DRAFTS = ARGS.has('--drafts');
const STRICT = ARGS.has('--strict');
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
const DOORS = JSON.parse(fs.readFileSync(path.join(CONTENT, 'doors.json'), 'utf8'));
const OG = JSON.parse(fs.readFileSync(path.join(CONTENT, 'og.json'), 'utf8'));
const BIND = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'door-bindings.json'), 'utf8'));
const APP = CFG.appPath;

// The app and the course repos are served from sibling folders of the same
// host. This site must never write a folder with one of their names.
const RESERVED = [/^coauthor$/, /^cbse-grade9-/, /^meaning-map$/, /^college-epidemiology$/, /^coauthor-catalog$/, /^coauthor-kit$/, /^flame-and-seed$/];

const warnings = [];
const errors = [];
const placeholders = new Map(); // name -> Set(page paths)
const warn = (m) => warnings.push(m);
const fail = (m) => errors.push(m);

// ---------------------------------------------------------------- output --
const written = [];
function write(rel, data) {
  const first = rel.split('/')[0];
  if (RESERVED.some((re) => re.test(first))) throw new Error('refusing to write into reserved folder: ' + rel);
  const abs = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, data);
  written.push(rel);
}
const outFile = (urlPath) => (urlPath.endsWith('/') ? urlPath + 'index.html' : urlPath).replace(/^\//, '');

// ------------------------------------------------- tokens from the css ----
const CSS_PATH = path.join(ROOT, 'assets', 'site.css');
const CSS = fs.readFileSync(CSS_PATH, 'utf8');
function cssToken(name, dark = false) {
  const block = dark ? /@media \(prefers-color-scheme: dark\)\s*{\s*:root\s*{([\s\S]*?)}/.exec(CSS) : /:root\s*{([\s\S]*?)}/.exec(CSS);
  const m = block && new RegExp('--' + name + ':\\s*([^;]+);').exec(block[1]);
  if (!m) throw new Error('token --' + name + ' not found in assets/site.css' + (dark ? ' (dark)' : ''));
  return m[1].trim();
}
const hash = (file) => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, file))).digest('hex').slice(0, 8);
const V = { css: hash('assets/site.css'), js: hash('assets/site.js') };

// ----------------------------------------------------------------- links --
function makeCtx(page) {
  const ctx = {
    page,
    hasEmbed: false,
    hasCode: false,
    hasCast: false,
    link(href, html, cls = '') {
      let attrs = '';
      let h = href;
      if (/^[A-Z][A-Z0-9_]+$/.test(href)) {
        const set = placeholders.get(href) || placeholders.set(href, new Set()).get(href);
        set.add(page.path);
        const real = (CFG.links || {})[href];
        if (real) h = real;
        else {
          h = '#link-not-set';
          attrs += ' data-placeholder="' + href + '" title="Link not set yet: ' + href + '"';
          cls += ' is-todo';
          if (html === href) html = 'link to come';
        }
      }
      if (/^https?:\/\//.test(h)) attrs += ' rel="noopener"';
      if (h.startsWith(APP)) attrs += ' data-app';
      return '<a' + (cls.trim() ? ' class="' + cls.trim() + '"' : '') + ' href="' + escAttr(h) + '"' + attrs + '>' + html + '</a>';
    },
    comment(text) {
      if (!page.preview) return '';
      const v = /^verify:\s*(.*)$/.exec(text);
      return '<mark class="verify">' + esc(v ? 'verify ' + v[1] : text) + '</mark>';
    },
  };
  ctx.inl = (s) => inline(s, ctx);
  return ctx;
}

const LINK_ONLY = /^\[([^\]]+)\]\(([^)\s]+)\)$/;
const LINKS_ONLY = /^(\[[^\]]+\]\([^)\s]+\)\s*)+$/;
const eachLink = (s) => [...s.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)].map((m) => ({ text: m[1], href: m[2] }));
const btn = (ctx, l, kind = '') => ctx.link(l.href, '<span>' + ctx.inl(l.text) + '</span>' + icon.arrow(), 'btn ' + kind);
const more = (ctx, l) => ctx.link(l.href, '<span>' + ctx.inl(l.text) + '</span>' + icon.arrow(), 'more');
const actions = (ctx, src) => '<p class="actions">' + eachLink(src).map((l, i) => btn(ctx, l, i ? 'btn--ghost' : '')).join('') + '</p>';

/** "**Lead.** rest" -> { lead, rest } (both Markdown), or null. */
function leadSplit(src) {
  const m = /^\*\*(.+?)\*\*\s*([\s\S]*)$/.exec(src);
  return m ? { lead: m[1], rest: m[2] } : null;
}
const sentences = (s) => s.split(/(?<=[.?!])\s+/).filter(Boolean);

// ------------------------------------------------------------ embed slot --
function slot(ctx, b, { caption = false, cls = '' } = {}) {
  const e = EMBEDS[b.arg];
  if (!e) { fail(ctx.page.path + ': unknown embed id "' + b.arg + '" (add it to EMBEDS in tools/lib/parts.mjs)'); return ''; }
  ctx.hasEmbed = true;
  const src = EMBED_URL(b.arg);
  let cap = '';
  if (caption && b.note) cap = '<p class="slot-note">' + ctx.inl(b.note.charAt(0).toUpperCase() + b.note.slice(1)) + '</p>';
  return '<figure class="slot slot--' + e.shape + ' ' + cls + '" data-embed="' + b.arg + '" data-src="' + escAttr(src) + '" data-title="' + escAttr(e.label) + '" data-state="poster">'
    + '<div class="slot-bar"><span class="slot-dot"></span><span class="slot-name">' + esc(e.label) + '</span><span class="slot-state">' + esc(CFG.labels.embedPreview) + '</span></div>'
    + '<div class="slot-stage"><div class="slot-poster">' + e.poster() + '</div></div>'
    + '<figcaption class="slot-cap">' + cap
    + '<a class="more" data-app href="' + escAttr(src) + '"><span>' + esc(CFG.labels.embedOpen) + '</span>' + icon.out() + '</a></figcaption>'
    + '</figure>';
}

// ---------------------------------------------------------- doors lists ---
// The honesty gate. Every item under a <!-- doors: door / status --> marker is
// tied (tools/door-bindings.json) to one doors.json entry. The build, not the
// Markdown, decides which list an item lands in: only status "shipped" can
// appear under "What you can use today".
const bindKey = (item) => {
  const m = /^\*\*(.+?)\*\*/.exec(item);
  return plain(m ? m[1] : item).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
};
function doorEntry(ref) {
  const [door, id] = String(ref || '').split('.');
  return (DOORS[door] || []).find((x) => x.id === id) || null;
}
function resolveDoorLists(page, blocks) {
  // -> Map(markerBlock -> items[]) with each item { src, entry }
  const lists = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type !== 'marker' || b.kind !== 'doors') continue;
    const [door, status] = b.arg.split('/').map((s) => s.trim());
    const ul = blocks[i + 1];
    if (!ul || ul.type !== 'ul') { fail(page.path + ': doors marker "' + b.arg + '" has no list under it'); continue; }
    lists.push({ marker: b, ul, door, status });
  }
  const all = [];
  for (const L of lists) {
    for (const src of L.ul.items) {
      const ref = (BIND[L.door] || {})[bindKey(src)];
      const entry = doorEntry(ref);
      if (!entry) {
        fail(page.path + ': list item "' + bindKey(src) + '" has no doors.json entry (add a line to tools/door-bindings.json). Not shown.');
        continue;
      }
      const shipped = entry.status === 'shipped';
      if (shipped !== (L.status === 'shipped')) {
        warn(page.path + ': "' + bindKey(src) + '" is written under "' + L.status + '" but doors.json (' + ref + ') says "' + entry.status + '". The build moved it; move the copy too.');
      }
      all.push({ src, entry, ref, shipped, door: L.door });
    }
  }
  const out = new Map();
  for (const L of lists) {
    const want = L.status === 'shipped';
    out.set(L.ul, { status: L.status, items: all.filter((x) => x.door === L.door && x.shipped === want) });
  }
  // Entries of this door that the page never mentions: fine, but say so.
  for (const door of new Set(lists.map((l) => l.door))) {
    const used = new Set(all.map((x) => x.ref));
    for (const e of DOORS[door] || []) if (!used.has(door + '.' + e.id)) warn(page.path + ': doors.json ' + door + '.' + e.id + ' (' + e.status + ') is not in a list on this page.');
  }
  return out;
}
function doorList(ctx, resolved) {
  const shipped = resolved.status === 'shipped';
  const li = resolved.items.map((it) => {
    // Belt and braces: the gate itself. Never trust the partition above alone.
    if (shipped && it.entry.status !== 'shipped') throw new Error('honesty gate: ' + it.ref + ' is not shipped');
    const ls = leadSplit(it.src);
    const body = ls ? '<strong>' + ctx.inl(ls.lead) + '</strong> ' + ctx.inl(ls.rest) : ctx.inl(it.src);
    const chip = !shipped && it.entry.release === 'next-app-update' ? '<span class="chip chip--next">' + esc(CFG.labels.nextUpdate) + '</span>' : '';
    return '<li>' + (shipped ? icon.tick() : icon.ring()) + '<div><p>' + body + '</p>' + chip + '</div></li>';
  }).join('');
  return '<ul class="' + (shipped ? 'today' : 'soon') + '">' + li + '</ul>';
}

// ----------------------------------------------------------------- prose --
/** Generic block renderer. opts.cta: link-led paragraphs become buttons. */
function prose(ctx, blocks, opts = {}) {
  const doorLists = opts.doorLists || new Map();
  let html = '';
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === 'h') { html += '<h' + b.level + ' id="' + slugify(b.text) + '">' + ctx.inl(b.text) + '</h' + b.level + '>'; continue; }
    if (b.type === 'anchor') { html += '<span id="' + b.id + '"></span>'; continue; }
    if (b.type === 'hr') { html += '<hr>'; continue; }
    if (b.type === 'marker') {
      if (b.kind === 'embed') html += slot(ctx, b, opts.slot || {});
      else if (b.kind === 'figure') {
        const cap = b.note ? '<figcaption>' + ctx.inl(b.note) + '</figcaption>' : '';
        html += '<figure class="blog-fig"><img src="' + escAttr(b.arg) + '" alt="' + escAttr(plain(b.note || '')) + '" loading="lazy">' + cap + '</figure>';
      } else if (b.kind === 'compare') {
        const parts = b.arg.split('|').map((s) => s.trim());
        const [imgA, lblA, imgB, lblB] = parts;
        const cap = b.note ? '<figcaption>' + ctx.inl(b.note) + '</figcaption>' : '';
        html += '<figure class="blog-compare"><div class="blog-compare-grid">'
          + '<div class="blog-compare-cell"><span class="blog-compare-lbl">' + esc(lblA || 'Before') + '</span><img src="' + escAttr(imgA || '') + '" alt="' + escAttr(lblA || 'Before') + '" loading="lazy"></div>'
          + '<div class="blog-compare-cell"><span class="blog-compare-lbl">' + esc(lblB || 'After') + '</span><img src="' + escAttr(imgB || '') + '" alt="' + escAttr(lblB || 'After') + '" loading="lazy"></div>'
          + '</div>' + cap + '</figure>';
      } else if (b.kind === 'cast') {
        ctx.hasCast = true;
        const cap = b.note ? '<figcaption>' + ctx.inl(b.note) + '</figcaption>' : '';
        html += '<figure class="blog-cast"><div class="blog-cast-mount" data-cast="' + escAttr(b.arg) + '"></div>' + cap + '</figure>';
      } else if (b.kind === 'pager') {
        const sides = b.arg.split('||').map((s) => s.trim());
        const parseSide = (raw) => {
          if (!raw) return null;
          const [href, ...rest] = raw.split('|').map((s) => s.trim());
          return href ? { href, label: rest.join(' | ') || href } : null;
        };
        const prev = parseSide(sides[0]);
        const next = parseSide(sides[1]);
        html += '<nav class="post-pager" aria-label="Diary navigation"><div class="post-pager-grid">';
        if (prev) {
          html += '<a class="post-pager-card post-pager-card--prev" href="' + escAttr(prev.href) + '">'
            + '<span class="post-pager-kicker">&larr; Previous</span>'
            + '<span class="post-pager-title">' + esc(prev.label) + '</span></a>';
        } else {
          html += '<span class="post-pager-empty" aria-hidden="true"></span>';
        }
        if (next) {
          html += '<a class="post-pager-card post-pager-card--next" href="' + escAttr(next.href) + '">'
            + '<span class="post-pager-kicker">Next &rarr;</span>'
            + '<span class="post-pager-title">' + esc(next.label) + '</span></a>';
        } else {
          html += '<span class="post-pager-empty" aria-hidden="true"></span>';
        }
        html += '</div><p class="post-pager-all"><a href="/blog/">All posts in the build diary</a></p></nav>';
      } else if (b.kind === 'doors') { /* its list follows */ }
      else if (ctx.page.preview) html += '<p><mark class="verify">' + esc(b.kind + ': ' + b.arg) + '</mark></p>';
      continue;
    }
    if (b.type === 'code') {
      ctx.hasCode = true;
      const lbl = b.lang ? esc(b.lang) : 'command';
      html += '<div class="code-block"><div class="code-head"><span class="code-lang">' + lbl + '</span><button class="code-copy" type="button">Copy</button></div><pre><code>' + esc(b.text) + '</code></pre></div>';
      continue;
    }
    if (b.type === 'table') {
      const head = b.hasHeader && b.rows.length > 1
        ? '<thead><tr>' + b.rows[0].map((c) => '<th>' + ctx.inl(c) + '</th>').join('') + '</tr></thead>'
        : '';
      const bodyRows = b.hasHeader && b.rows.length > 1 ? b.rows.slice(1) : b.rows;
      const body = '<tbody>' + bodyRows.map((r) => '<tr>' + r.map((c) => '<td>' + ctx.inl(c) + '</td>').join('') + '</tr>').join('') + '</tbody>';
      html += '<div class="table-wrap"><table class="blog-table">' + head + body + '</table></div>';
      continue;
    }
    if (b.type === 'ul' && doorLists.has(b)) { html += doorList(ctx, doorLists.get(b)); continue; }
    if (b.type === 'ul') {
      html += '<ul class="list">' + b.items.map((it) => {
        const ls = leadSplit(it);
        return '<li>' + icon.tick() + '<p>' + (ls ? '<strong>' + ctx.inl(ls.lead) + '</strong> ' + ctx.inl(ls.rest) : ctx.inl(it)) + '</p></li>';
      }).join('') + '</ul>';
      continue;
    }
    if (b.type === 'ol') {
      html += '<ol class="steps">' + b.items.map((it) => {
        const ls = leadSplit(it);
        return '<li><p>' + (ls ? '<strong>' + ctx.inl(ls.lead) + '</strong> ' + ctx.inl(ls.rest) : ctx.inl(it)) + '</p></li>';
      }).join('') + '</ol>';
      continue;
    }
    if (b.type === 'p') {
      const src = b.lines.join(' ');
      if (LINKS_ONLY.test(src)) { html += actions(ctx, src); continue; }
      if (opts.cta && /^\[/.test(src)) {
        const m = /^(\[[^\]]+\]\([^)\s]+\))\s*(?:-\s*)?([\s\S]*)$/.exec(src);
        html += '<p class="actions">' + btn(ctx, eachLink(m[1])[0]) + (m[2] ? '<span class="actions-note">' + ctx.inl(m[2]) + '</span>' : '') + '</p>';
        continue;
      }
      const tailLink = opts.cta && /^(.*\S)\s+(\[[^\]]+\]\([^)\s]+\))\.?$/.exec(src);
      if (tailLink) {
        html += '<p>' + ctx.inl(tailLink[1]) + '</p><p class="actions">' + btn(ctx, eachLink(tailLink[2])[0]) + '</p>';
        continue;
      }
      const last = b.lines[b.lines.length - 1];
      if (b.lines.length > 1 && LINK_ONLY.test(last)) {
        html += '<p>' + ctx.inl(b.lines.slice(0, -1).join(' ')) + '</p><p class="more-line">' + more(ctx, eachLink(last)[0]) + '</p>';
        continue;
      }
      const emOnly = /^\*[^*]+\*$/.test(src);
      html += '<p' + (emOnly ? ' class="byline"' : '') + '>' + ctx.inl(src) + '</p>';
    }
  }
  return html;
}

/** Headline in beats: each sentence on its own line, the last one accented. */
function headline(ctx, text, { underline = '' } = {}) {
  const beats = sentences(text);
  const one = (t, i) => {
    let h = ctx.inl(t);
    if (underline) {
      const u = smart(esc(underline));
      if (h.includes(u)) h = h.replace(u, '<span class="pen-under">' + u + scribble() + '</span>');
    }
    return '<span class="beat' + (beats.length > 1 && i === beats.length - 1 ? ' beat--turn' : '') + '">' + h + '</span>';
  };
  return '<h1 class="headline' + (beats.length > 1 ? ' headline--beats' : '') + '">' + beats.map(one).join(' ') + '</h1>';
}

const sectionHead = (ctx, s, n) => '<header class="sec-head"><span class="sec-no" aria-hidden="true">' + String(n).padStart(2, '0') + '</span>'
  + '<h2 id="' + s.slug + '">' + ctx.inl(s.title) + '</h2></header>';

// ------------------------------------------------------------- home page --
function renderHome(doc, ctx) {
  const S = splitSections(doc.blocks);
  let lede = '';
  let trust = '';
  let acts = '';
  let heroEmbed = null;
  for (const b of S.intro) {
    if (b.type === 'marker' && b.kind === 'embed') { heroEmbed = b; continue; }
    if (b.type !== 'p') continue;
    const src = b.lines.join(' ');
    if (LINKS_ONLY.test(src)) acts = actions(ctx, src);
    else if (/^\*\*[^*]+\*\*$/.test(src)) {
      trust = '<ul class="trust">' + sentences(src.slice(2, -2)).map((t) => '<li>' + icon.tick() + '<span>' + ctx.inl(t.replace(/\.$/, '')) + '</span></li>').join('') + '</ul>';
    } else lede += '<p class="lede">' + ctx.inl(src) + '</p>';
  }
  const trySec = S.sections.find((s) => s.blocks.filter((b) => b.type === 'marker' && b.kind === 'embed').length >= 2);
  let html = '<section class="hero hero--home"><div class="wrap hero-grid">'
    + '<div class="hero-copy">' + headline(ctx, S.h1, { underline: CFG.headlineUnderline }) + lede + acts + trust + '</div>';
  if (heroEmbed) {
    // The same card is live further down the page, so the hero shows the
    // drawn poster only: nothing to wait for at first paint.
    html += '<figure class="hero-art">' + heroAnswer()
      + (trySec ? '<figcaption><a class="more" href="#' + trySec.slug + '"><span>' + ctx.inl(trySec.title) + '</span>' + icon.arrow() + '</a></figcaption>' : '')
      + '</figure>';
  }
  html += '</div></section>';

  let n = 0;
  for (const s of S.sections) {
    n++;
    const head = sectionHead(ctx, s, n);
    const ps = s.blocks.filter((b) => b.type === 'p');
    const embeds = s.blocks.filter((b) => b.type === 'marker' && b.kind === 'embed');
    const ul = s.blocks.find((b) => b.type === 'ul');
    if (s === trySec) {
      html += '<section class="sec sec--try"><div class="wrap">' + head
        + ps.map((p) => '<p class="sec-lede">' + ctx.inl(p.lines.join(' ')) + '</p>').join('')
        + '<div class="try-grid">' + embeds.map((b) => slot(ctx, b, { caption: true })).join('') + '</div></div></section>';
    } else if (ps.length > 2 && ps.every((p) => /^\*\*\d+\.\s/.test(p.lines[0]))) {
      const items = ps.map((p) => {
        const m = /^\*\*(\d+)\.\s+(.+?)\*\*\s*(?:\*\((.+?)\)\*)?$/.exec(p.lines[0]);
        const body = p.lines.slice(1).join(' ');
        if (!m) return '<li><p>' + ctx.inl(p.lines.join(' ')) + '</p></li>';
        return '<li class="diff"><span class="diff-no" aria-hidden="true">' + m[1] + '</span><div><h3>' + ctx.inl(m[2]) + '</h3>'
          + (m[3] ? '<p class="chip chip--next">' + ctx.inl(m[3]) + '</p>' : '')
          + '<p>' + ctx.inl(body) + '</p></div></li>';
      }).join('');
      html += '<section class="sec sec--diff"><div class="wrap">' + head + '<ol class="diffs">' + items + '</ol></div></section>';
    } else if (ul && ul.items.every((it) => /^\*\*\[/.test(it))) {
      const anchor = s.blocks.find((b) => b.type === 'anchor');
      const cards = ul.items.map((it) => {
        const m = /^\*\*\[([^\]]+)\]\(([^)\s]+)\)\*\*\s*-\s*(.*)$/.exec(it);
        const door = m[2].replace(/\//g, '');
        return '<li class="door-card door--' + door + '"><span class="door-ico">' + (icon[door] ? icon[door]() : '') + '</span>'
          + '<h3>' + ctx.link(m[2], ctx.inl(m[1]), 'door-link') + '</h3><p>' + ctx.inl(m[3]) + '</p>'
          + '<span class="door-go" aria-hidden="true">' + icon.arrow() + '</span></li>';
      }).join('');
      html += '<section class="sec sec--doors"' + (anchor ? ' id="' + anchor.id + '"' : '') + '><div class="wrap">' + head + '<ul class="door-cards">' + cards + '</ul></div></section>';
    } else if (embeds.length === 1 && ps.length >= 2) {
      const entry = (p, feature) => {
        const last = p.lines[p.lines.length - 1];
        const hasLink = p.lines.length > 1 && LINK_ONLY.test(last);
        const ls = leadSplit((hasLink ? p.lines.slice(0, -1) : p.lines).join(' '));
        return '<article class="shelf-item' + (feature ? ' shelf-item--feature' : '') + '">'
          + (feature ? slot(ctx, embeds[0]) : '')
          + '<div class="shelf-text"><h3>' + ctx.inl(ls.lead.replace(/\.$/, '')) + '</h3><p>' + ctx.inl(ls.rest) + '</p>'
          + (hasLink ? '<p class="more-line">' + more(ctx, eachLink(last)[0]) + '</p>' : '') + '</div></article>';
      };
      html += '<section class="sec sec--shelf"><div class="wrap">' + head + '<div class="shelf">' + entry(ps[0], true)
        + '<div class="shelf-side">' + ps.slice(1).map((p) => entry(p, false)).join('') + '</div></div></div></section>';
    } else if (/^how-it/.test(s.slug) && ps.length) {
      const p = ps[0];
      const last = p.lines[p.lines.length - 1];
      const hasLink = p.lines.length > 1 && LINK_ONLY.test(last);
      const sents = sentences((hasLink ? p.lines.slice(0, -1) : p.lines).join(' '));
      html += '<section class="sec sec--made"><div class="wrap made">' + head
        + '<p class="made-quote">' + ctx.inl(sents[0]) + '</p><div class="made-body"><p>' + ctx.inl(sents.slice(1).join(' ')) + '</p>'
        + (hasLink ? '<p class="actions">' + btn(ctx, eachLink(last)[0], 'btn--sun') + '</p>' : '') + '</div></div></section>';
    } else if (/promise/.test(s.slug) && ps.length) {
      const sents = sentences(ps[0].lines.join(' '));
      html += '<section class="sec sec--promise"><div class="wrap promise"><h2 class="promise-label" id="' + s.slug + '">' + ctx.inl(s.title) + '</h2>'
        + '<p class="promise-text">' + sents.map((t, i) => '<span class="beat' + (i === 0 ? ' beat--first' : '') + '">' + ctx.inl(t) + '</span>').join(' ') + '</p>'
        + quillFull({ held: true, cls: 'promise-quill' }) + '</div></section>';
    } else {
      html += '<section class="sec"><div class="wrap">' + head + '<div class="prose">' + prose(ctx, s.blocks) + '</div></div></section>';
    }
  }
  return { html, cls: 'page-home' };
}

// Footer lines live at the end of home.md, after the horizontal rule.
function readFooter(homeDoc) {
  const S = splitSections(homeDoc.blocks);
  const out = { links: [], credit: '' };
  for (const b of S.tail) {
    if (b.type !== 'p') continue;
    for (const line of b.lines) {
      if (/^Footer:/.test(line)) out.links = eachLink(line);
      else if (line && !out.credit) out.credit = line;
    }
  }
  return out;
}

// ------------------------------------------------------ door-style pages --
const CTA_SLUGS = /^(one-thing-to-do|start-now|want-to-build-with-it|contact|try-it)$/;

function renderArticle(doc, ctx) {
  const page = ctx.page;
  const S = splitSections(doc.blocks);
  const doorLists = resolveDoorLists(page, doc.blocks);
  const kind = page.kind; // door | read | course | post | plain
  const eyebrow = page.eyebrow ? '<p class="eyebrow">' + (page.door && icon[page.door] && kind === 'door' ? icon[page.door]() : '') + '<span>' + esc(page.eyebrow) + '</span></p>' : '';

  // Intro: first plain paragraph is the lede; an embed in the intro sits in the hero.
  let lede = '';
  const rest = [];
  let heroSlot = '';
  for (const b of S.intro) {
    const src = b.type === 'p' ? b.lines.join(' ') : '';
    if (b.type === 'p' && !lede && !LINKS_ONLY.test(src) && !/^\*[^*]+\*$/.test(src)) lede = '<p class="lede">' + ctx.inl(src) + '</p>';
    else if (b.type === 'marker' && b.kind === 'embed' && kind === 'course' && !heroSlot) heroSlot = slot(ctx, b);
    else rest.push(b);
  }
  const meta = kind === 'post' ? postMeta(page) : '';
  let html = '<section class="hero hero--' + kind + '"><div class="wrap' + (heroSlot ? ' hero-grid' : '') + '">'
    + '<div class="hero-copy">' + eyebrow + headline(ctx, S.h1) + meta + lede + (rest.length ? '<div class="hero-rest">' + prose(ctx, rest) + '</div>' : '') + '</div>'
    + (heroSlot ? '<div class="hero-art hero-art--slot">' + heroSlot + '</div>' : '')
    + '</div></section>';

  let n = 0;
  for (const s of S.sections) {
    n++;
    const lists = s.blocks.filter((b) => doorLists.has(b)).map((b) => doorLists.get(b));
    const status = lists.length ? lists[0].status : '';
    let cls = 'sec';
    let inner;
    if (status === 'shipped') {
      cls += ' sec--today';
      inner = sectionHead(ctx, s, n) + '<div class="prose prose--wide">' + prose(ctx, s.blocks, { doorLists }) + '</div>';
    } else if (status === 'coming') {
      cls += ' sec--soon';
      inner = sectionHead(ctx, s, n) + '<div class="prose prose--wide">' + prose(ctx, s.blocks, { doorLists }) + '</div>';
    } else if (CTA_SLUGS.test(s.slug)) {
      cls += ' sec--cta';
      inner = '<div class="cta"><div class="cta-copy"><h2 id="' + s.slug + '">' + ctx.inl(s.title) + '</h2>' + prose(ctx, s.blocks, { cta: true }) + '</div>'
        + quillFull({ held: true, cls: 'cta-quill' }) + '</div>';
    } else {
      inner = sectionHead(ctx, s, n) + '<div class="prose">' + prose(ctx, s.blocks, { doorLists }) + '</div>';
    }
    html += '<section class="' + cls + '"><div class="wrap">' + inner + '</div></section>';
  }
  return { html, cls: 'page-' + kind + (page.door ? ' door--' + page.door : '') };
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const niceDate = (d) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? +m[3] + ' ' + MONTHS[+m[2] - 1] + ' ' + m[1] : 'Draft'; };
const tagChips = (tags) => (tags || []).map((t) => '<span class="chip door--' + esc(t) + '">' + esc(t) + '</span>').join('');
const postMeta = (page) => '<p class="post-meta"><time' + (/^\d{4}-/.test(page.fm.date || '') ? ' datetime="' + page.fm.date + '"' : '') + '>' + niceDate(page.fm.date) + '</time>' + tagChips(page.fm.tags) + '</p>';

function renderBlogIndex(doc, ctx, posts) {
  const S = splitSections(doc.blocks);
  let intro = '';
  let after = '';
  let seenList = false;
  for (const b of S.intro) {
    if (b.type === 'marker' && b.kind === 'list') { seenList = true; continue; }
    if (b.type === 'ul' && seenList) continue; // hand-written list: replaced by the real one
    if (b.type === 'p') (seenList ? (after += '<p class="after-list">' + ctx.inl(b.lines.join(' ')) + '</p>') : (intro += '<p class="lede">' + ctx.inl(b.lines.join(' ')) + '</p>'));
  }
  const list = posts.length
    ? '<ol class="posts">' + posts.map((p) => '<li class="post-row"><p class="post-meta"><time datetime="' + p.fm.date + '">' + niceDate(p.fm.date) + '</time>' + tagChips(p.fm.tags) + '</p>'
      + '<h2>' + ctx.link(p.path, ctx.inl(p.fm.title), 'post-link') + '</h2><p>' + esc(p.og.description) + '</p></li>').join('') + '</ol>'
    : '<p class="posts-empty">' + esc(CFG.labels.noPosts) + '</p>';
  const html = '<section class="hero hero--read"><div class="wrap"><div class="hero-copy"><p class="eyebrow"><span>' + esc(CFG.eyebrows.blog) + '</span></p>'
    + headline(ctx, S.h1) + intro + '</div></div></section>'
    + '<section class="sec sec--posts"><div class="wrap"><div class="prose">' + list + after
    + '<p class="more-line"><a class="more" href="/blog/rss.xml"><span>RSS feed</span>' + icon.arrow() + '</a></p></div></div></section>';
  return { html, cls: 'page-read page-blog' };
}

function render404(doc, ctx) {
  const S = splitSections(doc.blocks);
  const html = '<section class="hero hero--404"><div class="wrap lost">' + quillFull({ cls: 'lost-quill' })
    + '<div class="hero-copy"><p class="eyebrow"><span>' + esc(CFG.eyebrows['404']) + '</span></p>' + headline(ctx, S.h1)
    + '<div class="prose">' + prose(ctx, S.intro) + '</div>'
    + '<p class="actions">' + ctx.link(APP, '<span>Open the app</span>' + icon.arrow(), 'btn') + ctx.link('/', '<span>Home page</span>' + icon.arrow(), 'btn btn--ghost') + '</p>'
    + '</div></div></section>';
  return { html, cls: 'page-404' };
}

// ---------------------------------------------------------------- layout --
function layout(page, body, ctx, footer) {
  const og = page.og;
  const url = CFG.siteUrl + page.path;
  const title = page.id === 'home' || /CoAuthor/.test(og.title) ? og.title : og.title + ' | ' + CFG.siteName;
  const img = CFG.siteUrl + CFG.ogImage;
  const t = (s) => smart(esc(s)); // smart() leaves no raw double quote behind
  const nav = CFG.nav.map((n) => '<a href="' + n.href + '"' + (page.path.startsWith(n.href) ? ' aria-current="page"' : '') + ' class="door--' + n.door + '">' + esc(n.label) + '</a>').join('');
  const head = [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>' + smart(esc(title)) + '</title>',
    '<meta name="description" content="' + t(og.description) + '">',
    page.preview || page.id === '404' ? '<meta name="robots" content="noindex">' : '<link rel="canonical" href="' + url + '">',
    '<meta property="og:type" content="' + (page.kind === 'post' ? 'article' : 'website') + '">',
    '<meta property="og:site_name" content="' + CFG.siteName + '">',
    '<meta property="og:title" content="' + t(og.title) + '">',
    '<meta property="og:description" content="' + t(og.description) + '">',
    '<meta property="og:url" content="' + url + '">',
    '<meta property="og:image" content="' + img + '">',
    '<meta property="og:image:type" content="image/jpeg">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt" content="' + t(CFG.ogImageAlt) + '">',
    '<meta property="og:locale" content="en_IN">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="' + t(og.title) + '">',
    '<meta name="twitter:description" content="' + t(og.description) + '">',
    '<meta name="twitter:image" content="' + img + '">',
    '<meta name="theme-color" content="' + cssToken('paper') + '" media="(prefers-color-scheme: light)">',
    '<meta name="theme-color" content="' + cssToken('paper', true) + '" media="(prefers-color-scheme: dark)">',
    '<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">',
    '<link rel="alternate" type="application/rss+xml" title="CoAuthor blog" href="/blog/rss.xml">',
    '<link rel="preload" href="/assets/fonts/SourceSerif4-latin.woff2" as="font" type="font/woff2" crossorigin>',
    '<link rel="preload" href="/assets/fonts/Nunito-latin.woff2" as="font" type="font/woff2" crossorigin>',
    '<link rel="stylesheet" href="/assets/site.css?v=' + V.css + '">',
    ctx.hasCast ? '<link rel="stylesheet" href="/contribute/guide/assets/asciinema-player.css">' : '',
    ctx.hasCast ? '<script src="/contribute/guide/assets/asciinema-player.min.js" defer></script>' : '',
    (ctx.hasEmbed || ctx.hasCode || ctx.hasCast) ? '<script src="/assets/site.js?v=' + V.js + '" defer></script>' : '',
    '</head>',
  ].filter(Boolean).join('\n');

  const logo = '<a class="logo" href="/" aria-label="CoAuthor home">' + logoMark() + '<span class="logo-word">Co<b>Author</b></span></a>';
  const header = '<a class="skip" href="#main">' + esc(CFG.labels.skip) + '</a>'
    + (page.preview ? '<p class="preview-bar">Draft preview. Not part of the public site.</p>' : '')
    + '<header class="mast"><div class="wrap mast-row">' + logo
    + '<nav class="mast-nav" aria-label="Main">' + nav + '</nav>'
    + ctx.link(CFG.navAction.href, '<span>' + esc(CFG.navAction.label) + '</span>', 'btn btn--small mast-cta')
    + '</div></header>';

  const fLinks = footer.links.map((l) => '<li>' + ctx.link(l.href, ctx.inl(l.text)) + '</li>').join('');
  const fDoors = CFG.nav.map((n) => '<li><a href="' + n.href + '">' + esc(n.label) + '</a></li>').join('');
  const foot = '<footer class="foot"><div class="wrap foot-grid">'
    + '<div class="foot-brand">' + logo + '<p class="foot-credit">' + ctx.inl(footer.credit) + '</p></div>'
    + '<details class="foot-group" open><summary class="foot-head">Explore CoAuthor</summary><ul class="foot-links">' + fDoors + '</ul></details>'
    + '<details class="foot-group" open><summary class="foot-head">More &amp; Community</summary><ul class="foot-links">' + fLinks + '</ul></details>'
    + '</div></footer>'
    + '<script>(()=>{const m=matchMedia("(max-width:719px)"),s=()=>document.querySelectorAll(".foot-group").forEach(d=>{d.open=!m.matches});s();m.addEventListener("change",s);})();</script>';

  const loader = ctx.hasEmbed ? '<template id="quill-loader">' + quillLoader() + '</template>' : '';
  return head + '\n<body class="' + body.cls + '">\n' + header + '\n<main id="main">\n' + body.html + '\n</main>\n' + foot + loader + '\n</body>\n</html>\n';
}

// ------------------------------------------------------------------ main --
function load(rel) {
  const priv = path.join(PRIVATE_BLOG, path.basename(rel));
  const file = rel.startsWith('blog/') && !fs.existsSync(path.join(CONTENT, rel)) && fs.existsSync(priv) ? priv : path.join(CONTENT, rel);
  const { fm, body } = parseFrontMatter(fs.readFileSync(file, 'utf8'));
  return { rel, fm, blocks: parseBlocks(body) };
}
function cleanGenerated() {
  // Remove what an earlier build wrote (the list is kept in .build-manifest),
  // so a renamed page or a post turned back into a draft does not linger.
  const mf = path.join(ROOT, '.build-manifest');
  if (fs.existsSync(mf)) {
    for (const rel of fs.readFileSync(mf, 'utf8').split('\n').filter(Boolean)) {
      const abs = path.join(ROOT, rel);
      if (abs.startsWith(ROOT + path.sep) && fs.existsSync(abs) && !/^(content|tools|assets\/(fonts|img|site\.))/.test(rel)) fs.rmSync(abs);
    }
  }
  fs.rmSync(path.join(ROOT, '_preview'), { recursive: true, force: true });
}

function main() {
  cleanGenerated();
  const home = load('home.md');
  const footer = readFooter(home);
  const files = fs.readdirSync(CONTENT).filter((f) => f.endsWith('.md') && f !== 'FACTS-TO-VERIFY.md')
    .concat(fs.readdirSync(path.join(CONTENT, 'courses')).filter((f) => f.endsWith('.md')).map((f) => 'courses/' + f))
    .concat([...new Set([
      ...fs.readdirSync(path.join(CONTENT, 'blog')),
      ...(DRAFTS && fs.existsSync(PRIVATE_BLOG) ? fs.readdirSync(PRIVATE_BLOG) : []),
    ])].filter((f) => f.endsWith('.md')).map((f) => 'blog/' + f));

  const pages = files.map((rel) => {
    const doc = load(rel);
    const fm = doc.fm;
    const isPost = rel.startsWith('blog/') && rel !== 'blog/index.md';
    const id = isPost ? fm.slug : fm.page;
    if (!fm.path) { fail(rel + ': front matter has no path'); return null; }
    const og = OG[fm.og];
    if (!og) { fail(rel + ': og.json has no entry "' + fm.og + '"'); return null; }
    const kind = isPost ? 'post' : id === 'home' ? 'home' : id === '404' ? '404' : id === 'blog' ? 'blog'
      : rel.startsWith('courses/') ? 'course' : ['learn', 'parents', 'teach', 'contribute', 'partners'].includes(id) ? 'door' : 'read';
    const draft = fm.draft === true;
    if (isPost && !draft && !/^\d{4}-\d{2}-\d{2}$/.test(fm.date || '')) fail(rel + ': a published post needs date: YYYY-MM-DD');
    return {
      id, rel, doc, fm, og, kind, draft, path: fm.path, preview: false,
      door: kind === 'door' ? id : (fm.door || ''),
      eyebrow: isPost ? '' : (CFG.eyebrows[id] || ''),
    };
  }).filter(Boolean);

  const posts = pages.filter((p) => p.kind === 'post' && !p.draft).sort((a, b) => String(b.fm.date).localeCompare(String(a.fm.date)));
  const drafts = pages.filter((p) => p.kind === 'post' && p.draft);

  const renderPage = (page) => {
    resetQuillIds();
    const ctx = makeCtx(page);
    let body;
    if (page.kind === 'home') body = renderHome(page.doc, ctx);
    else if (page.kind === 'blog') body = renderBlogIndex(page.doc, ctx, posts);
    else if (page.kind === '404') body = render404(page.doc, ctx);
    else body = renderArticle(page.doc, ctx);
    return layout(page, body, ctx, footer);
  };

  for (const page of pages) {
    if (page.draft) continue;
    write(outFile(page.path), renderPage(page));
  }
  if (DRAFTS) {
    for (const page of drafts) {
      const p = { ...page, preview: true };
      write('_preview' + '/' + outFile(page.path), renderPage(p));
    }
  }

  // RSS (valid even with no posts yet).
  const rssItems = posts.map((p) => '<item><title>' + esc(p.fm.title) + '</title><link>' + CFG.siteUrl + p.path + '</link><guid>' + CFG.siteUrl + p.path + '</guid>'
    + '<pubDate>' + new Date(p.fm.date + 'T06:30:00Z').toUTCString() + '</pubDate><description>' + esc(p.og.description) + '</description></item>').join('\n');
  write('blog/rss.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>\n<title>CoAuthor blog</title>\n<link>' + CFG.siteUrl + '/blog/</link>\n'
    + '<atom:link href="' + CFG.siteUrl + '/blog/rss.xml" rel="self" type="application/rss+xml"/>\n<description>' + esc(OG.blog.description) + '</description>\n<language>en-in</language>\n' + rssItems + '\n</channel></rss>\n');

  const publicPages = pages.filter((p) => !p.draft && p.id !== '404');
  write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + publicPages.map((p) => '<url><loc>' + CFG.siteUrl + p.path + '</loc></url>').join('\n') + '\n</urlset>\n');
  write('robots.txt', 'User-agent: *\nDisallow: /content/\nDisallow: /tools/\nDisallow: /_preview/\nSitemap: ' + CFG.siteUrl + '/sitemap.xml\n');
  write('.nojekyll', '');
  write('assets/favicon.svg', faviconSvg({
    tile: cssToken('sun'), ring: cssToken('sun-soft'), body: cssToken('quill-body-mid'), hi: cssToken('quill-body-hi'),
    belly: cssToken('quill-belly'), iris: cssToken('quill-iris'), scarf: cssToken('quill-scarf'), beak: cssToken('quill-beak'),
  }) + '\n');

  // README: refresh the placeholder table between its two markers.
  const names = [...new Set([...Object.keys(CFG.links || {}), ...placeholders.keys()])].sort();
  const rows = names.map((n) => '| ' + n + ' | ' + ((CFG.links || {})[n] || 'NOT SET') + ' | ' + ([...(placeholders.get(n) || [])].join(' ') || (drafts.length ? 'drafts only' : '-')) + ' |').join('\n');
  const readmePath = path.join(ROOT, 'README.md');
  if (fs.existsSync(readmePath)) {
    const r = fs.readFileSync(readmePath, 'utf8');
    const next = r.replace(/(<!-- placeholders:start -->)[\s\S]*?(<!-- placeholders:end -->)/, '$1\n| Placeholder | Value in site.config.json | Used on |\n|---|---|---|\n' + rows + '\n$2');
    if (next !== r) fs.writeFileSync(readmePath, next);
  }

  // Colour rule: no colour literal outside the token block of site.css.
  // (theme-color and favicon.svg are filled in from those tokens above.)
  const LITERAL = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/;
  const tokenEnd = CSS.indexOf('/* === end of tokens === */');
  if (tokenEnd < 0) fail('assets/site.css: the "end of tokens" line is missing');
  else if (LITERAL.test(CSS.slice(tokenEnd).replace(/url\(#[^)]*\)/g, ''))) fail('assets/site.css: colour literal below the token block');
  for (const rel of written.filter((f) => f.endsWith('.html'))) {
    const h = fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/<meta name="theme-color"[^>]*>/g, '').replace(/(href|data-src|url\()="?[^"\s)]*/g, '').replace(/&#\d+;/g, '');
    if (LITERAL.test(h)) fail(rel + ': colour literal in built HTML');
  }

  fs.writeFileSync(path.join(ROOT, '.build-manifest'), written.filter((f) => !f.startsWith('_preview')).join('\n') + '\n');

  const unset = [...placeholders.keys()].filter((n) => !(CFG.links || {})[n]).sort();
  for (const w of warnings) console.log('note: ' + w);
  console.log('pages: ' + written.filter((f) => f.endsWith('.html')).length + ' html, posts: ' + posts.length + ' public, ' + drafts.length + ' draft' + (DRAFTS ? ' (built into _preview/)' : ' (not built)'));
  console.log('placeholders not set (' + unset.length + '): ' + (unset.join(', ') || 'none'));
  if (STRICT && unset.length) fail('--strict: ' + unset.length + ' link placeholder(s) not set in site.config.json');
  if (errors.length) { for (const e of errors) console.error('ERROR: ' + e); process.exit(1); }
  console.log('build ok');
}

main();
