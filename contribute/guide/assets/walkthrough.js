/* CoAuthor Guided Walkthrough Engine (shared across all guide tracks) */
(() => {
  window.initCoAuthorWalkthrough = function initCoAuthorWalkthrough(config) {
    const { trackId, storeKey, chapters: CHAPTERS, beats: BEATS, osAware, aiContext } = config;

    /* ---------- State ---------- */
    let state = { index: 0, visited: {}, spotlight: true, os: "win" };
    try {
      const raw = JSON.parse(localStorage.getItem(storeKey) || "null");
      if (raw && typeof raw.index === "number") state = Object.assign(state, raw);
      const savedOs = localStorage.getItem("coauthor-guide-os");
      if (savedOs && ["win", "linux", "mac"].includes(savedOs)) state.os = savedOs;
    } catch {}
    state.index = Math.max(0, Math.min(BEATS.length - 1, state.index));
    state.visited[state.index] = true;
    function saveState() {
      try {
        localStorage.setItem(storeKey, JSON.stringify({
          index: state.index,
          visited: state.visited,
          spotlight: state.spotlight,
          total: BEATS.length
        }));
        localStorage.setItem("coauthor-guide-os", state.os);
      } catch {}
    }
    saveState();

    /* ---------- DOM ---------- */
    const scrubber   = document.getElementById("scrubber");
    const narrPane   = document.getElementById("narrPane");
    const kindDot    = document.getElementById("kindDot");
    const stageTitle = document.getElementById("stageTitle");
    const stageTools = document.getElementById("stageTools");
    const stageFoot  = document.getElementById("stageFootText");
    const stageHint  = document.getElementById("stageFootHint");
    const layerImage = document.getElementById("layerImage");
    const layerCast  = document.getElementById("layerCast");
    const layerVideo = document.getElementById("layerVideo");
    const layerDiag  = document.getElementById("layerDiagram");
    const defaultDiagramHtml = layerDiag ? layerDiag.innerHTML : "";
    const stageImg   = document.getElementById("stageImg");
    const shotCard   = document.getElementById("shotCard");
    const castMount  = document.getElementById("castMount");
    const castBarLbl = document.getElementById("castBarLabel");
    const castStatus = document.getElementById("castStatus");
    const stageVideo = document.getElementById("stageVideo");
    const spotLayer  = document.getElementById("spotLayer");
    const spotBox    = document.getElementById("spotBox");
    const spotTag    = document.getElementById("spotTag");
    const prevBtn    = document.getElementById("prevBtn");
    const nextBtn    = document.getElementById("nextBtn");
    const beatDots   = document.getElementById("beatDots");
    const beatCount  = document.getElementById("beatCounter");
    const learnBtn   = document.getElementById("learnBtn");
    const helpBtn    = document.getElementById("helpBtn");

    const beatListeners = [];
    const preloaded = new Set();

    function preloadNextImage(idx) {
      for (const k of [idx + 1, idx + 2]) {
        const b = BEATS[k];
        if (b && b.media.kind === "image" && !preloaded.has(b.media.src)) {
          preloaded.add(b.media.src);
          const im = new Image();
          im.src = b.media.src;
        }
      }
    }

    /* ---------- OS helper (for OS-neutral Authoring track) ---------- */
    const OS_NAMES = { win: "Windows (WSL2)", linux: "Ubuntu / Linux", mac: "macOS" };
    function pickOs(val) {
      if (val && typeof val === "object" && !Array.isArray(val) && ("win" in val || "linux" in val || "mac" in val)) {
        return val[state.os] || val.win || val.linux || val.mac;
      }
      return val;
    }

    /* ---------- Spotlight Engine ---------- */
    let currentFocus = null;
    function getActiveMediaRect() {
      const b = BEATS[state.index];
      if (!b) return null;
      if (b.media.kind === "image") {
        const r = stageImg.getBoundingClientRect();
        return (r.width > 20 && r.height > 20) ? r : null;
      }
      if (b.media.kind === "cast" && activeCastUrl && castPool[activeCastUrl]) {
        const slot = castPool[activeCastUrl].slot;
        const term = slot.querySelector(".ap-terminal") || slot.querySelector(".ap-player") || slot;
        const r = term.getBoundingClientRect();
        return (r.width > 20 && r.height > 20) ? r : null;
      }
      if (b.media.kind === "video") {
        const r = stageVideo.getBoundingClientRect();
        return (r.width > 20 && r.height > 20) ? r : null;
      }
      return null;
    }

    function updateSpotlight(focus) {
      if (focus !== undefined) currentFocus = focus;
      const modalOpen = !!document.querySelector(".backdrop.is-open, .drawer.is-open");
      if (!state.spotlight || !currentFocus || modalOpen) {
        spotLayer.classList.remove("is-on");
        return;
      }
      const r = getActiveMediaRect();
      if (!r) { spotLayer.classList.remove("is-on"); return; }
      spotLayer.style.left   = r.left + "px";
      spotLayer.style.top    = r.top + "px";
      spotLayer.style.width  = r.width + "px";
      spotLayer.style.height = r.height + "px";
      spotLayer.classList.add("is-on");

      spotBox.style.left   = currentFocus.x + "%";
      spotBox.style.top    = currentFocus.y + "%";
      spotBox.style.width  = currentFocus.w + "%";
      spotBox.style.height = currentFocus.h + "%";

      if (currentFocus.label) {
        spotTag.textContent = currentFocus.label;
        spotTag.style.display = "block";
        spotTag.className = "spot-tag "
          + (currentFocus.y < 16 ? "spot-tag--below" : "spot-tag--above")
          + (currentFocus.x + currentFocus.w > 64 ? " spot-tag--right" : "");
      } else {
        spotTag.style.display = "none";
      }
    }

    window.addEventListener("resize", () => updateSpotlight());
    window.addEventListener("scroll", () => updateSpotlight(), true);
    stageImg.addEventListener("load", () => updateSpotlight());

    /* ---------- Persistent Asciinema Pool ---------- */
    const castPool = {};
    let activeCastUrl = null;
    let syncTimer = null;
    let segmentDone = false;
    let activeChapIdx = -1;

    function collectMarkersForCast(castUrl) {
      const out = [];
      BEATS.forEach(b => {
        if (b.media.kind === "cast" && b.media.cast === castUrl) {
          if (b.chapters) b.chapters.forEach(ch => out.push([ch.t, ch.title]));
          else if (typeof b.media.startAt === "number") out.push([b.media.startAt, b.title]);
        }
      });
      return out;
    }

    function pauseAllMedia(exceptCastUrl) {
      if (!stageVideo.paused) stageVideo.pause();
      Object.entries(castPool).forEach(([url, entry]) => {
        if (url !== exceptCastUrl) { try { entry.player.pause(); } catch {} }
      });
    }

    function stopSyncLoop() {
      if (syncTimer) { clearInterval(syncTimer); syncTimer = null; }
    }

    function setActiveChapter(idx, curTime) {
      const b = BEATS[state.index];
      if (!b || !b.chapters) return;
      if (idx !== activeChapIdx) {
        activeChapIdx = idx;
        narrPane.querySelectorAll(".chap-card").forEach((el, i) => {
          el.classList.toggle("is-active", i === idx);
          if (i !== idx) {
            const fill = el.querySelector(".chap-prog-fill");
            if (fill) fill.style.width = i < idx ? "100%" : "0%";
          }
        });
        const ch = b.chapters[idx];
        updateSpotlight(ch ? ch.focus || null : null);
      }
      if (typeof curTime === "number" && idx >= 0 && b.chapters[idx]) {
        const ch = b.chapters[idx];
        const span = Math.max(0.5, (ch.end || (ch.t + 15)) - ch.t);
        const pct = Math.max(0, Math.min(100, ((curTime - ch.t) / span) * 100));
        const activeEl = narrPane.querySelector(`.chap-card[data-chap="${idx}"] .chap-prog-fill`);
        if (activeEl) activeEl.style.width = pct.toFixed(1) + "%";
      }
    }

    function startSyncLoop() {
      stopSyncLoop();
      syncTimer = setInterval(async () => {
        const b = BEATS[state.index];
        if (!b || b.media.kind !== "cast" || !activeCastUrl || !castPool[activeCastUrl]) return;
        const { player } = castPool[activeCastUrl];
        let t = null;
        try {
          const res = player.getCurrentTime();
          t = (res && typeof res.then === "function") ? await res : res;
        } catch {}
        if (typeof t !== "number" || Number.isNaN(t)) return;

        if (b.chapters && b.chapters.length) {
          let match = 0;
          for (let i = 0; i < b.chapters.length; i++) {
            if (t >= b.chapters[i].t - 0.3) match = i;
          }
          setActiveChapter(match, t);
        }
        updateSpotlight();

        if (typeof b.media.endAt === "number" && !segmentDone && t >= b.media.endAt) {
          segmentDone = true;
          try { player.pause(); } catch {}
          castStatus.classList.add("is-shown");
        }
      }, 240);
    }

    function showCast(media) {
      const url = media.cast;
      activeCastUrl = url;
      segmentDone = false;
      activeChapIdx = -1;
      castStatus.classList.remove("is-shown");
      pauseAllMedia(url);

      Object.entries(castPool).forEach(([u, entry]) => {
        entry.slot.classList.toggle("is-active", u === url);
      });

      const startT = media.startAt || 0;
      if (!castPool[url]) {
        const slot = document.createElement("div");
        slot.className = "cast-slot is-active";
        castMount.appendChild(slot);
        const player = AsciinemaPlayer.create(url, slot, {
          fit: "both",
          idleTimeLimit: 2,
          speed: 1.25,
          controls: true,
          preload: true,
          autoPlay: false,
          startAt: startT,
          markers: collectMarkersForCast(url),
          theme: "asciinema"
        });
        castPool[url] = { slot, player };
        setTimeout(() => {
          if (activeCastUrl === url) {
            try { player.seek(startT); player.play(); } catch {}
            updateSpotlight();
          }
        }, 220);
      } else {
        const { player } = castPool[url];
        try { player.seek(startT); player.play(); } catch {}
        setTimeout(() => updateSpotlight(), 80);
      }
      castBarLbl.textContent = media.label || "Live terminal recording";
      startSyncLoop();
    }

    function seekActiveCast(sec) {
      if (!activeCastUrl || !castPool[activeCastUrl]) return;
      const { player } = castPool[activeCastUrl];
      const b = BEATS[state.index];
      segmentDone = (typeof b.media.endAt === "number" && sec >= b.media.endAt);
      castStatus.classList.remove("is-shown");
      try { player.seek(sec); player.play(); } catch {}
      setTimeout(() => updateSpotlight(), 100);
    }

    /* ---------- Scrubber & TOC ---------- */
    function chapterIndices(chapId) {
      const list = [];
      BEATS.forEach((b, i) => { if (b.chapter === chapId) list.push(i); });
      return list;
    }

    function renderScrubber() {
      scrubber.innerHTML = "";
      const curChap = BEATS[state.index].chapter;
      CHAPTERS.forEach(ch => {
        const idxs = chapterIndices(ch.id);
        const vis = idxs.filter(i => state.visited[i]).length;
        const pct = idxs.length ? Math.round((vis / idxs.length) * 100) : 0;
        const isCur = ch.id === curChap;
        const isDone = vis === idxs.length && !isCur;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "seg" + (isCur ? " is-current" : "") + (isDone ? " is-done" : "");
        btn.title = `${ch.title} (${vis}/${idxs.length})`;
        btn.innerHTML = `<span class="seg-bar"><span class="seg-fill" style="width:${pct}%"></span></span><span class="seg-name">${ch.title}</span>`;
        btn.onclick = () => goTo(idxs[0]);
        scrubber.appendChild(btn);
      });
    }

    function renderToc() {
      const body = document.getElementById("tocBody");
      body.innerHTML = "";
      CHAPTERS.forEach(ch => {
        const idxs = chapterIndices(ch.id);
        const sec = document.createElement("div");
        sec.innerHTML = `<div class="toc-chap-title">${ch.title}</div>`;
        idxs.forEach(i => {
          const b = BEATS[i];
          const btn = document.createElement("button");
          btn.type = "button";
          const vis = !!state.visited[i];
          btn.className = "toc-item" + (i === state.index ? " is-current" : "") + (vis ? " is-visited" : "");
          const kindTag = b.media.kind === "cast" ? "cast" : b.media.kind === "video" ? "video" : b.media.kind === "image" ? "shot" : "intro";
          btn.innerHTML = `<span class="toc-mark">${vis ? "\u2713" : (i + 1)}</span><span>${b.title}</span><span class="toc-kind">${kindTag}</span>`;
          btn.onclick = () => { closeToc(); goTo(i); };
          sec.appendChild(btn);
        });
        body.appendChild(sec);
      });
    }

    /* ---------- Render Beat ---------- */
    const BADGE_CLASS = { win: "badge--win", wsl: "badge--wsl", ctr: "badge--ctr", gui: "badge--gui" };
    function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    function fmtSec(s) { return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0"); }

    function addStageBtn(text, onClick, active) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "stage-btn" + (active ? " is-active" : "");
      b.textContent = text;
      b.onclick = onClick;
      stageTools.appendChild(b);
      return b;
    }

    function renderBeat() {
      const b = BEATS[state.index];
      const chap = CHAPTERS.find(c => c.id === b.chapter);
      const chapIdxs = chapterIndices(b.chapter);
      const posInChap = chapIdxs.indexOf(state.index) + 1;
      preloadNextImage(state.index);

      const whereLabel = pickOs(b.whereLabel);
      const copyList   = pickOs(b.copy);
      const cmdObj     = pickOs(b.cmd);
      const tipObj     = pickOs(b.tip);

      let html = `<div class="beat-anim" style="display:flex;flex-direction:column;gap:0.85rem">`;

      if (osAware) {
        html += `
          <div class="os-bar">
            <span>Your OS:</span>
            <div class="os-pills" role="group" aria-label="Operating system">
              <button type="button" class="os-pill${state.os === "win" ? " is-active" : ""}" data-os="win">Windows (WSL)</button>
              <button type="button" class="os-pill${state.os === "linux" ? " is-active" : ""}" data-os="linux">Linux</button>
              <button type="button" class="os-pill${state.os === "mac" ? " is-active" : ""}" data-os="mac">macOS</button>
            </div>
          </div>`;
      }

      html += `
        <div class="kicker-row">
          <span class="chapter-kicker">${chap.title} &middot; ${posInChap} of ${chapIdxs.length}</span>
          <span class="badge ${BADGE_CLASS[b.where] || "badge--gui"}">${whereLabel}</span>
        </div>
        <h1 class="narr-title">${b.title}</h1>
        <div class="narr-copy">${copyList.map(p => `<p>${p}</p>`).join("")}</div>
      `;

      if (cmdObj) {
        html += `
          <div class="cmd-card">
            <div class="cmd-head">
              <span class="cmd-label">${cmdObj.label}</span>
              <button class="copy-btn" type="button" id="activeCopyBtn">Copy</button>
            </div>
            <pre class="cmd-pre">${esc(cmdObj.text)}</pre>
          </div>`;
      }

      if (b.chapters && b.chapters.length) {
        html += `<div class="live-chapters">
          <div class="live-chap-head"><span>Synced commentary</span><span>Click to jump</span></div>`;
        b.chapters.forEach((ch, idx) => {
          const chBody = pickOs(ch.body);
          html += `
            <button type="button" class="chap-card${idx === 0 ? " is-active" : ""}" data-chap="${idx}">
              <div class="chap-top"><span>${ch.title}</span><span class="chap-time">${fmtSec(ch.t)}</span></div>
              <div class="chap-body">${chBody}</div>
              <span class="chap-prog"><span class="chap-prog-fill"></span></span>
            </button>`;
        });
        html += `</div>`;
      }

      if (tipObj) {
        const cls = tipObj.kind === "ok" ? "callout--ok" : "callout--tip";
        html += `<div class="callout ${cls}"><strong>${tipObj.label}</strong> ${tipObj.text}</div>`;
      }

      if (b.handoff) {
        html += `
          <div class="handoff-cta">
            <div>
              <strong>${b.handoff.title}</strong>
              <span>${b.handoff.sub}</span>
            </div>
            <a class="handoff-link" href="${b.handoff.href}">${b.handoff.cta}</a>
          </div>`;
      }

      html += `</div>`;
      narrPane.innerHTML = html;
      narrPane.scrollTop = 0;

      // OS switcher binding
      narrPane.querySelectorAll("[data-os]").forEach(btn => {
        btn.onclick = () => {
          state.os = btn.dataset.os;
          saveState();
          renderBeat();
        };
      });

      const copyBtn = document.getElementById("activeCopyBtn");
      if (copyBtn && cmdObj) {
        copyBtn.onclick = async () => {
          try {
            await navigator.clipboard.writeText(cmdObj.text);
            copyBtn.textContent = "Copied!";
            copyBtn.classList.add("is-copied");
            setTimeout(() => { copyBtn.textContent = "Copy"; copyBtn.classList.remove("is-copied"); }, 1400);
          } catch { copyBtn.textContent = "Select & Ctrl+C"; }
        };
      }

      narrPane.querySelectorAll(".chap-card").forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.dataset.chap);
          const ch = b.chapters[idx];
          setActiveChapter(idx, ch.t);
          seekActiveCast(ch.t);
        };
      });

      /* Right visual stage */
      const m = b.media;
      stageTitle.textContent = m.label || "";
      stageFoot.textContent  = pickOs(m.foot) || "";
      stageHint.textContent  = m.hint || "";
      stageTools.innerHTML   = "";

      kindDot.className = "kind-dot" + (
        m.kind === "cast" ? " kind-dot--cast" :
        m.kind === "video" ? " kind-dot--video" :
        m.kind === "diagram" ? " kind-dot--diagram" : ""
      );

      const visualStage = document.querySelector(".visual-stage");
      if (visualStage) visualStage.classList.toggle("is-diagram", m.kind === "diagram");
      [layerImage, layerCast, layerVideo, layerDiag].forEach(l => l.classList.remove("is-active"));
      stopSyncLoop();

      const hasAnyFocus = !!(m.focus || (b.chapters && b.chapters.some(c => c.focus)));
      if (hasAnyFocus) {
        const spotBtn = addStageBtn(state.spotlight ? "Spotlight: On" : "Spotlight: Off", () => {
          state.spotlight = !state.spotlight;
          saveState();
          spotBtn.textContent = state.spotlight ? "Spotlight: On" : "Spotlight: Off";
          spotBtn.classList.toggle("is-active", state.spotlight);
          updateSpotlight();
        }, state.spotlight);
      }

      if (m.kind === "image") {
        activeCastUrl = null;
        pauseAllMedia(null);
        layerImage.classList.add("is-active");
        shotCard.style.animation = "none";
        void shotCard.offsetWidth;
        shotCard.style.animation = "";
        stageImg.src = m.src;
        stageImg.alt = m.label || b.title;
        addStageBtn("Zoom", () => openZoom(m.src, pickOs(m.foot) || b.title), false);
        updateSpotlight(m.focus || null);
        setTimeout(() => updateSpotlight(), 60);
      } else if (m.kind === "cast") {
        layerCast.classList.add("is-active");
        showCast(m);
        addStageBtn("Replay", () => seekActiveCast(m.startAt || 0), false);
        const initFocus = (b.chapters && b.chapters[0]) ? b.chapters[0].focus : (m.focus || null);
        updateSpotlight(initFocus);
        setTimeout(() => updateSpotlight(), 260);
      } else if (m.kind === "video") {
        activeCastUrl = null;
        pauseAllMedia(null);
        layerVideo.classList.add("is-active");
        if (m.src && stageVideo.dataset.src !== m.src) {
          stageVideo.dataset.src = m.src;
          stageVideo.src = m.src;
        }
        updateSpotlight(null);
        addStageBtn("-10s", () => { stageVideo.currentTime = Math.max(0, stageVideo.currentTime - 10); }, false);
        addStageBtn("+10s", () => { stageVideo.currentTime = Math.min(stageVideo.duration || 9999, stageVideo.currentTime + 10); }, false);
        [1, 1.5, 2].forEach(rate => {
          const sb = addStageBtn(rate + "\u00d7", () => {
            stageVideo.playbackRate = rate;
            stageTools.querySelectorAll("[data-rate]").forEach(el => el.classList.toggle("is-active", Number(el.dataset.rate) === rate));
          }, stageVideo.playbackRate === rate);
          sb.dataset.rate = String(rate);
        });
      } else {
        activeCastUrl = null;
        pauseAllMedia(null);
        if (layerDiag) {
          layerDiag.innerHTML = m.html || defaultDiagramHtml;
        }
        layerDiag.classList.add("is-active");
        updateSpotlight(null);
      }

      /* Bottom bar */
      prevBtn.disabled = state.index === 0;
      const isLast = state.index === BEATS.length - 1;
      nextBtn.textContent = b.nextLabel || (isLast ? "Done" : "Next \u2192");
      nextBtn.className = "btn btn--small" + (isLast ? " btn--leaf" : "");

      beatDots.innerHTML = "";
      chapIdxs.forEach(i => {
        const d = document.createElement("button");
        d.type = "button";
        d.className = "bdot" + (i === state.index ? " is-current" : state.visited[i] ? " is-visited" : "");
        d.title = BEATS[i].title;
        d.onclick = () => goTo(i);
        beatDots.appendChild(d);
      });
      beatCount.textContent = `Beat ${state.index + 1} / ${BEATS.length}`;
      const learnItems = pickOs(b.learnMore);
      if (learnBtn) learnBtn.classList.toggle("is-shown", !!(learnItems && learnItems.length));
      helpBtn.classList.toggle("is-shown", state.index > 0);
      renderScrubber();
      beatListeners.forEach(fn => { try { fn(state.index); } catch {} });
    }

    function goTo(idx) {
      const clamped = Math.max(0, Math.min(BEATS.length - 1, idx));
      state.index = clamped;
      state.visited[clamped] = true;
      saveState();
      renderBeat();
      if (window.innerWidth <= 960) window.scrollTo({ top: 0, behavior: "instant" });
    }

    prevBtn.onclick = () => goTo(state.index - 1);
    nextBtn.onclick = () => {
      if (state.index < BEATS.length - 1) goTo(state.index + 1);
      else if (BEATS[state.index].handoff) location.href = BEATS[state.index].handoff.href;
      else if (BEATS[state.index].nextHref) location.href = BEATS[state.index].nextHref;
      else openToc();
    };

    document.addEventListener("keydown", e => {
      if (e.key === "Escape") { closeToc(); closeHelp(); closeZoom(); return; }
      if (document.querySelector(".backdrop.is-open, .drawer.is-open")) return;
      if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
      if (e.key === "ArrowRight") goTo(state.index + 1);
      if (e.key === "ArrowLeft") goTo(state.index - 1);
    });

    /* ---------- Modals: TOC, Help + AI Prompt, Zoom ---------- */
    const tocBackdrop = document.getElementById("tocBackdrop");
    const tocDrawer   = document.getElementById("tocDrawer");
    function openToc()  { renderToc(); tocBackdrop.classList.add("is-open"); tocDrawer.classList.add("is-open"); updateSpotlight(); }
    function closeToc() { tocBackdrop.classList.remove("is-open"); tocDrawer.classList.remove("is-open"); updateSpotlight(); }
    document.getElementById("tocBtn").onclick   = openToc;
    document.getElementById("tocClose").onclick = closeToc;
    tocBackdrop.onclick = closeToc;
    document.getElementById("resetBtn").onclick = () => {
      state = { index: 0, visited: { 0: true }, spotlight: true, os: state.os };
      saveState();
      closeToc();
      renderBeat();
    };

    const helpBackdrop = document.getElementById("helpBackdrop");
    const helpContent  = document.getElementById("helpContent");
    const tabLearn     = document.getElementById("tabLearn");
    const tabTrouble   = document.getElementById("tabTrouble");
    let activeModalTab = "trouble";

    function stripTags(html) {
      const d = document.createElement("div");
      d.innerHTML = html;
      return (d.textContent || "").replace(/\s+/g, " ").trim();
    }

    function buildAiHelpPrompt(symptomText) {
      const b = BEATS[state.index];
      const chap = CHAPTERS.find(c => c.id === b.chapter);
      const osText = aiContext.environment || (osAware ? OS_NAMES[state.os] : "Windows 10/11 (WSL2 Ubuntu + Docker Desktop)");
      const guidance = aiContext.promptGuidance || "Please help me troubleshoot step by step in plain English. For every command you suggest, tell me clearly WHICH terminal/window to run it in.";
      const doneSteps = BEATS.slice(1, state.index).map(step => {
        const ch = CHAPTERS.find(c => c.id === step.chapter);
        return `- [${ch ? ch.title : step.chapter}] ${step.title}`;
      });
      const copyList = pickOs(b.copy);
      const cmdObj   = pickOs(b.cmd);
      const tipObj   = pickOs(b.tip);

      const lines = [
        `I am following the CoAuthor authoring guide (${aiContext.guideName}; my setup is ${osText}; I am non-technical).`,
        guidance,
        "",
        "Important rules of my setup (please do NOT violate these):",
        ...aiContext.rules.map(r => "- " + r),
        ""
      ];
      if (doneSteps.length) {
        lines.push("Steps I have already completed in this guide:");
        lines.push(...doneSteps);
        lines.push("");
      }
      lines.push("Where I am stuck right now:");
      lines.push(`- Step: [${chap ? chap.title : b.chapter}] ${b.title} (Beat ${state.index + 1} of ${BEATS.length})`);
      lines.push(`- Window / Place: ${pickOs(b.whereLabel)}`);
      lines.push(`- What I was doing: ${copyList.map(stripTags).join(" ")}`);
      if (cmdObj) {
        lines.push("- Command for this step:");
        lines.push(cmdObj.text.split("\n").map(l => "  " + l).join("\n"));
      }
      if (tipObj) lines.push(`- Expected / Note: ${tipObj.label} ${tipObj.text}`);
      lines.push("");
      lines.push("What I see / error message:");
      lines.push(symptomText && symptomText.trim()
        ? symptomText.trim()
        : "[PASTE THE ERROR MESSAGE OR DESCRIBE WHAT HAPPENED HERE]");
      return lines.join("\n");
    }

    function renderHelpModal(tab) {
      const b = BEATS[state.index];
      const learnItems = pickOs(b.learnMore) || [];
      const hasLearn = learnItems.length > 0;
      activeModalTab = (tab === "learn" && hasLearn) ? "learn" : "trouble";

      if (tabLearn) {
        tabLearn.style.display = hasLearn ? "" : "none";
        tabLearn.classList.toggle("is-active", activeModalTab === "learn");
        tabLearn.setAttribute("aria-selected", String(activeModalTab === "learn"));
      }
      if (tabTrouble) {
        tabTrouble.classList.toggle("is-active", activeModalTab === "trouble");
        tabTrouble.setAttribute("aria-selected", String(activeModalTab === "trouble"));
      }

      helpContent.innerHTML = "";

      if (activeModalTab === "learn") {
        learnItems.forEach(item => {
          const card = document.createElement("div");
          card.className = "info-card";
          card.innerHTML = `<strong class="info-title">${item.title}</strong><div>${item.body}</div>`;
          if (item.compare && item.compare.length) {
            const grid = document.createElement("div");
            grid.className = "area-compare";
            item.compare.forEach(col => {
              const box = document.createElement("div");
              box.className = "area-box";
              box.innerHTML = `<b>${col.title}</b><div>${col.body}</div>`;
              grid.appendChild(box);
            });
            card.appendChild(grid);
          }
          helpContent.appendChild(card);
        });
        return;
      }

      if (b.help && b.help.length) {
        b.help.forEach(item => {
          const box = document.createElement("div");
          box.className = "help-item";
          box.innerHTML = `<strong>${item.title}</strong><div>${item.body}</div>`;
          if (item.img) {
            const im = document.createElement("img");
            im.src = item.img;
            im.alt = item.title;
            im.onclick = () => openZoom(item.img, item.title);
            box.appendChild(im);
          }
          helpContent.appendChild(box);
        });
      }

      const aiCard = document.createElement("div");
      aiCard.className = "ai-help-card";
      aiCard.innerHTML = `
        <h4>Still stuck? Ask ChatGPT, Claude, or Gemini</h4>
        <p class="ai-help-sub">One click copies a ready-made troubleshooting prompt containing your setup rules, every step you completed so far, and this exact step.</p>
        <textarea class="ai-help-input" id="helpSymptom" rows="3" placeholder="Optional: paste the error message or describe what looks different..."></textarea>
        <div class="ai-help-actions">
          <button class="ai-copy-btn" type="button" id="aiCopyPromptBtn">Copy prompt for ChatGPT / AI</button>
          <button class="pill-btn" type="button" id="aiPreviewBtn">Preview prompt</button>
        </div>
        <pre class="ai-preview" id="aiPreviewPre"></pre>
      `;
      helpContent.appendChild(aiCard);

      const symInput  = aiCard.querySelector("#helpSymptom");
      const copyAiBtn = aiCard.querySelector("#aiCopyPromptBtn");
      const prevAiBtn = aiCard.querySelector("#aiPreviewBtn");
      const prevAiPre = aiCard.querySelector("#aiPreviewPre");

      symInput.addEventListener("input", () => {
        if (prevAiPre.classList.contains("is-open")) prevAiPre.textContent = buildAiHelpPrompt(symInput.value);
      });
      prevAiBtn.onclick = () => {
        const open = prevAiPre.classList.toggle("is-open");
        prevAiBtn.textContent = open ? "Hide preview" : "Preview prompt";
        if (open) prevAiPre.textContent = buildAiHelpPrompt(symInput.value);
      };
      copyAiBtn.onclick = async () => {
        const prompt = buildAiHelpPrompt(symInput.value);
        try {
          await navigator.clipboard.writeText(prompt);
          copyAiBtn.textContent = "Copied! Paste into ChatGPT / Claude / Gemini";
          copyAiBtn.classList.add("is-copied");
          setTimeout(() => {
            copyAiBtn.textContent = "Copy prompt for ChatGPT / AI";
            copyAiBtn.classList.remove("is-copied");
          }, 2200);
        } catch {
          prevAiPre.textContent = prompt;
          prevAiPre.classList.add("is-open");
          copyAiBtn.textContent = "Select text below & Ctrl+C";
        }
      };
    }

    function openHelp(tab = "trouble") {
      renderHelpModal(tab);
      helpBackdrop.classList.add("is-open");
      updateSpotlight();
    }
    function closeHelp() { helpBackdrop.classList.remove("is-open"); updateSpotlight(); }
    if (learnBtn) learnBtn.onclick = () => openHelp("learn");
    helpBtn.onclick = () => openHelp("trouble");
    if (tabLearn)   tabLearn.onclick   = () => renderHelpModal("learn");
    if (tabTrouble) tabTrouble.onclick = () => renderHelpModal("trouble");
    document.getElementById("helpClose").onclick = closeHelp;
    helpBackdrop.onclick = e => { if (e.target === helpBackdrop) closeHelp(); };

    const zoomBackdrop = document.getElementById("zoomBackdrop");
    const zoomImg = document.getElementById("zoomImg");
    const zoomCap = document.getElementById("zoomCap");
    function openZoom(src, cap) { zoomImg.src = src; zoomCap.textContent = cap || ""; zoomBackdrop.classList.add("is-open"); updateSpotlight(); }
    function closeZoom() { zoomBackdrop.classList.remove("is-open"); updateSpotlight(); }
    stageImg.onclick = () => {
      const m = BEATS[state.index].media;
      if (m.kind === "image") openZoom(m.src, pickOs(m.foot) || BEATS[state.index].title);
    };
    document.getElementById("zoomClose").onclick = closeZoom;
    zoomBackdrop.onclick = e => { if (e.target === zoomBackdrop) closeZoom(); };

    /* Theme toggle (shared across hub + both tracks) */
    const themeBtn = document.getElementById("themeBtn");
    const sysDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    let theme = localStorage.getItem("coauthor-guide-theme") || (sysDark ? "dark" : "light");
    function applyTheme(t) {
      document.documentElement.dataset.theme = t;
      themeBtn.textContent = t === "dark" ? "Light" : "Dark";
    }
    applyTheme(theme);
    themeBtn.onclick = () => {
      theme = theme === "dark" ? "light" : "dark";
      try { localStorage.setItem("coauthor-guide-theme", theme); } catch {}
      applyTheme(theme);
    };

    /* Collapse footer link groups on mobile (< 720px), expand on desktop */
    const footMq = window.matchMedia("(max-width: 719px)");
    function syncFooterGroups() {
      document.querySelectorAll(".foot-group").forEach(d => { d.open = !footMq.matches; });
    }
    syncFooterGroups();
    footMq.addEventListener("change", syncFooterGroups);

    /* Private-network / localhost-only Author Picker (?edit=1)
       Never loads on public domains like coauthor-ed.github.io; author-picker.js is excluded from publish. */
    window.__COAUTHOR_GUIDE_API = {
      trackId,
      getIndex: () => state.index,
      getBeat: () => BEATS[state.index],
      getCurrentFocus: () => currentFocus,
      getActiveMediaRect,
      previewFocus: f => { state.spotlight = true; updateSpotlight(f); },
      getCurrentMediaTime: async () => {
        const b = BEATS[state.index];
        if (!b) return null;
        if (b.media.kind === "video") return stageVideo.currentTime;
        if (b.media.kind === "cast" && activeCastUrl && castPool[activeCastUrl]) {
          const res = castPool[activeCastUrl].player.getCurrentTime();
          return (res && typeof res.then === "function") ? await res : res;
        }
        return null;
      },
      onBeatChange: fn => beatListeners.push(fn)
    };
    const h = location.hostname;
    const isPrivateDevHost =
      ["localhost", "127.0.0.1", "[::1]", "::1"].includes(h) ||
      h.endsWith(".local") ||
      /^192\.168\.\d+\.\d+$/.test(h) ||
      /^10\.\d+\.\d+\.\d+$/.test(h) ||
      /^172\.(1[6-9]|2\d|3[01])\.\d+\.\d+$/.test(h);

    if (isPrivateDevHost && new URLSearchParams(location.search).get("edit") === "1") {
      const s = document.createElement("script");
      s.src = "./author-picker.js";
      document.body.appendChild(s);
    }

    renderBeat();
  };
})();
