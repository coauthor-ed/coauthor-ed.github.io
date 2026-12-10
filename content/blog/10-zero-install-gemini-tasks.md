---
title: Trying to build a full Maths chapter without installing anything on my laptop
slug: 10-zero-install-gemini-tasks
path: /blog/10-zero-install-gemini-tasks/
og: blog-10
date: 2026-12-08
tags: [contribute, teach]
door: contribute
---

# Trying to build a full Maths chapter without installing anything on my laptop

After finishing the `$0` Science chapter, I wanted to see if someone could build and share a whole chapter purely inside Chrome using Gemini Tasks.

*If you want to look at what came out of this experiment first, the finished chapter is live at [Class 10 Maths — Chapter 2: Polynomials](https://coauthor-cbse10-polynomials.netlify.app/) (4 lessons, 28 interactive graphs and activities), or you can [try a few slides](https://coauthor-ed.github.io/coauthor/#/taste?src=https%3A%2F%2Fcoauthor-cbse10-polynomials.netlify.app%2Fmanifest.json&module=ch02-polynomials).*

After I finished the `$0` Science chapter and showed it to a few parents and teachers, I kept getting the same reaction: "That's neat, except I'm not installing Docker."

Fair enough. Even a one-command setup is a non-starter if you just want to help your child with one tricky school chapter on a Sunday afternoon.

Since a lot of people already pay for a Google AI plan, I decided to see if I could get the whole CoAuthor workflow running purely inside a browser using **Gemini Tasks**.

## Quick note on what Gemini Tasks actually is

If you only use regular Gemini chat, it just writes text replies. **Gemini Tasks** is different: it gives Gemini a small cloud computer behind the scenes so it can actually create lesson files, check layouts, and hand you a finished download.

One catch I want to mention up front: if you are on a regular free Gmail account, you probably will not see the **remote computer** setting in Gemini Settings. It needs an eligible paid Google AI plan. If you don't have that, the `$0` local setup on the [Guide Hub](/contribute/guide/) is still the free option.

## Solving the two annoying parts

Getting Gemini to write lesson files in the cloud turned out to be the easy half. The two things that usually force people into technical tools are **previewing** and **sharing**.

First, I needed a way to actually play a draft lesson without running anything on my own laptop. So I added a private browser preview mode to CoAuthor that opens right inside Gemini's **Canvas** panel. Nothing gets uploaded anywhere — it unpacks the draft right inside your browser tab. I could click through every slide, tap **+ Note** on anything that felt confusing, copy all my notes in one click, and paste them right back into the chat. When I wanted a wider screen, tapping **New tab** popped the exact same draft into a full browser window.

<!-- compare: /contribute/guide/media/screenshots/gemini/04-canvas-live.png | Clicking through Lesson 1 inside Gemini Canvas | /contribute/guide/media/screenshots/gemini/05-newtab-live.png | Popping the same draft into a full browser tab -->

Second was sharing. CoAuthor is just a free learning app, not a file host, so a finished chapter needs a normal web link before your child can open it on a phone. I taught the kit to strip out the original PDF, add a simple welcome page, and pack everything into one `.zip` file. Dragging that `.zip` onto **Netlify Drop** (`app.netlify.com/drop`) without even unzipping it gave me a live page in about ten seconds, and renaming Netlify's random link to `coauthor-cbse10-polynomials.netlify.app` took another fifteen seconds on their free plan.

<!-- compare: /contribute/guide/media/screenshots/gemini/06-netlify-drop.png | Dropping the finished .zip onto Netlify Drop | /contribute/guide/media/screenshots/gemini/07-live-course-page.png | The live welcome page that comes up a few seconds later -->

## What actually happened on my first Maths chapter

To test the whole thing for real, I uploaded the Class 10 Maths PDF for **Chapter 2: Polynomials** and worked through it strictly in the browser: flipping the setting, picking a mystery-first outline, reviewing Lesson 1 in Canvas, letting Gemini build Lessons 2–4, and dropping the final `.zip` onto Netlify.

The finished chapter has **4 lessons, 50 slides, and 28 interactive activities**.

Honestly, though, this first run took more back-and-forth review rounds than I wanted. A few specific things tripped it up, so I went back and fixed them in the kit right after:

- **Overlapping labels on graphs.** On my first run, Gemini couldn't take screenshots of its own drawings yet (its default cloud browser blocked local preview links), so crowded axis labels slipped through to me. I figured out how to wire up a separate headless browser already sitting on its cloud machine, so future runs now take Light and Dark screenshots and catch overlaps themselves before showing me a lesson.
- **A few broken maths inputs.** Some step-by-step algebra blanks used the wrong answer format, and a couple of coordinate graphs drew too narrow. I added automatic checks for all of those so they get caught before Lesson 1 ever opens.
- **Duplicate review notes.** After copying my notes into chat, the old notes stayed open in the preview bar and I accidentally pasted them twice on the next round. I added a **Mark as sent** button right after **Copy for AI** so each round starts clean.

## Where things stand now

It is still not magic — you do have to read through Lesson 1 like a parent or teacher and push back when an explanation feels dry or too wordy. That part is kind of the point anyway.

If you have a Gemini plan with Tasks and want to try turning one school chapter into interactive lessons without installing anything, I wrote up the exact steps (including a plain-English explanation of `.zip` files and free web hosting) in the Browser Guide.

<!-- pager: /blog/09-zero-dollar-epilogue/ | Previous: What my final paid check caught || /blog/11-inside-gemini-canvas-preview/ | Under the hood: how the Gemini Canvas preview bridge works -->

[Play Class 10 Polynomials live](https://coauthor-cbse10-polynomials.netlify.app/) [Try a few slides](https://coauthor-ed.github.io/coauthor/#/taste?src=https%3A%2F%2Fcoauthor-cbse10-polynomials.netlify.app%2Fmanifest.json&module=ch02-polynomials) [Open the Browser Guide](/contribute/guide/gemini-tasks.html) [See all authoring guides](/contribute/guide/)
