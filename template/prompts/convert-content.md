# Prompt: turn raw content into a lesson

Use for one lesson at a time, or a whole level. Claude Code reads the files itself; in a chat, paste the source in place of the file names.

```text
Write the lesson <slug> from <files in content/>.

Read docs/content-guide.md first and follow it exactly: the shape of a
lesson, the sentence rules, showing instead of telling, writing for the
ear, and the allowed tags. Look at lessons/ in the template demo (or the
lessons already written for this course) and match their style.

THE LESSON
- Title: <title>. Description (the promise): <description>.
- One job: <what the reader can do after it>.
- Reader: <who>, who already knows <what earlier lessons taught>.
- Length: 5 to 11 minutes, about 1,000 to 2,000 words. If the source
  needs more, stop and propose a split.

HOW TO CONVERT
1. List every fact, step, number, name, warning and example in the source.
   All of them must be in the lesson, unless they do not serve its job:
   then list them for me with a reason.
2. Cut greetings, sales talk, repeats and asides.
3. Reorder so the reader can act on each part as soon as they read it.
4. Write it in the style of the guide: a hook of three short lines or
   fewer, one highlighted sentence, parts with sentence-case h2 headings,
   paragraphs of one or two sentences, bold on the words that carry the
   point, a divider, then common questions or a recap, then one line
   leading to the next lesson.
5. Show, do not tell. Wherever a picture would explain faster:
   - a step on screen: <figure> with a screenshot from course/media/, or a
     visible placeholder <p><strong>[Screenshot needed: ...]</strong></p>
   - an idea with parts, a flow, a comparison: a diagram to draw (list it
     with a one-line brief: what it shows and why)
   - text to copy: a callout with [placeholders]
6. Link earlier lessons where the reader needs them: <a href="slug.html">.
7. Never invent. Anything missing or unclear goes in docs/questions.md,
   and in the lesson as a visible note: <p><strong>[Check: ...]</strong></p>

OUTPUT
Write lessons/<slug>.html (allowed tags only, no h1, no classes except
callout, no style or id attributes). Run npm run build and fix what it
reports. Then tell me: the word count, the pictures it needs, anything
from the source you left out, and your questions.
```
