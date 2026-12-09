---
page: how-its-made
path: /how-its-made/
og: how-its-made
door: contribute
---

# A good prompt is not enough.

Many people think a good AI prompt can make a good lesson. We thought so too, at first. Here is what it really takes, in plain words.

## One prompt gives one answer. A course is hundreds of files.

Ask an AI for a lesson and you get one answer. It may even look good. But a course is hundreds of files that must work together:

- every lesson must follow the app's format, or it will not open;
- every simulation must run, on a cheap phone, without freezing;
- every answer key must be right;
- the lessons must come in a sensible order, each one building on the last;
- and the whole thing must actually teach.

No single prompt can hold all of that.

## AI is often confidently wrong.

AI models make mistakes and sound sure about them. Over long work they forget what they were told and drift away from the plan. A cleverer prompt does not fix this. **Checking does.**

## A harness is the workshop around the AI.

Think of a prompt as instructions to a new employee on the first day. The harness is the workplace: the checklist, the tools, the style guide, and a reviewer who is not the person who did the work.

A harness has five parts:

1. **A loop.** Plan, build, check, fix. Then check again.
2. **Tools.** The AI can read files, run checks and take screenshots of what it built.
3. **Memory.** Short written briefs, and a list of known mistakes that is added to after every job.
4. **Roles.** The one who writes a lesson never checks it. A separate reviewer does.
5. **Limits.** A budget for cost, and a fixed list of files each job may touch.

## Three layers

1. **The AI model** writes and reasons.
2. **A general harness** gives the model hands: it can edit files, run commands and work in a loop. We use Claude Code, OpenCode and Antigravity.
3. **Our teaching harness** sits on top. It is a kit of briefs and stages for building a lesson, plus automatic checks: the format, the colours, the text, the simulations, the screen layout on a phone. Then a walk through the lesson in the real app, as a learner would. Then an independent audit at the end. We also measure what each lesson costs.

## A person still judges the teaching.

Here is the honest part. One of our own pilot lessons passed every automatic check. A person read it as a learner and rejected it: it did not teach well. It was fixed, and checked again.

Green checks prove the files are right. They do not prove a child will learn. That is why we say **made, not generated**: AI helps build, and a person decides.

## What it costs

A full lesson with a thinking layer and one decision problem cost us about 28 to 35 US dollars to build, plus about 15 to 20 more for fixes and the audit. That is the cost of the AI tools, not of people's time.

## See it for yourself

- **The Meaning Map** shows how AI reads, writes, draws and codes, for ages 12 to 16. [Open the Meaning Map](https://coauthor-ed.github.io/coauthor/)
- **A Meaning Map lesson on harnesses** (coming): build something with and without a checker, and watch the mistakes pile up when no one checks. It ends with a question: who checks the checker? A person.

## Want to build with it?

The kit is open source — run it locally ($0, technical setup) or right in your browser with a paid AI plan. [See how to help](/contribute/)
