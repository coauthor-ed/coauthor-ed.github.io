// Tiny Markdown reader for the org site. Zero deps.
// Handles exactly what content/ uses: front matter, # headings, paragraphs,
// - and 1. lists, **bold**, *italic*, [links](url), ---, HTML comments
// (builder markers) and the odd raw <a id="x"></a> anchor.

export function parseFrontMatter(src) {
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(src);
  if (!m) return { fm: {}, body: src };
  const fm = {};
  for (const line of m[1].split('\n')) {
    const k = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
    if (!k) continue;
    let v = k[2].trim();
    if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean);
    else if (v === 'true') v = true;
    else if (v === 'false') v = false;
    fm[k[1]] = v;
  }
  return { fm, body: src.slice(m[0].length) };
}

const MARKER = /^<!--\s*([a-z]+):\s*([\s\S]*?)\s*-->$/;

/** Markdown text -> flat list of blocks. */
export function parseBlocks(body) {
  const lines = body.replace(/\r/g, '').split('\n');
  const blocks = [];
  let para = null;
  let list = null;
  let fence = null;
  const flush = () => {
    if (para) { blocks.push({ type: 'p', lines: para }); para = null; }
    if (list) { blocks.push(list); list = null; }
  };
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (fence) {
      if (/^```/.test(line.trim())) {
        blocks.push({ type: 'code', lang: fence.lang, text: fence.lines.join('\n') });
        fence = null;
      } else {
        fence.lines.push(raw.replace(/\r$/, ''));
      }
      continue;
    }
    const fmStart = /^```([\w-]*)\s*$/.exec(line.trim());
    if (fmStart) { flush(); fence = { lang: fmStart[1] || 'bash', lines: [] }; continue; }
    if (!line.trim()) { flush(); continue; }
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) { flush(); blocks.push({ type: 'h', level: h[1].length, text: h[2].trim() }); continue; }
    if (/^---+$/.test(line)) { flush(); blocks.push({ type: 'hr' }); continue; }
    const mk = MARKER.exec(line.trim());
    if (mk) {
      flush();
      const [head, ...rest] = mk[2].split(/\s+--\s+/);
      blocks.push({ type: 'marker', kind: mk[1], arg: head.trim(), note: rest.join(' -- ').trim() });
      continue;
    }
    if (/^<a id="[\w-]+"><\/a>$/.test(line.trim())) {
      flush();
      blocks.push({ type: 'anchor', id: /id="([\w-]+)"/.exec(line)[1] });
      continue;
    }
    if (/^\|.+\|$/.test(line.trim())) {
      flush();
      const cells = line.trim().slice(1, -1).split('|').map((c) => c.trim());
      const prev = blocks[blocks.length - 1];
      if (/^[-:\s|]+$/.test(line.trim())) {
        if (prev && prev.type === 'table') prev.hasHeader = true;
        continue;
      }
      if (prev && prev.type === 'table') prev.rows.push(cells);
      else blocks.push({ type: 'table', hasHeader: false, rows: [cells] });
      continue;
    }
    const ul = /^\s*[-*]\s+(.*)$/.exec(line);
    const ol = /^\s*(\d+)\.\s+(.*)$/.exec(line);
    // A bold line that only starts with "1." is a paragraph, not a list
    // (see "What makes it different" on the home page).
    if (ul || (ol && !para) || (ol && para && !/^\*\*/.test(line))) {
      const kind = ul ? 'ul' : 'ol';
      if (para) { blocks.push({ type: 'p', lines: para }); para = null; }
      if (!list || list.type !== kind) { if (list) blocks.push(list); list = { type: kind, items: [] }; }
      list.items.push(ul ? ul[1] : ol[2]);
      continue;
    }
    if (list && /^\s{2,}\S/.test(raw)) { list.items[list.items.length - 1] += ' ' + line.trim(); continue; }
    if (list) { blocks.push(list); list = null; }
    (para || (para = [])).push(line.trim());
  }
  flush();
  return blocks;
}

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const escAttr = (s) => esc(s).replace(/"/g, '&quot;');

/** Straight quotes -> curly, as entities, so every built file stays ASCII. */
export function smart(s) {
  return s
    .replace(/(^|[\s(\[])"/g, '$1&ldquo;')
    .replace(/"/g, '&rdquo;')
    .replace(/(^|[\s(\[])'/g, '$1&lsquo;')
    .replace(/'/g, '&rsquo;')
    .replace(/ - /g, ' &ndash; ')
    .replace(/\.\.\./g, '&hellip;');
}

export const slugify = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * Inline Markdown -> HTML. ctx.link(href, innerHtml) returns the <a> markup
 * (the build resolves placeholders and marks app / external links there).
 * ctx.comment(text) may return markup for an inline HTML comment (preview
 * builds show "verify" notes); by default comments vanish.
 */
export function inline(src, ctx = {}) {
  const link = ctx.link || ((href, html) => '<a href="' + escAttr(href) + '">' + html + '</a>');
  const stash = [];
  const keep = (html) => { stash.push(html); return '\u0000' + (stash.length - 1) + '\u0000'; };
  let s = src.replace(/<!--([\s\S]*?)-->/g, (_, c) => keep(ctx.comment ? ctx.comment(c.trim()) : ''));
  s = s.replace(/`([^`]+)`/g, (_, c) => keep('<code>' + esc(c) + '</code>'));
  s = smart(esc(s));
  const fmt = (t) => t
    .replace(/\*\*([^*]+(?:\*(?!\*)[^*]+)*)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?!\w)/g, '$1<em>$2</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text, href) => keep(link(href.replace(/&amp;/g, '&'), fmt(text))));
  s = fmt(s);
  // eslint-disable-next-line no-control-regex
  let prev;
  do { prev = s; s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => stash[+i]); } while (s !== prev);
  return s.replace(/\s{2,}/g, ' ').trim();
}

/** Plain text of inline Markdown (for meta tags, RSS, alt text). */
export function plain(src) {
  return src.replace(/<!--[\s\S]*?-->/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*|\*/g, '').replace(/\s{2,}/g, ' ').trim();
}

/** Split blocks into { h1, intro[], sections[{ title, slug, blocks[] }], tail[] }.
 *  tail = whatever follows a horizontal rule (the home page footer lines). */
export function splitSections(blocks) {
  const out = { h1: '', intro: [], sections: [], tail: [] };
  let cur = null;
  let inTail = false;
  for (const b of blocks) {
    if (inTail) { out.tail.push(b); continue; }
    if (b.type === 'hr') { inTail = true; continue; }
    if (b.type === 'h' && b.level === 1 && !out.h1) { out.h1 = b.text; continue; }
    if (b.type === 'h' && b.level === 2) {
      cur = { title: b.text, slug: slugify(b.text), blocks: [] };
      out.sections.push(cur);
      continue;
    }
    (cur ? cur.blocks : out.intro).push(b);
  }
  return out;
}
