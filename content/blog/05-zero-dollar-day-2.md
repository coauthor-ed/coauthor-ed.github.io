---
title: Day 2: Switching free models, visual self-checks, and a bug in my own preview tool
slug: 05-zero-dollar-day-2
path: /blog/05-zero-dollar-day-2/
og: blog-05
date: 2026-12-03
tags: [contribute, teach]
door: contribute
---

# Day 2: Switching free models, visual self-checks, and a bug in my own preview tool

*Part 2 of 7. Previous: [Day 1](/blog/04-zero-dollar-day-1/).*

The next evening I picked up right where Day 1 stopped. The text, questions, and checks for Lesson 1 finished without any errors.

Then came the part I was genuinely doubtful about: could a free model actually write five interactive chemistry simulations, and tell whether they looked broken?

## Letting a free vision model look at its own screenshots

I switched to a second free model (`hy4-flash-free`) to build the five scenes for Lesson 1. All five compiled and ran in a headless browser.

Because this model supports vision, the kit opened each scene in light mode and dark mode, snapped screenshots, and handed them back so the model could check for overlapping text, clipped glassware, or cramped layouts. Two scenes passed on the spot, and then Hy4 hit its own daily free limit (`$0.00`).

<!-- cast: /contribute/guide/media/casts/T-05a-day2-quota.cast -- Day 2 recording (timelapse): building all five Lesson 1 simulations on hy4-flash-free, running visual checks, and hitting the daily cap ($0.00). -->

## Breaking my own preview tool

Before shutting down, I started the preview server so I could actually play Lesson 1 myself. Immediately ran into a bug in my own tooling: inside Docker, the preview script printed the container's private internal IP and turned that into a QR code that no phone on home Wi-Fi could reach.

I patched that, opened Lesson 1 in Chrome, and clicked through it like a student. Almost immediately I noticed something a teacher spots in two seconds: the labels inside the first sorting mini-game were too small to read comfortably.

I tapped the review note button right on that slide, typed a quick note asking for larger text, and left the fix for Day 3.

<!-- pager: /blog/04-zero-dollar-day-1/ | Day 1: One-command install & my first free limit || /blog/06-zero-dollar-day-3/ | Day 3: Fixing my review note & reading the logs -->
