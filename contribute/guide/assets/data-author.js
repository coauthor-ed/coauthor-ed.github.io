/* Track 2 data: Author & Preview a Course (OS-Neutral: Windows WSL, Linux & macOS)
   Updated for coauthor-container:v1 (v1/install, author-start, author-preview, /kit-* commands)
   and wired to the real Day 1-4 OpenCode showcase recordings. */
window.COAUTHOR_AUTHOR_GUIDE = {
  trackId: "author-course",
  storeKey: "coauthor-track-author-v2",
  osAware: true,
  aiContext: {
    guideName: "Part 2: Author & Preview a CoAuthor Course inside coauthor-container:v1",
    rules: [
      "All CoAuthor tools (Node, Python, Playwright, PDF tools, OpenCode) run INSIDE the public Docker container (ghcr.io/coauthor-ed/coauthor-container:v1, prompt: coauthor:workspace$).",
      "The installer (curl -fsSL https://coauthor-ed.github.io/v1/install | bash) sets up ~/coauthor (inside WSL on Windows — never on C:\\, to avoid slow Docker mounts and CR/LF issues).",
      "Always enter the container with `docker compose exec author bash`, create courses with `author-start`, and preview with `author-preview`."
    ]
  },
  chapters: [
    { id: "overview", title: "Overview" },
    { id: "install",  title: "1. Install Box" },
    { id: "plan",     title: "2. Start & Plan" },
    { id: "build",    title: "3. Build & Verify" },
    { id: "revise",   title: "4. Preview & Finish" }
  ],
  beats: [
    {
      chapter: "overview",
      where: "gui",
      whereLabel: { win: "Windows (WSL) + Docker", linux: "Ubuntu / Linux + Docker", mac: "macOS + Docker" },
      title: "Author and preview a complete CoAuthor chapter",
      copy: {
        win: [
          "This guide works identically on <strong>Windows (WSL2)</strong>, <strong>Linux</strong>, and <strong>macOS</strong> — pick your OS above to tailor the tips.",
          "You will pull our pre-packaged Docker container with one command, drop in a textbook chapter PDF, steer the teaching outline, let OpenCode build and test interactive simulations, preview in your browser, and apply review fixes."
        ],
        linux: [
          "This guide works identically on <strong>Ubuntu / Linux</strong>, <strong>macOS</strong>, and <strong>Windows (WSL2)</strong> — use the OS switcher above anytime.",
          "With Docker and Docker Compose running, you will pull the public CoAuthor container with one command, drop in a chapter PDF, steer the outline, build & verify interactive scenes, and preview in your browser."
        ],
        mac: [
          "This guide works identically on <strong>macOS</strong>, <strong>Linux</strong>, and <strong>Windows (WSL2)</strong> — use the OS switcher above anytime.",
          "With Docker Desktop (or OrbStack / Colima) running on your Mac, you will pull the CoAuthor container with one command, author a chapter with OpenCode, and preview it in Safari or Chrome."
        ]
      },
      tip: {
        win:   { kind: "tip", label: "Need WSL or Docker on Windows first?", text: "Complete Part 1: Windows Setup (link in the top bar) once, then come right back here." },
        linux: { kind: "ok",  label: "Linux advantage:", text: "Your terminal is already native Linux — just make sure your user is in the docker group so docker compose runs without sudo." },
        mac:   { kind: "ok",  label: "macOS tip:", text: "Use the built-in Terminal app (or iTerm2). Docker Desktop works natively on both Apple Silicon and Intel Macs." }
      },
      learnMore: [
        {
          title: "Why use Docker instead of installing tools directly?",
          body: "CoAuthor Kit relies on Node 22, Python (Pillow + NumPy), Playwright with Chromium & Firefox, poppler PDF tools, ImageMagick, ffmpeg, and Indian-language Noto fonts. One public Docker image (<code>ghcr.io/coauthor-ed/coauthor-container:v1</code>) packages all of them identically without cluttering your PC."
        },
        {
          title: "Look for 'Why & details' on any step",
          body: "Every beat stays short and calm. Whenever you want background context or troubleshooting tips, click <b>Why &amp; details</b> or <b>Having trouble?</b> in the bottom bar."
        }
      ],
      nextLabel: "Start Step 1 \u2192",
      media: {
        kind: "diagram",
        label: "The OS-neutral CoAuthor authoring loop",
        foot: "Switch between Windows (WSL), Linux, and macOS above — tips adapt automatically.",
        hint: "Use \u2190 / \u2192 keys"
      }
    },

    /* ---------- 1. INSTALL BOX ---------- */
    {
      chapter: "install",
      where: "wsl",
      whereLabel: { win: "Ubuntu (WSL)", linux: "Linux Terminal", mac: "macOS Terminal" },
      title: "Install the CoAuthor container with one command",
      copy: {
        win: [
          "Open <strong>Ubuntu</strong> in Windows Terminal (never <code>C:\\</code>!) and run the one-line installer. It creates <code>~/coauthor</code>, pulls <code>coauthor-container:v1</code>, runs <code>author-selftest</code>, and lets you install OpenCode (or Claude Code) into your private <code>home/</code> folder."
        ],
        linux: [
          "In your Linux terminal, run the one-line installer. It creates <code>~/coauthor</code>, pulls <code>coauthor-container:v1</code>, runs <code>author-selftest</code>, and sets up your AI harness (OpenCode, Claude Code, etc.)."
        ],
        mac: [
          "In macOS Terminal, run the one-line installer. It creates <code>~/coauthor</code>, pulls <code>coauthor-container:v1</code>, runs <code>author-selftest</code>, and sets up your AI harness."
        ]
      },
      cmd: {
        win:   { label: "Run inside Ubuntu (WSL)", text: "curl -fsSL https://coauthor-ed.github.io/v1/install | bash" },
        linux: { label: "Run in your Linux terminal", text: "curl -fsSL https://coauthor-ed.github.io/v1/install | bash" },
        mac:   { label: "Run in macOS Terminal", text: "curl -fsSL https://coauthor-ed.github.io/v1/install | bash" }
      },
      tip: {
        win:   { kind: "tip", label: "Never install on C:\\:", text: "Keeping ~/coauthor inside Ubuntu's Linux filesystem prevents CR/LF script errors and makes Docker 5\u201320\u00d7 faster." },
        linux: { kind: "ok",  label: "Clean layout:", text: "AI logins live in ~/coauthor/home (private) and your courses live in ~/coauthor/work." },
        mac:   { kind: "ok",  label: "Clean layout:", text: "AI logins live in ~/coauthor/home (private) and your courses live in ~/coauthor/work." }
      },
      learnMore: [
        {
          title: "Stopping and resuming later",
          body: "Run <code>cd ~/coauthor &amp;&amp; docker compose down</code> when you finish for the day. Tomorrow, run <code>docker compose up -d</code> and <code>docker compose exec author bash</code> — it starts in 2 seconds with zero reinstall."
        },
        {
          title: "Why separate home/ and work/ folders?",
          body: "<code>home/</code> holds your AI CLI installs (OpenCode, Claude Code) and logins — treat it like a password and never share it. <code>work/</code> holds your courses and PDFs."
        }
      ],
      troubleshoot: [
        {
          symptom: "Cannot connect to the Docker daemon",
          fix: "Start Docker Desktop first (or <code>sudo systemctl start docker</code> on Linux) and wait until Docker reports running, then re-run the command."
        }
      ],
      media: {
        kind: "cast",
        cast: "./media/casts/T-01-install.cast",
        label: "Real Day 1 recording · v1/install + OpenCode check",
        foot: "One command installs the container, passes author-selftest, and verifies OpenCode inside.",
        hint: "Play / scrub anytime"
      }
    },

    /* ---------- 2. START & PLAN ---------- */
    {
      chapter: "plan",
      where: "ctr",
      whereLabel: "Inside Container",
      title: "Enter the container and start a chapter from your PDF",
      copy: [
        "Copy your textbook chapter PDF (e.g. <code>chapter_01.pdf</code>) into <code>~/coauthor/work/incoming/</code>, enter the container with <code>docker compose exec author bash</code>, and run <code>author-start</code>.",
        "The wizard asks for your course folder name, bundle ID, grade, and PDF — then scaffolds a ready-to-author course repo."
      ],
      cmd: {
        label: "Host terminal -> Inside Container (coauthor:workspace$)",
        text: "cd ~/coauthor && docker compose exec author bash\nauthor-start cbse10-science"
      },
      tip: {
        kind: "ok",
        label: "OpenCode slash commands ready:",
        text: "author-start installs /kit-status, /kit-next, /kit-lesson, /kit-continue, /kit-revise, and /kit-orch automatically."
      },
      media: {
        kind: "cast",
        cast: "./media/casts/T-02-start.cast",
        label: "Real Day 1 recording · author-start cbse10-science",
        foot: "Scaffolds cbse10-science/ and places chapter_01.pdf in courses/chemical-reactions/source/.",
        hint: "Zero manual config files"
      }
    },
    {
      chapter: "plan",
      where: "ctr",
      whereLabel: "Inside Container (OpenCode)",
      title: "Stage 1a: Scan the PDF figures & activities",
      copy: [
        "Enter your new course folder, launch <code>opencode</code> (free-tier models work!), and type <strong><code>/kit-next</code></strong>.",
        "OpenCode reads the PDF, catalogues every diagram and lab activity into <code>FIGURES.md</code>, and runs automatic checks before moving on."
      ],
      cmd: {
        label: "Inside Container (coauthor:workspace$)",
        text: "cd cbse10-science\nopencode\n# Inside OpenCode, type:\n/kit-next"
      },
      tip: {
        kind: "ok",
        label: "No prompt engineering needed:",
        text: "The /kit-next command automatically reads the exact stage brief and runs the kit's validator."
      },
      media: {
        kind: "cast",
        cast: "./media/casts/T-03-stage1a.cast",
        label: "Real Day 1 recording · Stage 1a PDF scan timelapse",
        foot: "5m 32s real run compressed to a crisp 29s VT100 timelapse.",
        hint: "Output: FIGURES.md PASS"
      }
    },
    {
      chapter: "plan",
      where: "ctr",
      whereLabel: "Inside Container (OpenCode)",
      title: "Stage 1b: Choose the teaching arc interactively",
      copy: [
        "Run <strong><code>/kit-next --interactive</code></strong>. Instead of guessing, the AI proposes three different ways to structure the chapter.",
        "You — the parent or teacher — pick the progression, adjust emphasis, and approve <code>OUTLINE.md</code> before a single slide is written."
      ],
      cmd: {
        label: "Inside OpenCode",
        text: "/kit-next --interactive"
      },
      tip: {
        kind: "tip",
        label: "Stay in the driver's seat:",
        text: "This 5-minute conversation shapes the whole chapter — ask for everyday hooks, lab demos, or specific misconceptions."
      },
      media: {
        kind: "cast",
        cast: "./media/casts/T-04-stage1b.cast",
        label: "Real Day 1 recording · Interactive Stage 1b outline",
        foot: "Human picks the STEM arc; AI writes and validates OUTLINE.md.",
        hint: "Interactive human-in-the-loop"
      }
    },

    /* ---------- 3. BUILD & VERIFY ---------- */
    {
      chapter: "build",
      where: "ctr",
      whereLabel: "Inside Container (OpenCode)",
      title: "Stage 2 & 3: Build lessons, scenes, and run Playwright + vision 3-look",
      copy: [
        "Run <strong><code>/kit-lesson L01</code></strong> (or <strong><code>/kit-continue</code></strong> if you hit a free-tier daily cap and resume tomorrow!).",
        "Subagents write lesson blocks and interactive JS simulations, test every scene in headless Playwright (light & dark mode), and visually inspect screenshots with <code>3-look</code>."
      ],
      cmd: {
        label: "Inside OpenCode",
        text: "/kit-lesson L01\n# Resuming after a daily free cap? Just run:\n/kit-continue"
      },
      tip: {
        kind: "ok",
        label: "Zero lost work on free-tier caps:",
        text: "Every lesson and scene is checkpointed to disk. Hitting a 429 limit simply pauses cleanly until tomorrow."
      },
      learnMore: [
        {
          title: "What does automated 3-look check?",
          body: "After Playwright verifies there are zero console errors and every beat renders cleanly, a vision model inspects full-resolution light & dark contact sheets for cramped text, clipped glassware, or illegible contrast."
        }
      ],
      media: {
        kind: "cast",
        cast: "./media/casts/T-05b-kit-lesson.cast",
        label: "Real Day 3 recording · /kit-lesson L02 build, Playwright & 3-look (timelapse)",
        foot: "Runs /kit-lesson L02 --concurrency 1 end-to-end, then checks $0.00 cost and orchestrator status.",
        hint: "Checkpointed & resumable"
      }
    },

    /* ---------- 4. PREVIEW, REVISE & FINISH ---------- */
    {
      chapter: "revise",
      where: "gui",
      whereLabel: "Browser (localhost:9050)",
      title: "Preview in your browser & file human review notes",
      copy: [
        "Open a second container tab (<code>docker compose exec author bash</code>) and run <strong><code>author-preview cbse10-science</code></strong>, then open <code>http://localhost:9050/dashboard.html</code>.",
        "Play the lesson like a student. Whenever you spot small text, an awkward phrase, or a visual tweak, drop a review note right on that slide."
      ],
      cmd: {
        label: "Inside Container (second terminal tab)",
        text: "author-preview cbse10-science"
      },
      tip: {
        kind: "ok",
        label: "Try light, dark & phone widths:",
        text: "The preview dashboard lets you switch themes and viewport sizes while you take notes."
      },
      media: {
        kind: "video",
        src: "./media/day-02-author-preview.mp4",
        label: "Real browser preview · dashboard, interactive slides & filing a review note",
        foot: "Opens Lesson 1 from the dashboard, toggles dark/light themes, runs the interactive lab bench, and files a review note right on the slide.",
        hint: "Use video controls to scrub"
      }
    },
    {
      chapter: "revise",
      where: "ctr",
      whereLabel: "Inside Container (OpenCode)",
      title: "Apply your review notes automatically with /kit-revise",
      copy: [
        "Back in OpenCode, run <strong><code>/kit-revise</code></strong>. The agent reads your saved review notes, edits the exact scene or block, re-runs Playwright verification, and confirms the fix visually."
      ],
      cmd: {
        label: "Inside OpenCode",
        text: "/kit-revise"
      },
      tip: {
        kind: "ok",
        label: "You stay the editor:",
        text: "Instead of wrestling with prompts, you review the finished lesson like a teacher and let /kit-revise handle the code."
      },
      media: {
        kind: "cast",
        cast: "./media/casts/T-06-revise.cast",
        label: "Real Day 3 recording · /kit-revise fixing review note n1",
        foot: "Enlarges text in LabelGameScene per review note n1 and re-verifies automatically.",
        hint: "Human review -> automated fix"
      }
    },
    {
      chapter: "revise",
      where: "ctr",
      whereLabel: "Inside Container (OpenCode)",
      title: "Finish the remaining lessons & Stage 4 export",
      copy: [
        "Repeat <code>/kit-lesson L02</code>..<code>L05</code> (or let <code>/kit-orch</code> orchestrate them), then run <code>/kit-next</code> for Stage 4 module export and whole-chapter validation.",
        "Once <code>validate.mjs</code> passes and your preview looks great, you are ready for <strong>Part 3: Publish on GitHub</strong>!"
      ],
      cmd: {
        label: "Inside OpenCode",
        text: "/kit-orch\n# When all lessons are done, export the module:\n/kit-next"
      },
      tip: {
        kind: "ok",
        label: "Optional polish & practice bank:",
        text: "You can also run /kit-polish or generate a 40-question adaptive practice bank before publishing."
      },
      nextLabel: "Continue to Part 3: Publish on GitHub \u2192",
      nextHref: "./github-publish.html",
      media: {
        kind: "cast",
        cast: "./media/casts/T-07-day4-finish.cast",
        label: "Real Day 4 recording · Wave 3 (L05 + Stage 4) finishing Ch 1",
        foot: "54m 47s real run compressed to 57s — all 5 lessons & 29 scenes passing validate.mjs for $0.00.",
        hint: "Ready for Track 3!"
      }
    }
  ]
};
