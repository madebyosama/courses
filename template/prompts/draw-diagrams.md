# Prompt: draw diagrams and illustrations

Claude draws explanatory pictures as SVG files: diagrams, flows, models, comparisons, timelines, mock screens and simple flat illustrations. They are sharp at any size and tiny on disk. Examples: `course/media/how-it-works.svg` and `course/media/lesson-anatomy.svg` in the template.

```text
Draw the pictures this course needs as SVG files in course/media/.

Read docs/media.md (Diagrams and illustrations drawn by Claude) and
theme.css first. Look at course/media/how-it-works.svg and
lesson-anatomy.svg in the template for the expected quality and style.

WHICH PICTURES
<list: lesson slug, file name, what it shows and why>
If the list is empty: read every lesson in lessons/ and propose the
pictures that would explain something faster than the text, at most two
per lesson: flows, structures, comparisons, cycles, timelines, 2x2 grids,
or a simple metaphor picture for an abstract idea. Never decoration. Show
me the list with a one-line reason for each before drawing.

EVERY PICTURE MUST
1. Start with a full-size background rect in the theme's --bg light value,
   so it reads on light and dark pages and in the image viewer.
2. Use only colours from theme.css (light values): --bg, --panel, --card,
   --line, --text, --muted, --accent, --strong, and the pill colours.
   --accent or --strong for the one thing the eye should go to first.
3. Use the theme's fonts with fallbacks, as font-family attributes:
   display text in --font-serif, labels in --font-sans.
4. Have width, height and viewBox, landscape, about 960 wide and 400 to
   600 tall. Text at least 18 px (it shows at about 70% size in the lesson column). Few words: labels, not sentences.
5. Have a <title> that says what it shows.
6. Contain no scripts, links, embedded images, external fonts or CSS
   files. Stay under 50 KB. Hand-written, tidy, with rounded corners that
   match --radius (1rem = 16 px).
7. Show one idea. Left to right or top to bottom reading order. Arrows
   with one marker definition. Aligned to an 8 px grid.

THEN
Put each in its lesson as:
<figure><img src="media/<file>.svg" alt="<what it shows, one sentence>">
<figcaption><the point it makes, in a few words></figcaption></figure>
Run npm run build. Open each lesson and look at every picture at phone
width (about 380 px): if a label is unreadable, make the text bigger or
the picture simpler. Tell me which pictures you drew and where.
```

## Photos and painted illustrations

Claude cannot make photographs or painted artwork. For those, use an image model or licensed stock photos, convert them to WebP (see `docs/media.md`), and note the source and licence in the lesson's `source` field or in `docs/plan.md`.
