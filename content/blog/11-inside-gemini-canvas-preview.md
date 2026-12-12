---
title: Under the hood: running a multi-file ES-module app live inside Gemini Canvas
slug: 11-inside-gemini-canvas-preview
path: /blog/11-inside-gemini-canvas-preview/
og: blog-11
date: 2026-12-09
tags: [contribute, tinker]
door: contribute
---

# Under the hood: running a multi-file ES-module app live inside Gemini Canvas

How I got Gemini's Canvas side panel to run a real multi-file web app privately in the browser — using an iframe, `postMessage`, native browser unzipping, and a Service Worker cache.

*This is the tinkerer's companion to [my previous post on building a Maths chapter inside Chrome](/blog/10-zero-install-gemini-tasks/). If you just want to try the finished chapter, it is live at [Class 10 Maths — Polynomials](https://coauthor-cbse10-polynomials.netlify.app/).*

When you turn on remote computer access in Gemini Tasks, Gemini gets a real Linux container in the cloud. It can run Node, write dozens of files, and package up an entire CoAuthor chapter (JSON slides, Markdown blocks, images, and 20+ JavaScript ES-module simulations).

The tricky part is not generating the files. It is letting a person sitting in Chrome actually *play* that chapter while it is still being edited — without downloading a `.zip`, unzipping it, and running a local web server.

## Dead end #1: tunneling out of the VM

My first instinct was the usual developer shortcut: run a local HTTP server inside Gemini's Linux container and poke a temporary URL out with a Cloudflare Quick Tunnel (`cloudflared`).

That ran into two walls pretty fast:

1. `/tmp` on Gemini's VM is mounted `noexec`, so binaries downloaded there refuse to execute unless you move them into `$HOME`.
2. More importantly, outbound traffic goes through an HTTP/HTTPS proxy that blocks non-HTTP tunnel ports. `cloudflared` immediately came back with a `400 Bad Request` greeting.

No tunneling out. Which turned out to be a blessing in disguise, because it forced a much cleaner, zero-server design.

## What Gemini Canvas can actually do

If you ask an AI chat to *write* a big HTML file into its text response, it burns output tokens and hits truncation limits quickly.

What I discovered by poking around Gemini Tasks is that a script running on Gemini's remote computer can write a `.html` file straight to disk (I tested 40 KB, 500 KB, and 3 MB+ files) and hand it directly to Gemini's **Canvas** side panel — with zero LLM output tokens spent streaming the file.

Even better: Canvas renders that HTML inside a live browser frame that *can* embed an external HTTPS page in an `<iframe>`, and talk to it over `window.postMessage`.

The catch is that a CoAuthor chapter is not one HTML page. It is a folder of JSON manifests, Markdown files, images, and native JavaScript ES modules (`import { ... } from './base/kit/...'`) that expect to be fetched over real URLs on the same origin. You cannot just inline all of that into a `data:` URI without breaking relative module imports.

## The bridge: Canvas wrapper -> iframe -> `postMessage` -> Service Worker

Here is the pipeline I ended up building, using nothing outside standard browser APIs:

```text
Gemini VM (canvas-preview.mjs)
  └─ packs chapter folder into a .zip, wraps it in one preview.html
       │
       ▼  opened in Gemini Canvas (0 LLM tokens)
preview.html (outer Canvas page)
  └─ renders <iframe src="https://coauthor-ed.github.io/coauthor/#/review?embed=1">
       │
       ▼  window.postMessage(zipBytes)  (stays 100% inside your browser)
CoAuthor #/review (our own HTTPS origin)
  ├─ 1. Shows one-click "Start Preview" / "Open Full Screen" trust gate
  ├─ 2. Unzips in memory with native DecompressionStream('deflate-raw')
  ├─ 3. Writes every file into Service Worker Cache (coauthor-bridge-v1)
  └─ 4. Launches the real CoAuthor engine -> normal fetch() & ES import()!
```

Breaking down each piece:

1. **Pack once on the VM.** A small stdlib-only Node script (`canvas-preview.mjs`) zips the draft chapter (skipping any source PDFs or authoring clutter) and base64-encodes it into a single HTML envelope.
2. **Embed the real app, don't duplicate it.** Instead of trying to stuff CoAuthor's whole engine into the Canvas file, the envelope opens our live static site (`coauthor-ed.github.io/coauthor/#/review?embed=1`) inside a full-bleed `<iframe>`.
3. **Pass the bytes over `postMessage`.** As soon as `#/review` mounts, it posts a small `"ready"` message up to its parent frame. The Canvas envelope replies with the ZIP payload over `postMessage`. Nothing ever touches a backend server — the chapter bytes travel strictly from one tab/frame in your browser to another.
4. **Pause for a trust click.** Since interactive CoAuthor scenes run JavaScript, `#/review` never auto-executes an incoming `postMessage` payload. It inspects the ZIP headers, shows a summary card (`4 lessons · 28 simulations · 167 files`), and waits for you to click **Start Preview** or **Open Full Screen**.
5. **Unzip natively and mount into a Service Worker cache.** Once you click, a tiny ~140-line pure-browser ZIP reader unpacks the archive using the browser's built-in `DecompressionStream('deflate-raw')` (zero external libraries), checks every entry against path traversal, and stores each file inside our Service Worker's existing `coauthor-bridge-v1` cache under an isolated `_preview-*` namespace.
6. **Run the real engine unmodified.** The preview frame now points at the real CoAuthor player. When a slide fetches `blocks/L01/blk-l01-s01.json` or dynamically runs `import('./simulations/L01/PolyDetectorScene.js')`, our Service Worker intercepts the request on our origin and serves the exact file straight out of `coauthor-bridge-v1` with proper MIME types (`application/javascript`, `application/json`, `image/png`, etc.). Relative ES-module imports just work.

<!-- compare: /contribute/guide/media/screenshots/gemini/03-canvas-start.png | Step 1: ZIP bytes arrived via postMessage, waiting on the one-click trust screen | /contribute/guide/media/screenshots/gemini/04-canvas-live.png | Step 2: Real ES-module simulations running live from the Service Worker cache inside Canvas -->

## How the `postMessage` handshake actually works

Normally, browsers put a strict wall between pages on different web addresses: Gemini's Canvas sandbox cannot reach into `coauthor-ed.github.io`'s variables or DOM, and vice versa. `window.postMessage()` is the browser's built-in mail slot for passing data (plain objects, base64 strings, or raw binary buffers) safely across that wall between an outer page, an `<iframe>`, or a popped-out tab.

The whole protocol is just three small message types:

```js
// 1. Inside #/review (iframe or new tab) once mounted:
target.postMessage({ type: 'coauthor:review-ready' }, '*');

// 2. Outer Canvas wrapper replies directly to event.source:
event.source.postMessage({
  type: 'coauthor:preview-bundle',
  bundleId: META.bundleId,
  zipBase64: ZIP_B64,
  meta: META
}, '*');

// 3. Optional pop-out request (iframe -> Canvas wrapper):
window.parent.postMessage({ type: 'coauthor:open-tab' }, '*');
```

A few small details made this much more reliable in practice:

- **The receiver speaks first.** If the outer Canvas page fired the ZIP immediately on page load, the inner iframe could still be booting and miss it. Waiting for `coauthor:review-ready` avoids race conditions completely — and if no ping arrives within 6 seconds (for instance, if a browser blocks cross-origin iframes), the Canvas wrapper reveals fallback **Open in New Tab** and **Download .zip** buttons.
- **Same handshake for full-screen tabs.** When you click **Open Full Screen** or **New tab**, the Canvas wrapper calls `window.open('.../#/review?opener=1', '_blank')`. The new tab checks `window.opener`, sends the exact same `coauthor:review-ready` ping back to the Canvas page, and receives the ZIP via `event.source` — zero extra server state.
- **Why we use a trust click instead of a sender allowlist.** Cloud previews like Gemini Canvas render from ephemeral sandboxed origins (sometimes even `null`), so hardcoding one allowed sender domain is brittle. Treating *any* `postMessage` payload as untrusted until a human clicks **Start Preview** inside our own origin keeps the security boundary simple and obvious.

## Popping out to a full tab (and universal Drag-and-Drop)

Side panels are handy while chatting, but sometimes you want full desktop width.

Because the mounted preview lives inside our own origin's Service Worker cache (`coauthor-ed.github.io`), clicking **Open Full Screen** (or **New tab** once the preview is running) opens `#/review?opener=1` in a regular tab, hands off the draft cleanly, and lets you inspect Light/Dark themes and Phone (`390px`) width without shrinking the Canvas pane.

And as a nice side effect, if you open `#/review` directly without Canvas — say, from Claude, ChatGPT, or a local build — it falls back to a simple drag-and-drop ZIP target using the exact same Service Worker bridge.

## Three small gotchas that bit me along the way

- **Clipboard blocked inside cross-origin iframes.** Our review bar has a **Copy for AI** button that copies slide-pinned notes to the clipboard. Inside Gemini Canvas, clicking it threw a `Permissions-Policy` error because the iframe did not have permission to write to the clipboard. Adding `allow="clipboard-write"` to the `<iframe>` tag in the Canvas wrapper fixed it cleanly.
- **Keep review notes isolated from real student progress.** Preview mode opens the player with `?preview=true` and writes its files under a separate `_preview-*` cache prefix so playing a rough draft never pollutes a student's real saved progress or bookmarks on the same browser.
- **Bonus VM gotcha (automated visual checks).** While getting CoAuthor's headless Playwright screenshot checks working inside Gemini's Linux VM (which runs Node 18), two things tripped me up: latest `playwright-core` requires Node 20+ (pinning `playwright-core@1.52.0` works cleanly on Node 18), and `/usr/bin/chromium` enforces an `/etc/chromium` enterprise policy that blocks `http://127.0.0.1` (`ERR_BLOCKED_BY_ADMINISTRATOR`). Checking `~/.cache/ms-playwright/` turned up a pre-cached `chrome-headless-shell` binary already sitting on the VM that ignores `/etc/chromium` and runs local screenshot checks with zero downloads and no `sudo`.

## Stumbling back into "no server"

The funny part is that I did not set out to design a clever browser bridge — I only stumbled onto it because `cloudflared` failed.

Looking back, hitting that wall ended up reinforcing one of the core rules I care most about for CoAuthor: **having no backend server at all**.

Part of that is practical cost. A free, volunteer-run learning project should not have a monthly server bill ticking in the background, or a storage bucket that grows every time someone previews a rough draft chapter. Plain static files on GitHub Pages cost `$0` to serve whether ten people open CoAuthor this week or ten thousand.

The bigger part is the spirit of not creating a dependency. The moment an authoring tool requires *my* server to store drafts or render previews, every parent and teacher using it is quietly depending on me to keep that server funded, patched, and online. With everything unpacking inside the author's own browser — and finished chapters living on their own free Netlify or GitHub Pages link — nobody is locked into us. Even if I step away or a domain goes quiet, the app and every chapter people built keep working.

If you are building any static web app and want cloud AI agents to give people a real interactive preview without spinning up a backend, **`postMessage` + `DecompressionStream` + Service Worker Cache** turned out to be a surprisingly sturdy little pattern. All of it is open source in the CoAuthor repo if you want to borrow it.

<!-- pager: /blog/10-zero-install-gemini-tasks/ | Previous: Building a Maths chapter without installing anything || /blog/12-building-a-game-lesson-in-gemini-tasks/ | Next: Building an illustrated science adventure game in Gemini Tasks -->

[Open the Browser Guide](/contribute/guide/gemini-tasks.html) [Play Class 10 Polynomials live](https://coauthor-cbse10-polynomials.netlify.app/) [CoAuthor on GitHub](GITHUB_ORG_URL)
