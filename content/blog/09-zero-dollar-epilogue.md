---
title: Epilogue: What our final paid check caught
slug: 09-zero-dollar-epilogue
path: /blog/09-zero-dollar-epilogue/
og: blog-09
date: 2026-12-07
tags: [contribute, teach]
door: contribute
---

# Epilogue: What our final paid check caught

And how we taught our free authoring kit to avoid those mistakes automatically next time.

*Part 6 of 7 (Final) in our build diary. Previous: [Day 4 (Extra)](/blog/08-zero-dollar-day-4-extra/).*

In the [Prologue](/blog/03-zero-dollar-prologue/), we promised to hide nothing. Here is the exact line between what `$0` free AI built and what a paid model touched right before we marked the chapter ready to publish.

## What our final paid check actually changed

After the free-tier build and polish passes finished, we ran **one holistic visual audit** using a paid frontier AI model across all 30 full-resolution screenshots, 5 lessons, and the 40-question bank.

Here is everything that final check touched:

| What it found | Exact changes made |
|---|---|
| **4 bugs in our shared kit** | Fixed text contrast and spawning overlap in our reusable arcade game templates, fixed a British-spelling alignment bug (`centre`), and fixed a screenshot-cropping bug that had been hiding half of wide scenes from the AI's own visual reviewer. |
| **7 small last-mile edits** | Tightened one opening paragraph in Lesson 2, nudged spacing/pointer alignment on five interactive labs, and added a clearer start prompt on one Lesson 5 scene. |
| **4 one-line mini-game flags** | Marked four self-checking mini-games so the player wouldn't show a duplicate "Check" button. |

That is the honest benchmark: **`$0` free models built ~98% of a real 5-lesson, 30-scene, 40-question chapter from scratch** (helped by a limited-time generous free quota on `tinsel-alpha` during Day 4 Extra, as noted in that post — on normal daily caps the same work just spreads across a few more evenings). A paid frontier eye caught the last 2% of subtle visual polish — and uncovered 4 bugs in our own tools.

## Making sure the next chapter does not need that paid check

We did not want the *next* volunteer to need a paid model at all. So we turned every defect we saw across those five days into automatic checks built right into our free authoring kit.

In particular, we noticed one bad habit free models share: when asked to build a lab about chemistry indicators (litmus, phenolphthalein, methyl orange), an unconstrained model loves to build a boring 36-cell spreadsheet table instead of real lab equipment. So we taught our checker to **reject spreadsheet-style grids and tall scrolling walls automatically** before a scene is ever accepted.

## Proof on a brand-new chapter (zero human edits)

To test whether those new rules actually work, we pointed a brand-new free session at **Chapter 2: Acids, Bases and Salts (Lesson 1)** with zero human edits.

<!-- compare: /assets/img/showcase/arm-a-spreadsheet.png | Before our new checker: a 36-cell spreadsheet grid | /assets/img/showcase/arm-c-deepseek-light.png | After our new checker (DeepSeek Free, $0): an interactive clamped test tube -->

Look at that difference. Before the new checker, the AI built a wall of 36 spreadsheet cells. After adding the automatic checks, **the exact same free-tier model (`deepseek-v4.1-flash-free`)** built a single-screen interactive clamped test tube with an indicator strip on its very first pass — in under 30 minutes, with zero polish failures, for **`$0.00`**.

<!-- compare: /assets/img/showcase/arm-c-tinsel-light.png | Light mode (tinsel-alpha-free, 6m 22s, $0) | /assets/img/showcase/arm-c-deepseek-dark.png | Dark mode (deepseek-v4.1-flash-free, 0 polish errors, $0) -->

Both light mode and dark mode passed every check automatically — no extra polish pass and no paid model needed.

## Your turn

You do not need a paid AI plan or a weekend of developer setup to build an interactive chapter for your child. Pull the free container, pick one chapter, and follow our three calm tracks.

<!-- pager: /blog/08-zero-dollar-day-4-extra/ | Day 4 (Extra): Practice bank & 14-scene makeover || /blog/10-zero-install-gemini-tasks/ | Next: Building a chapter with zero installs (Gemini Tasks) -->

[Play the live chapter](https://coauthordeveloper.github.io/cbse10-chemical-reactions/) [Try a few slides](https://coauthor-ed.github.io/coauthor/#/taste?src=https%3A%2F%2Fcoauthordeveloper.github.io%2Fcbse10-chemical-reactions%2Fmanifest.json&module=chemical-reactions) [Watch the real recordings](/contribute/guide/showcase.html) [Start the 3-Track Authoring Guide](/contribute/guide/) [GitHub source](https://github.com/coauthordeveloper/cbse10-chemical-reactions)
