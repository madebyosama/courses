# Prompt: turn this template into a new course

The master prompt. It runs the other prompts in order. Use it in Claude Code, opened in a **copy** of the template.

1. Copy the template folder and rename it after the course.
2. Put the raw content in `content/`.
3. Paste the box below into Claude Code, with the tags filled in. Leave a tag empty if you do not know: Claude will ask.

```text
Turn this course template into a new course. Work through every phase below
in order, and do not stop until the course is finished, checked and the
handoff is updated, except where a phase says to wait for me.

<course>
  <name></name>
  <who_it_is_for></who_it_is_for>
  <what_they_can_do_after></what_they_can_do_after>
  <language>en</language>
  <author_voice>I | we | none</author_voice>
</course>

<content>
  <where>content/</where>
  <rewrite>full rewrite into the easy style, keep every fact | light edit | word for word</rewrite>
  <notes></notes>
</content>

<design>
  <source>link, file in content/, or a description</source>
  <fonts>names and where the files are, or "keep the template's"</fonts>
  <logo>file in content/, or "make a simple placeholder"</logo>
</design>

<media>
  <screenshots>I will provide them | mark where they are needed</screenshots>
  <audio>AI voice | my recordings | both</audio>
  <voice>af_heart, or another Kokoro voice</voice>
</media>

PHASE 0: READ
Read START-HERE.md, handoff.md, docs/content-guide.md, docs/media.md,
docs/design-system.md and docs/architecture.md. Then read everything in
content/. Run npm install, npm test, npm run build and npm run check to
confirm the template works before you change anything.

PHASE 1: PLAN, THEN WAIT FOR ME
Write the outline: levels (3 to 5), lessons (3 to 8 per level, 5 to 11
minutes each), each with a slug, a 2-to-4-word title and a one-line
description written as an outcome. Under each lesson, list which parts of
content/ it uses, and the screenshots, diagrams and videos it needs.
List anything in content/ you will leave out, and why. List every question
you have, most important first, and add them to docs/questions.md.
Always ask, even if a tag above is filled in: how freely to rewrite, which
content is someone else's and whether I have permission to use it, and
which lessons get the AI voice and which my own recording.
Show me the outline and the questions. Wait for my answer.

PHASE 2: DESIGN
Follow prompts/apply-design.md.

PHASE 3: LESSONS
Replace course.json with the agreed outline. Delete the demo lessons, demo
summary and demo comments. Write each lesson by following
prompts/convert-content.md. Run npm run build after each lesson and fix
everything it reports before going on.

PHASE 4: PICTURES
Draw the diagrams and illustrations the outline lists by following
prompts/draw-diagrams.md. Put my screenshots and videos in course/media/,
converted and sized as docs/media.md says. Where a screenshot is missing,
leave a visible note in the lesson, <p><strong>[Screenshot needed: what it
shows]</strong></p>, and list it in docs/plan.md.

PHASE 5: SUMMARY
Follow prompts/write-summary.md.

PHASE 6: AUDIO
AI voice: run npm run audio (setup in docs/media.md). If it cannot run
here, say so and list the command for me. My recordings: tell me the exact
file names to save them as.

PHASE 7: CLEAN UP
Delete every demo file the build lists as unused. Remove the demo text from
README.md and replace it with this course's. Rewrite handoff.md, docs/plan.md
and docs/idea.md for this course (prompts/write-handoff.md shows the shape).
Keep docs/content-guide.md, docs/media.md, docs/design-system.md,
docs/architecture.md, docs/development.md and prompts/ as they are.

PHASE 8: REVIEW
Follow prompts/review-course.md and fix what it finds.

RULES
- Change only theme.css and brand/ for the design. Never course.css,
  course.js or build.mjs. If the design needs more, ask me first.
- Never invent facts, numbers, quotes, prices or steps. Unknown means a
  question in docs/questions.md and a visible note in the lesson.
- Never edit or delete anything in content/.
- Keep the repo small: WebP and SVG, sizes from docs/media.md.
- Never put a password or key in any file.

WHEN YOU FINISH
Tell me in ten lines or fewer: what the course is, how many lessons and
levels, what still needs me (screenshots, recordings, answers), what you
could not check, and the biggest risk. Then the commands to see it.
```

## What "done" means

- `npm test`, `npm run build` and `npm run check` pass, with no unused media.
- Every lesson has audio (AI or recording), or the owner chose otherwise.
- `docs/questions.md` has no open question that changes the content.
- The owner has read every lesson and approved it.
