---
title: Day 1: One command to install, picking how to teach, and hitting our first free limit
slug: 04-zero-dollar-day-1
path: /blog/04-zero-dollar-day-1/
og: blog-04
date: 2026-12-02
tags: [contribute, teach]
door: contribute
---

# Day 1: One command to install, picking how to teach, and hitting our first free limit

*Part 1 of 7 in our build diary. Previous: [Prologue](/blog/03-zero-dollar-prologue/).*

Day 1 started on a fresh Windows 10 laptop with Ubuntu (WSL) and Docker Desktop. No Node, no Python, no manual setup.

One command pulled our pre-packaged workshop box and ran a self-check:

```bash
curl -fsSL https://coauthor-ed.github.io/v1/install | bash
```

<!-- cast: /contribute/guide/media/casts/T-01-install.cast -- Real Day 1 recording: one-command install, self-test, and launching OpenCode inside the container. -->

Everything came back green. We dropped the 16-page NCERT PDF (`chapter_01.pdf`) into the inbox folder, started a new course project, and opened OpenCode on a free model (`deepseek-v4.1-flash-free`):

```bash
cd ~/coauthor && docker compose exec author bash
author-start cbse10-science
```

## The human still decides how to teach

First, the AI read the textbook PDF and listed every lab activity and diagram so nothing from the book would be missed.

Then came the part that makes this feel like teaching instead of "AI generation." Before writing a single slide, the AI pitched three different ways to organize the chapter. We talked back and forth for a few minutes and chose the arc we actually wanted a 15-year-old to experience — starting from everyday kitchen and rusting clues, moving into balancing equations as conservation of mass, then reaction types, displacement, and corrosion.

Only after we approved that outline did Lesson 1 begin.

<!-- cast: /contribute/guide/media/casts/T-04-stage1b.cast -- Real Day 1 recording (timelapse): choosing the teaching arc interactively before writing Lesson 1. -->

## Hitting the free limit — without losing a minute of work

DeepSeek started writing Lesson 1's slides, questions, and simulation plans. Then, right in the middle of Lesson 1, the screen stopped: we had hit the free model's daily limit.

Our Day 1 bill: **`$0.00`**.

In a normal AI chat window, hitting a limit halfway through a big project usually means starting over or sorting through half-finished copy-paste scraps. Because our authoring kit saves every step and file cleanly to disk, nothing was lost. We closed the laptop and called it a night.

<!-- cast: /contribute/guide/media/casts/T-04b-day1-quota.cast -- Real Day 1 recording (timelapse): writing Lesson 1 until hitting DeepSeek's daily free cap ($0.00). -->

<!-- pager: /blog/03-zero-dollar-prologue/ | Prologue: Can a parent build a chapter for $0? || /blog/05-zero-dollar-day-2/ | Day 2: Visual checks & our first browser review -->
