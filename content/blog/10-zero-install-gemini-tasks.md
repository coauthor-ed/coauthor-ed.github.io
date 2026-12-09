---
title: What if a parent doesn't want to install anything at all?
slug: 10-zero-install-gemini-tasks
path: /blog/10-zero-install-gemini-tasks/
og: blog-10
date: 2026-12-08
tags: [contribute, teach]
door: contribute
---

# What if a parent doesn't want to install anything at all?

How we turned a Class 10 Maths chapter PDF into 4 interactive lessons right inside Chrome — no software, no coding, and no setup.

*See the finished chapter first: [Class 10 Maths — Chapter 2: Polynomials](https://coauthor-cbse10-polynomials.netlify.app/) (4 lessons, 28 interactive activities) or [try a few slides right now](https://coauthor-ed.github.io/coauthor/#/taste?src=https%3A%2F%2Fcoauthor-cbse10-polynomials.netlify.app%2Fmanifest.json&module=ch02-polynomials).*

In our earlier diary, we showed how a parent built a full Class 10 Science chapter for `$0`.

There was just one catch: you still had to install tools on your laptop first. For most parents and teachers, that is where the idea stops.

So we tried something much simpler. **What if all you needed was a web browser, a chapter PDF, and a Gemini plan you already use?**

## Wait — what is Gemini Tasks?

Regular Gemini chat just writes text answers. **Gemini Tasks** is different: it gives Gemini a private helper computer in the cloud so it can actually create lesson files, inspect every slide, and hand you a finished chapter.

*Quick check before you start:* regular free Gmail Gemini usually does not include the **remote computer** setting (it won't appear in Settings). You need a paid Google AI plan that includes it — otherwise, our `$0` local guide on the [Guide Hub](/contribute/guide/) is the free alternative.

## What it actually feels like

You never write code. You never install an app. You act like the teacher, and Gemini does the building.

1. **Flip one switch in Gemini** so it can fetch CoAuthor's free lesson toolkit.
2. **Upload a chapter PDF** and pick how you want it taught (straight through, mystery-first, or story-led).
3. **Play Lesson 1 right next to your chat** — leave everyday notes like *"too wordy"* or *"make this hint simpler"*.
4. **Drop one finished `.zip` file online** to get a shareable link for your child or class.

## Seeing your lesson live — right inside Gemini

While you are editing, your chapter stays completely private.

Gemini opens the **real CoAuthor lesson** right beside your chat. You click through every slide like a student, tap **+ Note** on anything that feels off, and send all your notes back in one click.

Want a bigger screen? One tap on **New tab** opens the exact same draft full-width.

<!-- compare: /contribute/guide/media/screenshots/gemini/04-canvas-live.png | Real CoAuthor preview running right inside Gemini | /contribute/guide/media/screenshots/gemini/05-newtab-live.png | One click on New tab opens the same draft full-screen -->

## Sharing it in 10 seconds

CoAuthor is a free learning app — it does not lock up or store your files. So when your chapter is ready, it needs a simple web link your child's phone can open.

Gemini packs your finished chapter into one neat **`.zip` file** (leaving your original PDF out).

You drag that `.zip` straight onto **Netlify Drop** (`app.netlify.com/drop`) — no unzipping needed. Ten seconds later, your chapter has a live welcome page with big **Try a Sample** and **Add to CoAuthor** buttons.

<!-- compare: /contribute/guide/media/screenshots/gemini/06-netlify-drop.png | Drag your finished .zip onto Netlify Drop — zero unzipping | /contribute/guide/media/screenshots/gemini/07-live-course-page.png | 10 seconds later: a live welcome page ready to share -->

## What we learned on our first real chapter

We tested this entire flow on **Class 10 Maths — Chapter 2: Polynomials**. The live chapter has **4 lessons, 50 slides, and 28 interactive graphs and activities**.

To be completely honest, our first run took several rounds of review and fixes. Here is what tripped it up — and what we fixed right after so the next parent has a smoother ride:

| What needed extra fixes the first time | How we fixed it for next time |
|---|---|
| **Crowded labels on maths graphs.** Gemini couldn't preview how its own drawings looked yet, so overlapping numbers slipped through to us. | Gemini now takes its own Light and Dark screenshots of every activity and fixes crowded labels before showing you a lesson. |
| **A few glitchy maths inputs.** A couple of step-by-step algebra answers and narrow graph boxes misbehaved on the first draft. | Added automatic safety checks so those mistakes are caught and fixed before Lesson 1 ever opens. |
| **Old notes stayed in the list.** After copying notes to Gemini, it was easy to paste the same note twice in the next round. | Added a one-click **Mark as sent** button right after **Copy for AI** so each review round stays tidy. |

## Try it yourself

We wrote a calm, plain-English walkthrough made specifically for parents and teachers — no coding terms, and every step explained from scratch (including what `.zip` files and free web hosting mean).

Pick a chapter your child finds tricky, open Chrome, and try building Lesson 1.

<!-- pager: /blog/09-zero-dollar-epilogue/ | Previous: What our final paid check caught || /blog/03-zero-dollar-prologue/ | Back to the $0 build diary -->

[Play Class 10 Polynomials live](https://coauthor-cbse10-polynomials.netlify.app/) [Try a few slides](https://coauthor-ed.github.io/coauthor/#/taste?src=https%3A%2F%2Fcoauthor-cbse10-polynomials.netlify.app%2Fmanifest.json&module=ch02-polynomials) [Open the Browser Guide (Nothing to Install)](/contribute/guide/gemini-tasks.html) [See all authoring guides](/contribute/guide/)
