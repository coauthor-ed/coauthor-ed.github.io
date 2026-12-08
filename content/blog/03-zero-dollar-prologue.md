---
title: Can a parent build a full Class 10 Science chapter for $0? (Prologue)
slug: 03-zero-dollar-prologue
path: /blog/03-zero-dollar-prologue/
og: blog-03
date: 2026-12-01
tags: [contribute, teach]
door: contribute
---

# Can a parent build a full Class 10 Science chapter for $0?

*Part 0 of 7 in our build diary. Want to see the finished result first? [Play the live chapter](https://coauthordeveloper.github.io/cbse10-chemical-reactions/) or [try a few slides](https://coauthor-ed.github.io/coauthor/#/taste?src=https%3A%2F%2Fcoauthordeveloper.github.io%2Fcbse10-chemical-reactions%2Fmanifest.json&module=chemical-reactions).*

If you ask a parent or teacher to help build free interactive lessons for children, the first barrier is rarely willingness. It is the weekend tax: installing half a dozen developer tools on a laptop, wrestling with setup errors, and then paying for an AI subscription just to see if the whole thing works.

We wanted to test a simpler promise. Could someone start on a plain Windows laptop, run one setup command, and turn a real textbook chapter into a full interactive course using **only free AI models**?

Not a two-slide toy demo. A complete Class 10 Science chapter — five lessons, interactive lab simulations, questions that check understanding, and a 40-question practice bank — built in the open over a few days.

## Why we picked Chemical Reactions and Equations

We looked at the Class 10 NCERT Science textbook and weighed three chapters: *Carbon and its Compounds*, *Magnetic Effects of Electric Current*, and *Chemical Reactions and Equations*.

*Carbon and its Compounds* is huge — seven long lessons, too big for a first free-tier trial. *Magnetic Effects* relies heavily on 3D hand rules and curved magnetic field lines, which free AI models still struggle to draw cleanly from scratch.

**Chapter 1 — Chemical Reactions and Equations** hit the sweet spot. It is 16 pages of foundational chemistry, and our open-source authoring kit already comes with ready-made building blocks for test tubes, flasks, molecules, and pan balances, plus a list of common student misconceptions (like thinking a burning candle loses mass into thin air).

## Our four ground rules

Before running a single command, we wrote down four rules:

1. **Use the exact public setup.** No hidden shortcuts — everything runs inside the same free Docker box any volunteer can pull with one command.
2. **Stick to `$0` free AI for the build.** We used free models on OpenCode (`deepseek-v4.1-flash-free`, `hy4-flash-free`, `tinsel-alpha-free`) and lived with their daily rate limits instead of switching to a paid key.
3. **Record the real terminals.** So anyone curious can watch what actually happens, waiting spinners and all.
4. **Keep an honest receipt.** If something breaks, or if we use a paid model at the very end for anything, we say so plainly.

<!-- pager: || /blog/04-zero-dollar-day-1/ | Day 1: One-command install & our first free limit -->

[Watch the real recordings](/contribute/guide/showcase.html) [Try the 3-Track Authoring Guide](/contribute/guide/)
