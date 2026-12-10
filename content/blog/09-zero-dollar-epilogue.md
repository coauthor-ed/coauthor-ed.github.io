---
title: Epilogue: What my final paid check caught
slug: 09-zero-dollar-epilogue
path: /blog/09-zero-dollar-epilogue/
og: blog-09
date: 2026-12-07
tags: [contribute, teach]
door: contribute
---

# Epilogue: What my final paid check caught

And what I changed in the free authoring kit so the next chapter avoids those mistakes on its own.

*Part 6 of 7 (Final). Previous: [Day 4 (Extra)](/blog/08-zero-dollar-day-4-extra/).*

In the [Prologue](/blog/03-zero-dollar-prologue/), I said I would be honest if I touched a paid model at the end. Here is the exact split between what `$0` free AI built and what a paid model changed right before I published the chapter.

## What the final paid check actually found

After the free-tier build and polish passes wrapped up, I ran **one single visual audit** with a paid frontier model across all 30 full-resolution screenshots, 5 lessons, and the 40-question bank.

Here is everything it touched:

| What it caught | Exact changes |
|---|---|
| **4 bugs in the shared kit** | Fixed text contrast and spawning overlaps in the shared arcade game templates, fixed a British-spelling alignment bug (`centre`), and fixed a screenshot-cropping bug that had been hiding half of wide scenes from the AI's own visual reviewer. |
| **7 small last-mile tweaks** | Tightened one opening paragraph in Lesson 2, nudged spacing and pointer alignment on five labs, and added a clearer start hint on one Lesson 5 scene. |
| **4 one-line mini-game flags** | Marked four self-checking mini-games so the player stopped showing a duplicate "Check" button. |

So the real numbers are: **`$0` free models built roughly 98% of a 5-lesson, 30-scene, 40-question chapter** (with help from `tinsel-alpha`'s generous temporary quota on Day 4 Extra; on ordinary daily caps the same work just takes a few more evenings). One paid visual pass caught the last 2% of polish, and more usefully, caught 4 bugs in my own kit.

## Teaching the kit to catch those problems automatically

I didn't want the next person to need a paid audit at all, so I turned every recurring mistake from those five days into automatic checks inside the kit.

One habit showed up constantly: if you ask a free model to build a lab on chemistry indicators (litmus, phenolphthalein, methyl orange), its default instinct is to draw a giant 36-cell spreadsheet table instead of actual lab equipment. So I updated the checker to automatically reject spreadsheet grids and tall scrolling walls before a scene can pass.

## Testing the new checks on a fresh chapter (zero human edits)

To see whether those new rules actually worked, I started a brand-new free session on **Chapter 2: Acids, Bases and Salts (Lesson 1)** and didn't touch a single file by hand.

<!-- compare: /assets/img/showcase/arm-a-spreadsheet.png | Before the new checker: a 36-cell spreadsheet grid | /assets/img/showcase/arm-c-deepseek-light.png | After the new checker (DeepSeek Free, $0): an interactive clamped test tube -->

Before the new check, the model built a wall of 36 spreadsheet cells. Afterward, **the exact same free model (`deepseek-v4.1-flash-free`)** built a single-screen interactive clamped test tube with an indicator strip on its first pass, in under 30 minutes, with zero polish errors, for **`$0.00`**.

<!-- compare: /assets/img/showcase/arm-c-tinsel-light.png | Light mode (tinsel-alpha-free, 6m 22s, $0) | /assets/img/showcase/arm-c-deepseek-dark.png | Dark mode (deepseek-v4.1-flash-free, 0 polish errors, $0) -->

Both light mode and dark mode came out clean without an extra polish pass or a paid model.

If you want to try the same local setup yourself, everything is documented step by step in the authoring guide below.

<!-- pager: /blog/08-zero-dollar-day-4-extra/ | Day 4 (Extra): Practice bank & 14-scene cleanup || /blog/10-zero-install-gemini-tasks/ | Next: Trying to build a chapter without installing anything -->

[Play the live chapter](https://coauthordeveloper.github.io/cbse10-chemical-reactions/) [Try a few slides](https://coauthor-ed.github.io/coauthor/#/taste?src=https%3A%2F%2Fcoauthordeveloper.github.io%2Fcbse10-chemical-reactions%2Fmanifest.json&module=chemical-reactions) [Watch the recordings](/contribute/guide/showcase.html) [Open the authoring guides](/contribute/guide/) [GitHub source](https://github.com/coauthordeveloper/cbse10-chemical-reactions)
