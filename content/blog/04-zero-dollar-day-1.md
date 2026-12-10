---
title: Day 1: One command to install, picking how to teach, and hitting my first free limit
slug: 04-zero-dollar-day-1
path: /blog/04-zero-dollar-day-1/
og: blog-04
date: 2026-12-02
tags: [contribute, teach]
door: contribute
---

# Day 1: One command to install, picking how to teach, and hitting my first free limit

*Part 1 of 7. Previous: [Prologue](/blog/03-zero-dollar-prologue/).*

I started on that Windows 10 VM with Ubuntu (WSL) and Docker Desktop installed, and nothing else: no Node, no Python, no local Playwright setup.

One command pulled the container image and ran its self-check:

```bash
curl -fsSL https://coauthor-ed.github.io/v1/install | bash
```

<!-- cast: /contribute/guide/media/casts/T-01-install.cast -- Day 1 recording: one-command install, self-test, and starting OpenCode inside the container. -->

Everything came back green, which was a relief. I dropped the 16-page NCERT PDF (`chapter_01.pdf`) into the inbox folder, created a course folder, and started OpenCode with a free model (`deepseek-v4.1-flash-free`):

```bash
cd ~/coauthor && docker compose exec author bash
author-start cbse10-science
```

## Choosing the teaching order myself

First, the model went through the PDF and listed every activity and diagram so nothing from the syllabus would get skipped.

Then it paused and gave me three different ways to structure the chapter. This is the part I actually care about. Instead of letting an AI dump five textbook summaries in order, I spent a few minutes going back and forth on the arc I wanted a 15-year-old to see: start with everyday clues (kitchen reactions and rusting), teach balancing equations through conservation of mass, then work into reaction types, displacement, and corrosion.

Only after I approved that outline did it start writing Lesson 1.

<!-- cast: /contribute/guide/media/casts/T-04-stage1b.cast -- Day 1 recording (timelapse): picking the teaching outline interactively before Lesson 1 starts. -->

## Hitting the daily cap halfway through

DeepSeek wrote the first chunk of Lesson 1's slides, questions, and scene plans, and then stopped dead in the middle of the lesson. I had hit the free daily quota.

Total spent on Day 1: **`$0.00`**.

In a normal chat window, hitting a limit mid-project is annoying because you end up piecing half-written snippets back together the next day. Here, every completed step was already saved to disk, so I just closed the terminal and called it a night.

<!-- cast: /contribute/guide/media/casts/T-04b-day1-quota.cast -- Day 1 recording (timelapse): writing Lesson 1 until hitting DeepSeek's daily free cap ($0.00). -->

<!-- pager: /blog/03-zero-dollar-prologue/ | Prologue: Can a parent build a chapter for $0? || /blog/05-zero-dollar-day-2/ | Day 2: Visual checks & my first browser review -->
