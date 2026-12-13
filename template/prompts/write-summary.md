# Prompt: write the course summary

```text
Write summary.html, the page after the last lesson.

Read every lesson in lessons/ and docs/content-guide.md. Use the template's
demo summary.html for the shape.

SHAPE
1. A short quote block saying who wrote the page (for example "Claude
   wrote this page from the lessons."), if the summary is not the
   author's own words.
2. <h2>If you remember only N things</h2>: 3 to 7 numbered points across
   the whole course, each a bold instruction and one line of why.
3. One <h2> per level, then for each lesson an <h4> with a link
   (<a href="slug.html">Title</a>) and 1 to 3 bullets: what to do, not
   what the lesson talked about.
4. If lessons disagree or change their advice, an <h2> that says where,
   and which advice wins.
5. <h2>What to do first</h2>: one short paragraph or three numbered steps.

RULES
Only what the lessons say. Plain, short, active sentences. Every lesson
must be linked once, or the build stops. Allowed tags only. Run
npm run build, then npm run audio.
```
