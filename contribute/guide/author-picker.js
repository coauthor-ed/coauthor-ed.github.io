/* Author-only focus-box & timestamp picker.
   Loaded ONLY on localhost / private LAN when ?edit=1 is in the URL.
   DO NOT copy this file into the published site! */
(() => {
  const api = window.__COAUTHOR_GUIDE_API;
  if (!api) return;

  const style = document.createElement("style");
  style.textContent = `
    .apick-bar {
      position: fixed;
      right: 14px;
      bottom: 66px;
      z-index: 90;
      width: min(390px, calc(100vw - 28px));
      background: #17192b;
      color: #f4f3ee;
      border: 1.5px solid #ffd25e;
      border-radius: 12px;
      padding: 0.68rem 0.8rem;
      box-shadow: 0 16px 40px rgb(0 0 0 / 0.45);
      font: 12.5px/1.4 "Nunito", system-ui, sans-serif;
      display: grid;
      gap: 0.52rem;
    }
    .apick-bar.is-min { width: auto; }
    .apick-head { display: flex; align-items: center; justify-content: space-between; gap: 0.6rem; }
    .apick-title { font-weight: 800; color: #ffd25e; font-size: 0.78rem; letter-spacing: 0.03em; }
    .apick-row { display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap; }
    .apick-btn {
      border: 1px solid rgb(255 255 255 / 0.24);
      background: rgb(255 255 255 / 0.09);
      color: #fff;
      border-radius: 7px;
      padding: 0.24rem 0.56rem;
      font: inherit;
      font-weight: 800;
      cursor: pointer;
    }
    .apick-btn:hover { background: rgb(255 255 255 / 0.18); }
    .apick-btn.is-on { background: #ffd25e; color: #1b1c40; border-color: #ffd25e; }
    .apick-btn.is-ok { background: #2f7a4a; color: #fff; border-color: #2f7a4a; }
    .apick-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.35rem; }
    .apick-field { display: grid; gap: 2px; font-size: 0.7rem; color: #a9add0; }
    .apick-field input, .apick-label-in {
      width: 100%;
      background: #0d0f1d;
      color: #fff;
      border: 1px solid rgb(255 255 255 / 0.18);
      border-radius: 6px;
      padding: 0.22rem 0.38rem;
      font: 12px "Cascadia Mono", ui-monospace, monospace;
    }
    .apick-code {
      margin: 0;
      background: #0b0c18;
      border: 1px solid rgb(255 255 255 / 0.12);
      border-radius: 7px;
      padding: 0.45rem 0.55rem;
      font: 11.5px/1.4 "Cascadia Mono", ui-monospace, monospace;
      color: #cfe6ff;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .apick-canvas {
      position: fixed;
      z-index: 85;
      cursor: crosshair;
      display: none;
      background: rgb(255 210 94 / 0.04);
      outline: 2px dashed #ffd25e;
      outline-offset: -2px;
    }
    .apick-canvas.is-on { display: block; }
  `;
  document.head.appendChild(style);

  const canvas = document.createElement("div");
  canvas.className = "apick-canvas";
  document.body.appendChild(canvas);

  const bar = document.createElement("div");
  bar.className = "apick-bar";
  bar.innerHTML = `
    <div class="apick-head">
      <span class="apick-title">AUTHOR PICKER (?edit=1)</span>
      <div style="display:inline-flex;align-items:center;gap:0.45rem">
        <span id="apickTime" style="font-family:monospace;color:#84dba2;font-weight:700"></span>
        <button class="apick-btn" type="button" id="apickMin" style="padding:0.1rem 0.48rem" title="Minimize/expand">&minus;</button>
      </div>
    </div>
    <div id="apickBody" style="display:grid;gap:0.52rem">
      <div class="apick-row">
        <button class="apick-btn" type="button" id="apickDraw">Draw Focus Box</button>
        <button class="apick-btn" type="button" id="apickGrabT" style="display:none">Grab t</button>
        <button class="apick-btn" type="button" id="apickCopy">Copy focus</button>
        <button class="apick-btn" type="button" id="apickCopyChap" style="display:none">Copy chapter</button>
      </div>
      <div class="apick-grid">
        <label class="apick-field">x %<input type="number" id="apX" min="0" max="100" step="1"></label>
        <label class="apick-field">y %<input type="number" id="apY" min="0" max="100" step="1"></label>
        <label class="apick-field">w %<input type="number" id="apW" min="1" max="100" step="1"></label>
        <label class="apick-field">h %<input type="number" id="apH" min="1" max="100" step="1"></label>
      </div>
      <input class="apick-label-in" type="text" id="apLabel" placeholder="Spotlight callout label...">
      <pre class="apick-code" id="apCode"></pre>
    </div>
  `;
  document.body.appendChild(bar);

  const minBtn      = document.getElementById("apickMin");
  const bodyEl      = document.getElementById("apickBody");
  const drawBtn     = document.getElementById("apickDraw");
  const grabTBtn    = document.getElementById("apickGrabT");
  const copyBtn     = document.getElementById("apickCopy");
  const copyChapBtn = document.getElementById("apickCopyChap");
  const timeEl      = document.getElementById("apickTime");
  const inX         = document.getElementById("apX");
  const inY         = document.getElementById("apY");
  const inW         = document.getElementById("apW");
  const inH         = document.getElementById("apH");
  const inLabel     = document.getElementById("apLabel");
  const codeEl      = document.getElementById("apCode");

  let drawingMode = false;
  let minimized = false;
  let rect = { x: 10, y: 10, w: 40, h: 20, label: "" };
  let grabbedT = 0;

  minBtn.onclick = () => {
    minimized = !minimized;
    bodyEl.style.display = minimized ? "none" : "grid";
    bar.classList.toggle("is-min", minimized);
    minBtn.textContent = minimized ? "+" : "\u2212";
  };

  function focusSnippet() {
    const lbl = inLabel.value.trim();
    const parts = [`x: ${rect.x}`, `y: ${rect.y}`, `w: ${rect.w}`, `h: ${rect.h}`];
    if (lbl) parts.push(`label: ${JSON.stringify(lbl)}`);
    return `focus: { ${parts.join(", ")} }`;
  }

  function chapterSnippet() {
    const t = Math.round(grabbedT * 10) / 10;
    const end = Math.round((t + 15) * 10) / 10;
    return `{\n  t: ${t}, end: ${end},\n  title: "Chapter title",\n  body: "Explain what happens here.",\n  ${focusSnippet()}\n}`;
  }

  function syncUI(pushToStage = true) {
    inX.value = rect.x;
    inY.value = rect.y;
    inW.value = rect.w;
    inH.value = rect.h;
    codeEl.textContent = focusSnippet();
    if (pushToStage) {
      api.previewFocus({ x: rect.x, y: rect.y, w: rect.w, h: rect.h, label: inLabel.value.trim() });
    }
  }

  function syncCanvasPos() {
    if (!drawingMode) { canvas.classList.remove("is-on"); return; }
    const r = api.getActiveMediaRect();
    if (!r) { canvas.classList.remove("is-on"); return; }
    canvas.style.left   = r.left + "px";
    canvas.style.top    = r.top + "px";
    canvas.style.width  = r.width + "px";
    canvas.style.height = r.height + "px";
    canvas.classList.add("is-on");
  }

  function loadFromBeat() {
    const b = api.getBeat();
    const cur = api.getCurrentFocus();
    if (cur) {
      rect = { x: Math.round(cur.x), y: Math.round(cur.y), w: Math.round(cur.w), h: Math.round(cur.h), label: cur.label || "" };
    } else {
      rect = { x: 10, y: 15, w: 50, h: 20, label: "" };
    }
    inLabel.value = rect.label || "";
    const isTimed = b && (b.media.kind === "cast" || b.media.kind === "video");
    grabTBtn.style.display    = isTimed ? "" : "none";
    copyChapBtn.style.display = isTimed ? "" : "none";
    if (!isTimed) timeEl.textContent = `Beat ${api.getIndex() + 1}`;
    syncUI(false);
    syncCanvasPos();
  }

  let dragStart = null;
  canvas.addEventListener("pointerdown", e => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    canvas.setPointerCapture(e.pointerId);
    dragStart = {
      px: Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)),
      py: Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100))
    };
  });

  canvas.addEventListener("pointermove", e => {
    if (!dragStart) return;
    const r = canvas.getBoundingClientRect();
    const cx = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
    const cy = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
    rect.x = Math.round(Math.min(dragStart.px, cx));
    rect.y = Math.round(Math.min(dragStart.py, cy));
    rect.w = Math.max(2, Math.round(Math.abs(cx - dragStart.px)));
    rect.h = Math.max(2, Math.round(Math.abs(cy - dragStart.py)));
    syncUI(true);
  });
  canvas.addEventListener("pointerup", () => { dragStart = null; });

  [inX, inY, inW, inH, inLabel].forEach(el => {
    el.addEventListener("input", () => {
      rect.x = Math.max(0, Math.min(100, Number(inX.value) || 0));
      rect.y = Math.max(0, Math.min(100, Number(inY.value) || 0));
      rect.w = Math.max(1, Math.min(100, Number(inW.value) || 1));
      rect.h = Math.max(1, Math.min(100, Number(inH.value) || 1));
      syncUI(true);
    });
  });

  drawBtn.onclick = () => {
    drawingMode = !drawingMode;
    drawBtn.classList.toggle("is-on", drawingMode);
    drawBtn.textContent = drawingMode ? "Drawing ON (drag stage)" : "Draw Focus Box";
    syncCanvasPos();
  };

  async function flashCopy(btn, text) {
    const old = btn.textContent;
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = "Copied!";
      btn.classList.add("is-ok");
      setTimeout(() => { btn.textContent = old; btn.classList.remove("is-ok"); }, 1200);
    } catch {
      btn.textContent = "Copy failed";
      setTimeout(() => { btn.textContent = old; }, 1200);
    }
  }

  copyBtn.onclick = () => flashCopy(copyBtn, focusSnippet());
  copyChapBtn.onclick = async () => {
    const t = await api.getCurrentMediaTime();
    if (typeof t === "number") grabbedT = t;
    flashCopy(copyChapBtn, chapterSnippet());
  };
  grabTBtn.onclick = async () => {
    const t = await api.getCurrentMediaTime();
    if (typeof t === "number") {
      grabbedT = Math.round(t * 10) / 10;
      flashCopy(grabTBtn, `t: ${grabbedT}`);
    }
  };

  setInterval(async () => {
    syncCanvasPos();
    const b = api.getBeat();
    if (b && (b.media.kind === "cast" || b.media.kind === "video")) {
      const t = await api.getCurrentMediaTime();
      if (typeof t === "number" && !Number.isNaN(t)) {
        grabbedT = t;
        timeEl.textContent = `Beat ${api.getIndex() + 1} \u00b7 t=${t.toFixed(1)}s`;
      }
    }
  }, 250);

  api.onBeatChange(loadFromBeat);
  loadFromBeat();
})();
