---
title: Day 2: Switching free models, watching AI check its own visuals, and our first browser review
slug: 05-zero-dollar-day-2
path: /blog/05-zero-dollar-day-2/
og: blog-05
date: 2026-12-03
tags: [contribute, teach]
door: contribute
---

# Day 2: Switching free models, watching AI check its own visuals, and our first browser review

*Part 2 of 7 in our build diary. Previous: [Day 1](/blog/04-zero-dollar-day-1/).*

Day 2 picked up cleanly right where Day 1 stopped. The AI finished writing Lesson 1's text, questions, and automatic checks with zero errors.

Now came the moment we were most skeptical about: could a `$0` free model actually code five interactive science simulations — and check whether they looked good?

## Free AI can inspect its own screenshots

We switched to a second free model (`hy4-flash-free`) to build the five interactive scenes for Lesson 1. All five built and ran in a real headless browser.

Even better, this free model has vision. Our kit automatically opened each finished simulation in light mode and dark mode, took screenshots, and handed them back to the AI to inspect for overlapping text, clipped glassware, or broken layouts. Two scenes passed visual inspection on the spot — and then Hy4 hit its own daily free limit (`$0.00`).

<!-- cast: /contribute/guide/media/casts/T-05a-day2-quota.cast -- Real Day 2 recording (timelapse): building all five Lesson 1 simulations on hy4-flash-free, passing visual checks, and hitting the daily free limit ($0.00). -->

## Finding a bug in our own preview tool

Before calling it a day, we opened the built-in preview server to play Lesson 1 ourselves. That immediately caught a bug in *our* tooling: inside Docker, the preview tool printed the container's private internal IP address and generated a QR code a phone on home Wi-Fi could never open.

We fixed that bug on the spot, opened Lesson 1 in a normal browser, and stepped through it as a student. Right away we spotted something a human teacher notices immediately: the text labels inside the first sorting mini-game were a bit too small to read comfortably.

We clicked the review button right on that slide, typed a short note asking for larger text, and saved the fix for Day 3.

<!-- pager: /blog/04-zero-dollar-day-1/ | Day 1: One-command install & our first free limit || /blog/06-zero-dollar-day-3/ | Day 3: AI fixes our review note & reading the logs -->
