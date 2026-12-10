/* Track 1 data: One-Time Windows Setup (WSL2 + Docker Desktop)
   Edit focus coordinates, copy, or timestamps here — no HTML changes needed. */
window.COAUTHOR_WINDOWS_GUIDE = {
  trackId: "windows-setup",
  storeKey: "coauthor-track-windows-v1",
  osAware: false,
  aiContext: {
    guideName: "Part 1: One-Time Windows Setup (WSL2 Ubuntu + Docker Desktop)",
    rules: [
      "Docker Desktop MUST use the WSL 2 backend (do NOT suggest Hyper-V or Windows Containers).",
      "Docker commands run inside the Ubuntu (WSL) terminal without sudo, NOT in PowerShell or CMD.",
      "Keep all project folders inside Ubuntu WSL (~/coauthor-projects), never on C:\\."
    ]
  },
  chapters: [
    { id: "overview", title: "Overview" },
    { id: "wsl",      title: "1. Ubuntu (WSL)" },
    { id: "docker",   title: "2. Docker Desktop" }
  ],
  beats: [
    {
      chapter: "overview",
      where: "gui",
      whereLabel: "Windows 10 / 11",
      title: "One-time Windows setup for CoAuthor Kit",
      copy: [
        "Before authoring your first lesson, Windows needs two free foundations: <strong>Ubuntu (WSL2)</strong> and <strong>Docker Desktop</strong>. Together they let you run CoAuthor's pre-packaged workshop without installing Node, Python, browsers, or PDF tools by hand.",
        "You only do this setup <strong>once</strong>. Your exact beat saves automatically — even across the Windows restart in Step 1."
      ],
      tip: { kind: "tip", label: "Already on Ubuntu or macOS?", text: "Skip straight to Part 2: Author a Course (using the switcher in the top bar) once Docker is installed." },
      nextLabel: "Start Step 1 \u2192",
      media: {
        kind: "diagram",
        label: "What you will set up in ~25 minutes",
        foot: "Tip: snap this browser window to the left half of your monitor and your terminal to the right half.",
        hint: "Use \u2190 / \u2192 keys"
      }
    },

    /* ---------- 1. UBUNTU (WSL) ---------- */
    {
      chapter: "wsl",
      where: "win",
      whereLabel: "Windows Admin",
      title: "Open Command Prompt as Administrator",
      copy: [
        "First we turn on Windows' built-in Linux environment (<strong>Ubuntu / WSL</strong>), where Docker and the CoAuthor workshop run at full speed.",
        "Press the <strong>Windows key</strong>, type <code>cmd</code>, and click <strong>Run as administrator</strong>."
      ],
      media: {
        kind: "image",
        label: "Windows Start menu",
        src: "./media/screenshots/wsl-ubuntu-install/wsl-01.png",
        focus: { x: 45, y: 41, w: 30, h: 8, label: "Click Run as administrator" },
        foot: "Regular Command Prompt cannot enable WSL — make sure to choose Administrator.",
        hint: "Click image to zoom"
      },
      learnMore: [
        {
          title: "What is WSL2 (Ubuntu on Windows)? Will it change my PC?",
          body: "WSL2 is Microsoft's official built-in Linux feature for Windows 10/11. It does <b>not</b> dual-boot, wipe your drive, or replace Windows — it simply lets you open an Ubuntu terminal window right alongside Edge and Explorer, and stops completely whenever you close it."
        }
      ],
      help: [
        { title: "Why Administrator?", body: "Turning on Windows Subsystem for Linux enables a built-in Windows feature, so Windows asks for administrator permission once." }
      ]
    },
    {
      chapter: "wsl",
      where: "win",
      whereLabel: "Windows Admin",
      title: "Click Yes on the prompt, then install Ubuntu",
      copy: [
        "Click <strong>Yes</strong> on the blue User Account Control popup.",
        "In the black Administrator Command Prompt that opens, paste the command below and press <strong>Enter</strong>."
      ],
      cmd: { label: "Administrator Command Prompt", text: "wsl --install -d Ubuntu" },
      media: {
        kind: "image",
        label: "Windows \u00b7 User Account Control",
        src: "./media/screenshots/wsl-ubuntu-install/wsl-04.png",
        focus: { x: 5, y: 78, w: 46, h: 15, label: "Click Yes" },
        foot: "Windows shows this prompt whenever an installer enables system features.",
        hint: "Click image to zoom"
      },
      help: [
        { title: "'wsl --install' says virtualization is off", body: "Press Ctrl+Shift+Esc (Task Manager) \u2192 Performance \u2192 CPU and check 'Virtualization: Enabled'. If Disabled, enable Intel VT-x or AMD SVM in your PC's BIOS." },
        { title: "Command not recognised on older Windows 10", body: "Run Windows Update until Settings \u2192 System \u2192 About shows Version 22H2, then run wsl --update." }
      ]
    },
    {
      chapter: "wsl",
      where: "win",
      whereLabel: "Windows Admin",
      title: "Wait for the success line, then restart Windows",
      copy: [
        "Give it a couple of minutes to install Virtual Machine Platform, WSL, and Ubuntu.",
        "When the highlighted line appears, save any open work and <strong>restart your PC</strong>. Reopen this page afterwards — it resumes right on the next beat."
      ],
      tip: { kind: "ok", label: "Look for:", text: "The requested operation is successful. Changes will not be effective until the system is rebooted." },
      nextLabel: "I restarted \u2014 Continue \u2192",
      media: {
        kind: "image",
        label: "Administrator: Command Prompt",
        src: "./media/screenshots/wsl-ubuntu-install/wsl-06.png",
        focus: { x: 0, y: 66, w: 96, h: 13, label: "Wait for this line, then reboot" },
        foot: "Do not close the window early — wait until the C:\\Windows\\system32> prompt returns.",
        hint: "Click image to zoom"
      }
    },
    {
      chapter: "wsl",
      where: "gui",
      whereLabel: "Automatic after reboot",
      title: "Let Ubuntu finish downloading automatically",
      copy: [
        "Right after you sign back into Windows, a small <code>wsl.exe</code> window opens on its own and downloads Ubuntu.",
        "Just wait for the progress bar to reach 100% — no clicks needed."
      ],
      media: {
        kind: "image",
        label: "Windows \u00b7 Post-reboot download",
        src: "./media/screenshots/wsl-ubuntu-install/wsl-07-after-reboot.png",
        focus: { x: 1, y: 27, w: 98, h: 48, label: "Wait for 100% (2\u20135 min)" },
        foot: "Runs automatically once after restarting Windows.",
        hint: "Click image to zoom"
      },
      help: [
        { title: "The window didn't pop up after reboot", body: "Open the Start menu, type Ubuntu, and click the orange Ubuntu app to trigger the download manually." }
      ]
    },
    {
      chapter: "wsl",
      where: "wsl",
      whereLabel: "Ubuntu (WSL)",
      title: "Create your Ubuntu username and password",
      copy: [
        "Pick a short lowercase username (e.g. <code>user</code> or your first name) and a password. Type <code>n</code> when asked about Canonical metrics.",
        "When the green prompt appears at the bottom, Ubuntu is ready!"
      ],
      tip: { kind: "tip", label: "Normal Linux quirk:", text: "Passwords stay completely invisible as you type (no stars or dots). Type carefully and press Enter." },
      media: {
        kind: "image",
        label: "Ubuntu \u00b7 First-time setup",
        src: "./media/screenshots/wsl-ubuntu-install/wsl-08.png",
        focus: { x: 1, y: 25, w: 48, h: 16, label: "Set username & password" },
        foot: "Once the green user@DESKTOP:...$ prompt appears, Step 1 is complete.",
        hint: "Click image to zoom"
      }
    },

    /* ---------- 2. DOCKER DESKTOP ---------- */
    {
      chapter: "docker",
      where: "gui",
      whereLabel: "Browser",
      title: "Download Docker Desktop for Windows",
      copy: [
        "Open <a href='https://www.docker.com/products/docker-desktop/' target='_blank' rel='noopener'>docker.com/products/docker-desktop</a>, click <strong>Download Docker Desktop</strong>, and choose <strong>Download for Windows &ndash; AMD64</strong> (pick ARM64 only on Snapdragon ARM laptops)."
      ],
      tip: { kind: "tip", label: "On a work or university laptop?", text: "Docker Desktop is free for personal, education, and small-org use. If IT blocks it, Rancher Desktop is a free open-source drop-in alternative." },
      media: {
        kind: "image",
        label: "Edge \u00b7 docker.com",
        src: "./media/screenshots/docker-install/docker-install-03.png",
        focus: { x: 1, y: 85, w: 40, h: 9, label: "Choose Windows \u2013 AMD64" },
        foot: "Most Intel and AMD Windows PCs use the AMD64 download.",
        hint: "Click image to zoom"
      }
    },
    {
      chapter: "docker",
      where: "gui",
      whereLabel: "Windows Installer",
      title: "Keep WSL 2 selected during installation",
      copy: [
        "Run the downloaded installer. Keep <strong>Per-user installation (Recommended)</strong> and <strong>WSL 2</strong> selected, click <strong>OK</strong>, and click <strong>Close</strong> when <em>Installation succeeded</em> appears."
      ],
      media: {
        kind: "image",
        label: "Docker Desktop Installer",
        src: "./media/screenshots/docker-install/docker-install-04.png",
        focus: { x: 35, y: 21, w: 30, h: 20, label: "Keep Per-user + WSL 2 selected" },
        foot: "Do not switch to Hyper-V or Windows Containers.",
        hint: "Click image to zoom"
      },
      learnMore: [
        {
          title: "Why WSL 2 instead of Hyper-V?",
          body: "The WSL 2 engine starts in seconds, works on Windows Home as well as Pro, dynamically returns unused RAM to Windows, and connects directly to your Ubuntu terminal."
        },
        {
          title: "Docker Desktop licensing & free alternatives",
          body: "Docker Desktop is free for personal use, education, non-commercial open-source, and small businesses (&lt;250 staff &amp; &lt;$10M revenue). If you are volunteering on a large-company laptop where Docker Desktop is blocked, <b>Rancher Desktop</b> (free, Apache-2.0) is a drop-in alternative that runs the exact same CoAuthor container."
        }
      ]
    },
    {
      chapter: "docker",
      where: "gui",
      whereLabel: "Docker Desktop",
      title: "Wait for 'Engine running', then open Settings",
      copy: [
        "Launch <strong>Docker Desktop</strong> from the Start menu. Accept the terms and skip sign-in or surveys if offered (no Docker account is needed).",
        "Wait for the green <strong>Engine running</strong> bar in the bottom-left corner, then click <strong>Settings</strong>."
      ],
      media: {
        kind: "image",
        label: "Docker Desktop \u00b7 Home",
        src: "./media/screenshots/docker-install/docker-install-09.png",
        focus: { x: 1, y: 60, w: 19, h: 8, label: "Open Settings" },
        foot: "Make sure the bottom-left says 'Engine running' first.",
        hint: "Click image to zoom"
      }
    },
    {
      chapter: "docker",
      where: "gui",
      whereLabel: "Docker Desktop Settings",
      title: "Connect Docker to your Ubuntu terminal",
      copy: [
        "In Settings, open <strong>WSL integration</strong> on the right, toggle <strong>Enable integration with my default WSL distro</strong> ON, and click <strong>Apply</strong>."
      ],
      media: {
        kind: "image",
        label: "Docker Desktop \u00b7 WSL integration",
        src: "./media/screenshots/docker-install/docker-install-11.png",
        focus: { x: 3, y: 58, w: 95, h: 17, label: "Toggle ON, then click Apply" },
        foot: "Bridges Docker Desktop directly into Ubuntu so you never need sudo.",
        hint: "Click image to zoom"
      }
    },
    {
      chapter: "docker",
      where: "wsl",
      whereLabel: "Ubuntu (WSL)",
      title: "Verify Docker from Ubuntu — and you're ready!",
      copy: [
        "Open <strong>Ubuntu</strong> from the Start menu and run both checks below. Watch the live synced commentary follow along with the recording."
      ],
      cmd: { label: "Run inside Ubuntu (WSL)", text: "docker run --rm hello-world\ndocker compose version" },
      chapters: [
        {
          t: 0, end: 14.5,
          title: "1. Run hello-world test",
          body: "Confirms Ubuntu talks to Docker Desktop and prints 'Hello from Docker!' with no sudo.",
          focus: { x: 0, y: 0, w: 72, h: 20, label: "Look for 'Hello from Docker!'" }
        },
        {
          t: 14.5, end: 18,
          title: "2. Check Docker Compose",
          body: "Confirms the Compose plugin (needed to start the CoAuthor container) is ready.",
          focus: { x: 0, y: 55, w: 60, h: 18, label: "Docker Compose version printed" }
        }
      ],
      handoff: {
        title: "Windows setup complete!",
        sub: "You never have to repeat these steps. Ready to author your first chapter?",
        cta: "Part 2: Author a Course \u2192",
        href: "./author-course.html"
      },
      nextLabel: "Continue to Part 2 \u2192",
      media: {
        kind: "cast",
        label: "Ubuntu Terminal \u00b7 Live Verification (18s)",
        cast: "./media/casts/T-w01-wsl-check.cast",
        startAt: 0,
        endAt: 17.8,
        foot: "Click any commentary card on the left to jump right to that moment.",
        hint: "Synced cast \u00b7 18s"
      },
      help: [
        {
          title: "Error: 'failed to connect to the docker API at npipe:////./pipe/dockerDesktopLinuxEngine'",
          body: "Start Docker Desktop from Windows Start, wait for 'Engine running' (bottom-left), verify Settings \u2192 WSL integration is ON, then retry.",
          img: "./media/screenshots/docker-troubleshoot/docker-troubleshoot-01.png"
        }
      ]
    }
  ]
};
