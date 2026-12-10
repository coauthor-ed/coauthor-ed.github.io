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

*Part 0 of 7. If you just want to look at what came out of this experiment, the finished chapter is live at [Chemical Reactions and Equations](https://coauthordeveloper.github.io/cbse10-chemical-reactions/) (or you can [try a few slides](https://coauthor-ed.github.io/coauthor/#/taste?src=https%3A%2F%2Fcoauthordeveloper.github.io%2Fcbse10-chemical-reactions%2Fmanifest.json&module=chemical-reactions)).*

Whenever I ask another parent or a teacher whether they would try making an interactive lesson for CoAuthor, the hesitation is almost never about whether the idea makes sense. It is the setup friction. Nobody wants to spend a Saturday installing half a dozen tools, debugging version mismatches, and then putting a credit card into an AI provider just to find out whether the workflow even works.

So I decided to test it myself under the tightest constraints I could think of. I didn't have a spare Windows laptop lying around, so I spun up an existing Windows 10 VM I had from earlier, used the same one-command container setup I published for everyone else, and tried to build a complete Class 10 Science chapter using only free AI models.

I wanted a real chapter, not a tiny demo: five lessons, interactive simulations, conceptual questions, and a 40-question practice bank, built over a few evenings.

## Why I picked Chapter 1

I flipped through the Class 10 NCERT Science book and narrowed it down to three candidates: *Carbon and its Compounds*, *Magnetic Effects of Electric Current*, and *Chemical Reactions and Equations*.

*Carbon and its Compounds* is huge (seven long lessons), which felt like too much for a first free-tier test. *Magnetic Effects* needs a lot of 3D right-hand-rule diagrams and curved field lines, and free models still struggle to draw those cleanly.

**Chapter 1 (Chemical Reactions and Equations)** made more sense. It is 16 pages of core chemistry, and the authoring kit already has reusable parts for glassware, molecules, and balances, plus notes on common student mix-ups (like assuming a burning candle loses mass into thin air).

## Four rules I set for myself

1. **Use the exact public container.** No local tweaks or secret scripts, just the same free Docker setup anyone can pull with one command.
2. **Stick to `$0` free models for the build.** I used free models on OpenCode (`deepseek-v4.1-flash-free`, `hy4-flash-free`, `tinsel-alpha-free`) and accepted their daily rate limits instead of reaching for a paid key.
3. **Record the actual terminal sessions.** Waiting spinners, retries, and pauses included.
4. **Keep an honest log.** If something broke, or if I leaned on a paid model at the end for anything, I would write down exactly what it touched.

<!-- pager: || /blog/04-zero-dollar-day-1/ | Day 1: One-command install & my first free limit -->

[Watch the recordings](/contribute/guide/showcase.html) [Open the local authoring guide](/contribute/guide/)
