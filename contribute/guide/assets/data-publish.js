/* Track 3 data: Publish Your Course on GitHub (OS-Neutral: Windows WSL, Linux & macOS)
   Blueprint: coauthor/docs/sprints/wip/opencode-free-showcase/GITHUB-PUBLISH-RUNBOOK.md */
window.COAUTHOR_PUBLISH_GUIDE = {
  trackId: "github-publish",
  storeKey: "coauthor-track-publish-v1",
  osAware: true,
  aiContext: {
    guideName: "Part 3: Publish a CoAuthor Course on GitHub Pages",
    rules: [
      "Never push the raw authoring workspace or copyrighted textbook PDFs to a public repo — always export first via next.mjs --run-export into a clean publish folder.",
      "Use a GitHub noreply email (12345678+<username>@users.noreply.github.com) and never embed a Personal Access Token (PAT) in a git remote URL.",
      "Always include an empty .nojekyll file at the root of the published repo so GitHub Pages serves every asset cleanly."
    ]
  },
  chapters: [
    { id: "overview", title: "Overview" },
    { id: "auth",     title: "1. Account & Auth" },
    { id: "export",   title: "2. Clean Export" },
    { id: "pages",    title: "3. Push & Pages" },
    { id: "live",     title: "4. Play Live" }
  ],
  beats: [
    {
      chapter: "overview",
      where: "gui",
      whereLabel: { win: "Browser + Container", linux: "Browser + Container", mac: "Browser + Container" },
      title: "Publish your finished chapter for free on GitHub Pages",
      copy: {
        win: [
          "CoAuthor courses are <strong>100% static files</strong> — no server, no database, and no GitHub Actions needed.",
          "In about 15 minutes the first time (and 2 minutes for updates), you will export a spotless learner-facing bundle, push it to a public GitHub repo, turn on GitHub Pages, and play it live in CoAuthor."
        ],
        linux: [
          "CoAuthor courses are <strong>100% static files</strong> — no server, no database, and no GitHub Actions needed.",
          "In about 15 minutes the first time (and 2 minutes for updates), you will export a spotless learner-facing bundle, push it to a public GitHub repo, turn on GitHub Pages, and play it live in CoAuthor."
        ],
        mac: [
          "CoAuthor courses are <strong>100% static files</strong> — no server, no database, and no GitHub Actions needed.",
          "In about 15 minutes the first time (and 2 minutes for updates), you will export a spotless learner-facing bundle, push it to a public GitHub repo, turn on GitHub Pages, and play it live in CoAuthor."
        ]
      },
      tip: {
        win:   { kind: "ok", label: "Works anywhere:", text: "The same static folder works identically on GitHub Pages, Cloudflare Pages, or Netlify." },
        linux: { kind: "ok", label: "Works anywhere:", text: "The same static folder works identically on GitHub Pages, Cloudflare Pages, or Netlify." },
        mac:   { kind: "ok", label: "Works anywhere:", text: "The same static folder works identically on GitHub Pages, Cloudflare Pages, or Netlify." }
      },
      learnMore: [
        {
          title: "Why we export to a separate publish folder",
          body: "Your authoring repo holds kit tools, draft logs, and source textbook PDFs. Running <code>--run-export</code> copies <em>only</em> the approved learner-facing JSON, interactive scenes, and media into a clean folder so copyrighted source PDFs and scratch files never reach GitHub."
        },
        {
          title: "Example names used in this track",
          body: "We use <code>chemical-reactions</code> as the bundle ID and <code>cbse10-chemical-reactions</code> as the public GitHub repo name. Swap in your own bundle ID and repo name whenever you run the commands."
        }
      ],
      nextLabel: "Start Step 1 \u2192",
      media: {
        kind: "diagram",
        label: "The 4-step static publishing loop",
        foot: "Static files only — zero build servers, zero hosting fees.",
        hint: "Use \u2190 / \u2192 keys"
      }
    },

    /* ---------- 1. ACCOUNT & AUTH ---------- */
    {
      chapter: "auth",
      where: "gui",
      whereLabel: "GitHub in Browser",
      title: "Hide your personal email & set Git identity",
      copy: [
        "Sign in to your personal GitHub account (or create one at <code>github.com/signup</code>), then open <strong>Settings &rarr; Emails</strong> (<code>github.com/settings/emails</code>).",
        "Tick <strong>Keep my email addresses private</strong> and <strong>Block command line pushes that expose my email</strong>, copy your <code>@users.noreply.github.com</code> address, and configure Git inside your container."
      ],
      cmd: {
        label: "Run inside the container (coauthor:workspace$)",
        text: "# Replace with your own name and the noreply email you copied from GitHub:\ngit config --global user.name \"Your Display Name\"\ngit config --global user.email \"YOUR_ID+YOUR_USERNAME@users.noreply.github.com\"\ngit config --global --list"
      },
      tip: {
        kind: "tip",
        label: "One personal account:",
        text: "GitHub's Terms of Service allow one free personal account per person — use your existing account with your noreply email."
      },
      learnMore: [
        {
          title: "Why use GitHub's noreply email?",
          body: "Every Git commit records an author email publicly in the repo history. Using GitHub's <code>@users.noreply.github.com</code> address keeps your personal inbox completely private while still linking commits to your GitHub profile."
        }
      ],
      media: {
        kind: "image",
        src: "./media/screenshots/publish/01-github-email-config.png",
        alt: "GitHub Settings -> Emails with Keep my email addresses private and Block command line pushes turned on",
        label: "GitHub Settings · Emails -> both privacy toggles ON",
        foot: "Copy your @users.noreply.github.com address and set it via git config inside the container.",
        hint: "Click image to zoom"
      }
    },
    {
      chapter: "auth",
      where: "gui",
      whereLabel: "GitHub in Browser",
      title: "Create an empty public repository",
      copy: [
        "Open <strong><code>https://github.com/new</code></strong> in your browser and create a new <strong>Public</strong> repository (for example, <code>cbse10-chemical-reactions</code>).",
        "Leave <strong>Add a README</strong>, <strong>Add .gitignore</strong>, and <strong>Choose a license</strong> all <strong>OFF</strong> — your clean export already brings its own files and license."
      ],
      tip: {
        kind: "ok",
        label: "Why create it before auth?",
        text: "Creating the empty repo first lets you optionally lock a Fine-Grained Personal Access Token to ONLY this single repository."
      },
      learnMore: [
        {
          title: "Why must the repository be Public?",
          body: "GitHub Pages is free for public repositories on all GitHub accounts, and public hosting allows any student or parent to load your course URL directly in CoAuthor without logging in."
        }
      ],
      media: {
        kind: "image",
        src: "./media/screenshots/publish/02-github-new-repo.png",
        alt: "GitHub Create a new repository form with Public visibility and README, gitignore, and license all off",
        label: "github.com/new · Public repo, all initializers OFF",
        foot: "Click Create repository, then copy your repo's HTTPS URL (https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git).",
        hint: "Click image to zoom"
      }
    },
    {
      chapter: "auth",
      where: "ctr",
      whereLabel: "Inside Container",
      title: "Authenticate the container to GitHub",
      copy: [
        "The easiest option is the pre-installed GitHub CLI (<code>gh auth login</code>). Choose <strong>GitHub.com &rarr; HTTPS &rarr; Authenticate Git: Yes &rarr; Login with a web browser</strong> and enter the 8-character code at <code>github.com/login/device</code>.",
        "Credentials are saved in your private mounted <code>./home/.config/gh/</code> folder so they persist across container restarts."
      ],
      cmd: {
        label: "Run inside the container (coauthor:workspace$)",
        text: "gh auth login\ngh auth status"
      },
      tip: {
        kind: "tip",
        label: "Want single-repo isolation?",
        text: "Click 'Why & details' below for Option B: a Fine-Grained PAT scoped strictly to Contents (Read & write) on this one repo."
      },
      learnMore: [
        {
          title: "Option B: Single-Repo Fine-Grained PAT (tightest security)",
          body: "Go to <code>github.com/settings/personal-access-tokens/new</code>, choose <b>Only select repositories</b> &rarr; pick your course repo, grant <b>Contents: Read and write</b> (all other permissions: No access), then run <code>git config --global credential.helper store</code> and store it via <code>git credential approve</code>. Never put a PAT inside a <code>git remote</code> URL!"
        }
      ],
      troubleshoot: [
        {
          symptom: "git push says 'Authentication failed'",
          fix: "Run <code>gh auth status</code> to confirm you are logged in over HTTPS, or verify your Fine-Grained PAT has <b>Contents: Read and write</b> on the exact repository."
        }
      ],
      media: {
        kind: "cast",
        cast: "./media/casts/T-p01-gh-auth.cast",
        label: "Real terminal recording · git config + gh auth login",
        foot: "Device-code sign-in works from any browser — finishes with 'Logged in to github.com' over HTTPS.",
        hint: "Interactive terminal recording"
      }
    },

    /* ---------- 2. CLEAN EXPORT ---------- */
    {
      chapter: "export",
      where: "ctr",
      whereLabel: "Inside Container",
      title: "Validate and approve your finished chapter",
      copy: [
        "Inside your authoring repo (e.g. <code>/workspace/cbse10-science</code>), confirm whole-chapter validation passes with <strong>0 errors</strong> and approve the learner-facing files after you have previewed them.",
        "Approval switches files from <code>ai-draft</code> to <code>human-approved</code> so the static exporter includes them."
      ],
      cmd: {
        label: "Run inside your authoring repo",
        text: "# Swap 'cbse10-science' for your authoring folder and 'chemical-reactions' for your chapter ID:\ncd /workspace/cbse10-science\nnode tools/staged-generation/module-check.mjs chemical-reactions\nnode tools/operator/approve.mjs --bundle chemical-reactions --all --yes"
      },
      tip: {
        kind: "ok",
        label: "Preview first:",
        text: "Run approve.mjs without --yes first if you want a dry-run list of every file switching to human-approved."
      },
      media: {
        kind: "cast",
        cast: "./media/casts/T-p02a-validate.cast",
        label: "Real terminal recording · module-check + approve",
        foot: "PASS: 1 module, 5 lessons; 151 files verified human-approved.",
        hint: "Human stays in charge of approval"
      }
    },
    {
      chapter: "export",
      where: "ctr",
      whereLabel: "Inside Container",
      title: "Export a spotless static folder & add .nojekyll",
      copy: [
        "Run <code>--run-export</code> into a separate publish folder outside your authoring repo, add an empty <code>.nojekyll</code> file, and verify that zero PDFs, casts, or logs slipped in.",
        "This folder is the <em>only</em> directory you will push to GitHub."
      ],
      cmd: {
        label: "Run inside the container",
        text: "# Swap 'chemical-reactions' for your chapter ID and 'YOUR_REPO_NAME' for your GitHub repo name:\nnode tools/staged-generation/next.mjs --bundle chemical-reactions --run-export /workspace/publish/YOUR_REPO_NAME\ncd /workspace/publish/YOUR_REPO_NAME\ntouch .nojekyll\nfind . -type f \\( -iname \"*.pdf\" -o -iname \"*.cast*\" -o -iname \"*.log\" \\)"
      },
      tip: {
        kind: "ok",
        label: "Expected output:",
        text: "The find command must print NOTHING (zero PDFs, zero .cast files, zero logs). Note whether manifest.json is at root or under chemical-reactions/manifest.json."
      },
      learnMore: [
        {
          title: "Why touch .nojekyll?",
          body: "By default, GitHub Pages runs Jekyll, which silently ignores files or folders starting with an underscore (<code>_</code>). An empty <code>.nojekyll</code> file tells GitHub Pages to serve every static file verbatim."
        }
      ],
      media: {
        kind: "cast",
        cast: "./media/casts/T-p02-export.cast",
        label: "Real terminal recording · --run-export + .nojekyll + PDF check",
        foot: "Exports learner-facing JSON & scenes, adds .nojekyll, and verifies zero PDFs or logs slipped in.",
        hint: "Zero source PDFs in publish/"
      }
    },

    /* ---------- 3. PUSH & PAGES ---------- */
    {
      chapter: "pages",
      where: "ctr",
      whereLabel: "Inside Container",
      title: "Commit and push to GitHub",
      copy: [
        "Initialize a fresh Git repository inside <code>/workspace/publish/YOUR_REPO_NAME</code>, commit all exported files on <code>main</code>, and push to the empty GitHub repo you created in Step 1.2.",
        "Because authentication is already saved, <code>git push</code> completes cleanly with no password prompts."
      ],
      cmd: {
        label: "Run inside /workspace/publish/YOUR_REPO_NAME",
        text: "# Replace YOUR_USERNAME and YOUR_REPO_NAME with your own GitHub username and repo name:\ngit init -b main\ngit add .\ngit commit -m \"Initial publish: my CoAuthor chapter\"\ngit remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git\ngit push -u origin main"
      },
      troubleshoot: [
        {
          symptom: "push declined due to email privacy restrictions",
          fix: "Set <code>git config --global user.email \"&lt;id&gt;+&lt;user&gt;@users.noreply.github.com\"</code>, then run <code>git commit --amend --reset-author --no-edit</code> and push again."
        },
        {
          symptom: "dubious ownership git error",
          fix: "Run <code>git config --global --add safe.directory '*'</code> (already pre-seeded in <code>coauthor-container:v1</code>)."
        }
      ],
      media: {
        kind: "cast",
        cast: "./media/casts/T-p03-git-push.cast",
        label: "Real terminal recording · git init, commit & push to main",
        foot: "Ends cleanly with: branch 'main' set up to track 'origin/main'.",
        hint: "Replace YOUR_USERNAME & YOUR_REPO_NAME"
      }
    },
    {
      chapter: "pages",
      where: "gui",
      whereLabel: "GitHub in Browser",
      title: "Turn on GitHub Pages (Deploy from main)",
      copy: [
        "Open your repository on GitHub, click the <strong>Settings</strong> tab (top bar of the repo), and select <strong>Pages</strong> in the left sidebar.",
        "Under <strong>Build and deployment &rarr; Source</strong>, pick <strong>Deploy from a branch</strong>, choose branch <strong><code>main</code></strong> and folder <strong><code>/ (root)</code></strong>, and click <strong>Save</strong>."
      ],
      tip: {
        kind: "ok",
        label: "Wait ~60–90 seconds:",
        text: "Refresh the Pages screen until it shows 'Your site is live at https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/'. Open .../manifest.json to verify HTTP 200 JSON."
      },
      troubleshoot: [
        {
          symptom: "404 on manifest.json after enabling Pages",
          fix: "Wait 2 minutes for the first deploy; confirm Branch is <code>main</code> and folder is <code>/ (root)</code>; check if the file is at root <code>/manifest.json</code> or <code>/chemical-reactions/manifest.json</code>."
        }
      ],
      media: {
        kind: "image",
        src: "./media/screenshots/publish/05-github-pages.png",
        alt: "GitHub Pages settings showing Deploy from a branch, main branch, and /(root) folder",
        label: "Repo Settings -> Pages · Deploy from main / (root)",
        foot: "GitHub Pages serves Access-Control-Allow-Origin: * automatically — CoAuthor can load manifest.json directly.",
        hint: "Click image to zoom"
      }
    },

    /* ---------- 4. PLAY LIVE ---------- */
    {
      chapter: "live",
      where: "gui",
      whereLabel: "CoAuthor App in Browser",
      title: "Play your published chapter live in CoAuthor!",
      copy: [
        "Open <strong><code>https://coauthor-ed.github.io/coauthor/</code></strong>, go to <strong>Parent area &rarr; Settings &rarr; Course sources &rarr; Manage</strong>, paste your live <code>https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/manifest.json</code> URL, and click <strong>Add &rarr; Add it</strong>.",
        "Step through Lesson 1, try an interactive simulation, and reload offline to verify everything works cleanly. To push updates later, re-run <code>--run-export</code> into the same folder, commit, and <code>git push</code>!"
      ],
      tip: {
        kind: "ok",
        label: "Use github.io, not github.com:",
        text: "Paste https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/manifest.json — NOT the github.com repo page URL!"
      },
      learnMore: [
        {
          title: "Updating your course later (2 minutes)",
          body: "After editing a lesson, re-approve (<code>approve.mjs --bundle chemical-reactions --all --yes</code>), re-export into <code>/workspace/publish/cbse10-chemical-reactions</code> (keeping its <code>.git/</code> folder), then run <code>git add -A &amp;&amp; git commit -m \"Update\" &amp;&amp; git push</code>. GitHub Pages republishes automatically in 1–2 minutes."
        }
      ],
      nextLabel: "Back to Guide Hub \u2192",
      nextHref: "./index.html",
      media: {
        kind: "image",
        src: "./media/screenshots/publish/06-play-live-coauthor.png",
        alt: "CoAuthor Parent area Course sources dialog showing Added Chemical Reactions and Equations from coauthordeveloper.github.io",
        label: "Live CoAuthor app · loaded directly from GitHub Pages",
        foot: "Verified live with https://coauthordeveloper.github.io/cbse10-chemical-reactions/manifest.json — share your URL with any learner, free forever.",
        hint: "Click image to zoom"
      }
    }
  ]
};
