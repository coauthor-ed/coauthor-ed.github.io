# coauthor-ed.github.io

The CoAuthor pitch site, served at https://coauthor-ed.github.io/ .
The app itself lives in a sibling repo and is served at /coauthor/ .

Static HTML. No framework, no dependencies, no service worker, no storage,
no analytics, no outside requests (fonts and images are in assets/).

## Build

    node tools/build.mjs            # public site into the repo root
    node tools/build.mjs --drafts   # also draft posts (from ../org-site-private), into _preview/ (git-ignored)
    node tools/build.mjs --strict   # fail if a link placeholder is not set (use before a release)
    node tools/linkcheck.mjs        # every link in the built pages resolves

Node 20 or newer. The build prints notes, then "build ok". An ERROR stops it.

To look at it: any static server on the repo root, for example
`python3 -m http.server 8080` and open http://localhost:8080/ .

## Deploy

1. Fill in the placeholders below in `site.config.json`.
2. `node tools/build.mjs --strict && node tools/linkcheck.mjs`
3. Commit everything (the built HTML is committed) and push to `main`.
   GitHub Pages: Settings, Pages, "Deploy from a branch", `main`, `/ (root)`.

`.nojekyll` is there so Pages serves the folders as they are.
The repo is public, so `content/` can be read by anyone on GitHub. Draft posts
and FACTS-TO-VERIFY.md are kept outside it, in `../org-site-private/content/`
(same relative paths). `node tools/build.mjs --drafts` reads drafts from there.
To publish a post, move it into `content/blog/` and set its date.

Never add a folder named `coauthor`, `flame-and-seed`, `meaning-map`,
`college-epidemiology`, `coauthor-catalog`, `coauthor-kit` or `cbse-grade9-*`:
those addresses belong to the app and course repos. The build refuses them.

## Where things are

| Path | What |
|---|---|
| `content/*.md` | Page copy. Front matter gives `path` and the `og` key. |
| `content/doors.json` | Every deliverable and its status (`shipped` or `coming`). |
| `content/og.json` | Title and description per page (link previews). |
| `content/blog/*.md` | Posts. `draft: true` keeps a post off the public site. A public post needs `date: YYYY-MM-DD`. |
| `site.config.json` | Site address, link placeholders, menu, small labels. |
| `assets/site.css` | The one stylesheet. All colours are tokens at its top (light and dark). |
| `assets/site.js` | The one script: lazy live embeds. |
| `tools/build.mjs` | The build. `EMBED_URL` near its top is the one place that knows the embed route. |
| `tools/door-bindings.json` | Ties each door list item to its `doors.json` entry. |
| `tools/lib/parts.mjs` | Icons, embed posters, the `EMBEDS` list (id, label, shape). |
| `tools/lib/quill.mjs`, `quillShapes.js` | Quill, from the app's own shape table (copied as-is). |
| `tools/og.mjs` | Redraws `assets/og.jpg` (needs Playwright; only when the image must change). |
| `tools/shots.mjs` | Layout check at 4 screen sizes, light and dark (needs Playwright). |

## The honesty rule

A list under `<!-- doors: <door> / shipped -->` is "What you can use today".
The build looks up every item in `doors.json` (through
`tools/door-bindings.json`) and shows it there only if its status is
`shipped`. An item whose entry says `coming` is moved to "Coming soon" and
the build prints a note. An item with no entry stops the build.

To ship a feature: set its status to `shipped` in `doors.json`, move its line
in the page's Markdown to the "today" list, rebuild.

## Live embeds

`<!-- embed: id -- note -->` in a page becomes a slot: a drawn poster, an
"Open in the app" link, and (with the script) a lazy iframe of
`EMBED_URL(id)`. One iframe loads at a time, only when the reader scrolls
near. If the app does not answer, the poster stays. With data saver on, the
reader taps to load. A new id needs an entry in `EMBEDS`.

On the home page the hero shows the long-answer poster only; the same card is
live in the "Try it here" section.

## Link placeholders

A link written as `[text](NAME_IN_CAPITALS)` takes its address from
`site.config.json` `links`. Until it is set the link is built with a dashed
outline and goes nowhere, and `--strict` fails.

<!-- placeholders:start -->
| Placeholder | Value in site.config.json | Used on |
|---|---|---|
| FLAME_AND_SEED_URL | https://coauthor-ed.github.io/flame-and-seed/ | /courses/flame-and-seed/ |
| FORM_URL_CONTACT | https://forms.gle/VUb3457AeTm86Uu78 | /404.html /about/ /contribute/ / /how-its-made/ /learn/ /parents/ /partners/ /teach/ /courses/flame-and-seed/ /blog/03-zero-dollar-prologue/ /blog/04-zero-dollar-day-1/ /blog/05-zero-dollar-day-2/ /blog/06-zero-dollar-day-3/ /blog/07-zero-dollar-day-4/ /blog/08-zero-dollar-day-4-extra/ /blog/09-zero-dollar-epilogue/ /blog/10-zero-install-gemini-tasks/ /blog/11-inside-gemini-canvas-preview/ /blog/12-building-a-game-lesson-in-gemini-tasks/ /blog/ |
| FORM_URL_CONTRIBUTE | https://forms.gle/VUb3457AeTm86Uu78 | /contribute/ |
| FORM_URL_PARTNERS | https://forms.gle/VUb3457AeTm86Uu78 | /partners/ |
| FORM_URL_POLL01 | NOT SET | - |
| FORM_URL_TEACH | https://forms.gle/VUb3457AeTm86Uu78 | /teach/ |
| GITHUB_DISCUSSIONS_URL | https://github.com/coauthor-ed/coauthor/discussions | /about/ /contribute/ |
| GITHUB_ORG_URL | https://github.com/coauthor-ed | /404.html /about/ /contribute/ / /how-its-made/ /learn/ /parents/ /partners/ /teach/ /courses/flame-and-seed/ /blog/03-zero-dollar-prologue/ /blog/04-zero-dollar-day-1/ /blog/05-zero-dollar-day-2/ /blog/06-zero-dollar-day-3/ /blog/07-zero-dollar-day-4/ /blog/08-zero-dollar-day-4-extra/ /blog/09-zero-dollar-epilogue/ /blog/10-zero-install-gemini-tasks/ /blog/11-inside-gemini-canvas-preview/ /blog/12-building-a-game-lesson-in-gemini-tasks/ /blog/ |
| PARENT_GUIDE_BACKUP_URL | /coauthor/#/guides/backing-up-progress | /parents/ |
| PARENT_GUIDE_COURSE_SOURCE_URL | /coauthor/#/guides/adding-a-course-source | /parents/ |
| PARENT_GUIDE_DASHBOARD_URL | /coauthor/#/guides/reading-the-parent-dashboard | /parents/ |
| PARENT_GUIDE_PROFILES_URL | /coauthor/#/guides/profiles-and-parental-gate | /parents/ |
| WHATSAPP_POLL01_URL | NOT SET | - |
<!-- placeholders:end -->

`OG_IMAGE_*` in `og.json` are not used: every page shares `assets/og.jpg`.

## Fonts and art

Source Serif 4, Nunito and Fredoka (SIL OFL 1.1, licences in assets/fonts/).
The Flame and the Seed images are from the course (CC BY 4.0).
