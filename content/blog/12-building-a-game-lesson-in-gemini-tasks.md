---
title: Beyond textbooks: building an illustrated science adventure game in Gemini Tasks
slug: 12-building-a-game-lesson-in-gemini-tasks
path: /blog/12-building-a-game-lesson-in-gemini-tasks/
og: blog-12
date: 2026-12-12
tags: [contribute, teach]
door: contribute
---

# Beyond textbooks: building an illustrated science adventure game in Gemini Tasks

In my last authoring post, I built a Class 10 Maths chapter purely inside Chrome using Gemini Tasks. Next, I wanted to see how far a non-technical parent or volunteer could push the exact same chat-only workflow — past textbook slides, into a playable illustrated adventure game.

*If you want to play what came out of this experiment first, the finished 4-chapter module is live at [The Snail Express: Inside a Glowing Wire](https://coauthor-ed.github.io/curiosity-arcade/snail-express/) (part of [The Curiosity Arcade](https://coauthor-ed.github.io/curiosity-arcade/), free and works offline), you can [read the real, unedited Gemini chat](https://share.gemini.google/fXrQmI4m6C1a) from start to finish, or [inspect the open-source files on GitHub](https://github.com/coauthor-ed/curiosity-arcade).*

Building [Class 10 Polynomials](/blog/10-zero-install-gemini-tasks/) proved that someone can turn a school PDF into interactive lessons inside a browser without installing Docker or touching a code editor.

That immediately raised a more interesting question: **what if you are not working from a textbook at all?**

A lot of the best learning happens around weird, stubborn questions that never fit neatly into a school chapter. And most parents or volunteers who want to build something magical for kids assume that game-like lessons — with original hand-inked art, animated characters, voice acting, and playable puzzles — require Unity, JavaScript, or graphic design skills.

I wanted to test whether you can build that kind of lesson purely by talking to **Gemini Tasks** in plain English, playing the drafts in CoAuthor's Canvas preview, and directing it one chapter at a time.

## Starting with one weird question

Instead of picking a syllabus chapter, I started with a single physics mystery:

Every student learns that electricity flows through copper wires to light a bulb. Almost nobody tells them that individual electrons actually drift through a copper wire **slower than a garden snail** — taking roughly 40 minutes to cross a single metre of cord.

So if electrons crawl slower than a snail, **how does your desk lamp turn on the exact instant you flip the switch?**

Over four chapters, the story follows **Tara**, **Pip** (a cheerful copper electron), **Turbo** (a deadpan garden snail), and a skeptical **Science Fair Judge** as they bust four classic electricity myths on Tara's poster:

1. **Chapter 1 — Inside a Glowing Wire:** Point-and-click through Tara's evening bedroom, grab her brass magnifying glass, and jump into a copper-wire cavern platformer to discover the wire is already packed wall-to-wall with jiggling electrons.
2. **Chapter 2 — Tag Pip & Race the Snail:** Watch a slow-motion stadium Mexican wave race down the wire to light the bulb, then try to beat Turbo across a 1-metre ruler while dodging vibrating copper atoms.
3. **Chapter 3 — The Bike-Chain Workshop:** Clip electron counters before and after the bulb (same count on both sides — zero electrons eaten) and crank a bicycle-chain stamina rig to see why a "dead" battery ran out of push, not electrons.
4. **Chapter 4 — Energy Glasses & The Science Fair:** Explore a panoramic Science Fair Hall, build a DIY floating compass out of a magnetized needle, a cork, and a cup of water, test an open switch gap with a tiny keychain LED, rock a woodshop handsaw to understand Wall AC, and finally earn the Energy Glasses.

<!-- compare: /assets/img/blog/snail-express-ch1-cavern.jpg | Chapter 1: Mario-style platforming inside the packed copper wire cavern | /assets/img/blog/snail-express-ch2-race.jpg | Chapter 2: Pip drifting through copper atoms while Turbo the garden snail pulls ahead -->

## What actually happened (and where I had to push back)

Just like with the Maths chapter, the finished game did not pop out of one clever prompt. In fact, the very first draft looked like **lesson slides with a couple of animated widgets glued on** — fine for a worksheet, nowhere near a game.

The turning point was not technical jargon. It was pointing to games people already know: *"This feels like lesson slides with animations — I want it to feel like Monkey Island and Mario."*

From there, the rest of the work felt less like "prompt engineering" and more like directing a fast, eager junior studio. Every important fix came from playing the draft in Gemini Canvas and giving plain-English feedback:

- **Catching a textbook cliché before it shipped.** Early on, Gemini tried to explain Chapter 4 by having Pip carry "energy in a tiny backpack" from the battery to the bulb. You do not need a physics degree to spot the problem with that: if electrons in wall AC just wiggle back and forth in place, how does the energy cross the room? Pushing back in plain English turned Chapter 4 into a genuine Socratic back-and-forth with a skeptical Judge, where Tara actually proves both fields are needed using everyday props from the hall.
- **Cutting walls of text and story spoilers.** In an early pass, Gemini crammed four characters' lines into one giant speech bubble, and accidentally drew the invisible electric and magnetic fields during the handsaw scene *before* Tara had put on her Energy Glasses. Asking for one speaker at a time, shorter comic banter, and keeping the fields hidden until the reveal made the finale land much harder.
- **Gemini struggled badly with character sprites on its own.** Even after several tries, Gemini kept generating three or four stiff full-body cutouts and sliding them awkwardly across the floor — the Judge, Tara, Pip, and Turbo never felt alive. I did not even know the proper game-dev name for what I wanted, so I hopped into a separate chat with **Neon** to ask how 2D games animate characters cleanly. Once Neon pointed me to **2D skeletal / cutout puppet animation** — splitting each character into separate articulated body parts (head, torso, arms, legs, talking mouths) rigged together instead of cycling static poses — I handed that direction back to Gemini, along with a request to replace flat diagram boxes with illustrated wooden-tabletop close-ups. That finally brought the cast to life across all four chapters.
- **Fixing two CoAuthor engine bugs I ran into along the way.** Playtesting exposed two things that were my fault, not Gemini's: high-resolution canvas sprites were softening on scaled containers, and pressing **Spacebar** to jump in Chapter 2 accidentally clicked the focused **Next** button and skipped the whole game. I fixed the canvas scaling and added a `requireComplete` game gate (with a confirmation dialog on Skip) directly in CoAuthor so future game modules get both for free.

<!-- compare: /assets/img/blog/snail-express-ch4-desk.jpg | Chapter 4: Exploring the Science Fair Hall to scavenge items for a DIY floating compass | /assets/img/blog/snail-express-ch4-glasses.jpg | The Energy Glasses reveal: electric and magnetic fields guiding energy into the bulb -->

## Why non-technical parents and volunteers can do this

If you skim [our full Gemini chat](https://share.gemini.google/fXrQmI4m6C1a), you will notice something encouraging: **almost none of the direction required coding, game-development, or design terminology.**

Gemini generated the hand-inked watercolor backdrops and character parts using its built-in image generation, recorded the character banter using its prebuilt synthetic voices, and wrote all the interactive scene code behind the scenes. My job was simply to playtest each chapter like a curious parent and keep asking: *"Would a 13-year-old actually smile here? Does the gameplay prove the science, or is a banner just telling them the answer?"*

A few habits made the biggest difference:

1. **Pick one surprising question, not a whole textbook unit.** *"Why does a lamp light up instantly if electrons crawl slower than a snail?"* carries a story on its own.
2. **Finish one chapter before starting the next.** Playtesting Chapter 1 until the art, movement, and pacing felt right gave Gemini a clear bar for Chapters 2–4.
3. **Talk in everyday references.** Saying *"like Monkey Island — walk around, pick up items, combine them, and add a funny reaction when a combo fails"* works far better than writing a formal design doc.
4. **Refuse text-banner explanations.** Whenever Gemini explains the science in a pop-up box instead of letting the player discover it by trying something, push back.

## Publishing it as an open-source series

Instead of dropping *The Snail Express* on a one-off link, I put it on GitHub Pages as the first module in **[The Curiosity Arcade](https://coauthor-ed.github.io/curiosity-arcade/)** — a new open-source collection for experimental, beyond-the-textbook adventures. It is also live right now in CoAuthor's **Discover** tab.

Everything in the repo is open source (**MIT** for the interactive scene code, **CC BY 4.0** for the scripts, lessons, and media, with transparent AI-media attribution in `CREDITS.md`) so anyone can play it offline, remix it, or contribute Module #2.

If you have a Gemini plan with Tasks and an idea for a mystery kids would love to play through, you already have everything you need to try building the next one.

<!-- pager: /blog/11-inside-gemini-canvas-preview/ | Previous: Inside the Gemini Canvas preview bridge || /blog/10-zero-install-gemini-tasks/ | Start of the Gemini Tasks posts -->

[Play The Snail Express](https://coauthor-ed.github.io/curiosity-arcade/snail-express/) [Read the full Gemini chat](https://share.gemini.google/fXrQmI4m6C1a) [Open the Browser Guide](/contribute/guide/gemini-tasks.html) [Fork on GitHub](https://github.com/coauthor-ed/curiosity-arcade)
