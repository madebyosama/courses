# Content guide

How a lesson reads, how it is built, and how to turn raw content into one. This style comes from Claude 101, the course this template grew from. Its lessons were easy to read on a phone in a few minutes, and these are the habits that made them so.

## The shape of a course

- **Levels** take the reader from first steps to expert. Claude 101 had 4 levels of 6 lessons. Three to five levels of three to eight lessons each works well.
- **Each lesson does one job** the reader can name, such as "set up your account" or "make your first dashboard".
- **5 to 11 minutes per lesson**, about 1,000 to 2,000 words. Split anything longer.
- **Order by need, not by topic.** What the reader needs first comes first, even if a textbook would put it later.
- **Titles are short**: two to four words ("Claude Skills", "Privacy"). The **description** is the promise, written as an outcome: "How to connect Claude to your apps", "The simplest guide to setting up Claude", "If you never opened Claude, start here."
- **A summary closes the course**: the few things to remember, one to three lines per lesson, and what to do first.

## The shape of a lesson

1. **Hook, two or three one-line paragraphs.** A plain statement, then the problem, then the answer. Example from Claude 101:
   > Claude is awesome.
   > But since I run everything through him, I now spend most of my days reading him.
   > ***The bottleneck is me, reading Claude.***
2. **The one sentence to remember, highlighted** with `<mark>`. One per lesson, two at most.
3. **The body**, in parts with sentence-case `<h2>` headings. Each part teaches one thing, then shows it: a screenshot, a diagram, an example or a prompt to copy.
4. **A divider** (`<hr>`) before the wrap-up.
5. **The wrap-up**: common questions as bullets with a bold question, then a one-line answer. Or a short recap: "We covered X, Y and Z."
6. **One line that leads on**: "Next, let's add pictures."

## Sentences

- **One idea per paragraph. One or two sentences each.** White space is what makes a page feel easy.
- **Talk to one reader.** Say "you". Use "I" if the course has a named author with a voice.
- **Plain words.** "Use", not "utilise". "Start", not "commence". Explain any term the reader would not know, the first time it appears.
- **Short sentences.** Under 20 words, mostly. If a sentence needs two commas, make it two sentences.
- **Active voice.** "Click Save", not "Save should be clicked".
- **Bold the words that carry the point**, so a skimming reader still gets it. A few per section, never whole paragraphs.
- **Italic** only for light stress.
- **Numbers as digits** (5 minutes, 28%), except at the start of a sentence.
- **Sentence case** for every heading and title part: only the first word and names take capitals.
- **Concrete over abstract.** A real example, a real number, a real screen.
- **No filler**: no "In this lesson we will", "It is important to note that", "Simply". Start with the point.

## Showing, not telling

| The content has | Show it as |
|---|---|
| A task on screen | Numbered steps, **one screenshot per step**, step number in the caption: "2. Click **Download**." |
| An idea with parts, a flow, a cycle, a comparison | A **diagram** Claude draws ([media.md](media.md#diagrams-and-illustrations-drawn-by-claude)) |
| A mood, a metaphor, an abstract idea | An **illustration** Claude draws |
| A prompt, template or text to copy | A **callout** box, with `[placeholders in brackets]` |
| Code or commands | A `<pre>` block, or `<code>` inline |
| Someone else's words | A **quote** (`<blockquote>`) |
| Options compared on several points | A **table** |
| Something to watch | A short **video**, after a line like "Here's the result:" |
| A list of choices, tips or traps | **Bullets** with a bold lead-in |
| Steps in order, no screenshots needed | A **numbered list** |

Add a picture only when it shows something words cannot, or shows it faster. Never decorate.

## Converting raw content

When the source is a document, transcript, slides or web page:

1. **Keep** every fact, step, number, name, warning and example. These are the teaching.
2. **Cut** greetings, sales pitches, repeated points, "as I said", sign-offs, and anything only about the source (like "subscribe").
3. **Reorder** so the reader can act on each part as soon as they read it.
4. **Rewrite** into the sentence style above. Transcripts especially: spoken language repeats itself and wanders.
5. **Split** a long source into several lessons. Merge short ones that do the same job.
6. **Never invent.** If something is missing or unclear, write it in `docs/questions.md` and leave a visible note in the lesson for the owner. Never publish a guess as fact.
7. **Mark AI-written additions.** Text that adds to the owner's content (examples, summaries) is fine when the owner has asked for it; a summary page says it was written by AI, as Claude 101's did.

## Writing for the ear

AI audio reads the lesson exactly as written:

- Write "and", not "&", inside sentences. Arrows (→) and slashes are read as pauses.
- Web addresses are read as their site name, so link text should make sense alone.
- Emoji are skipped. Do not let a sentence depend on one.
- Only `p`, `h2`–`h5`, `li`, `figcaption` and `pre` are read aloud. Table cells and the alt text of images are not.

## Allowed tags

A lesson file holds only the inside of the article: no `<html>`, `<body>` or `<h1>`. The build stops on anything outside this list.

| Tag | Use | Attributes |
|---|---|---|
| `p` | Paragraph | |
| `h2` `h3` `h4` `h5` | Headings. `h2` for parts, `h3` inside them. Never skip a level | |
| `strong` `b` `em` `i` `u` `s` `mark` | Bold, italic, underline, strikethrough, highlight | |
| `ul` `ol` `li` | Lists. `ol` can start at a number | `ol`: `start` |
| `a` | Link. Another lesson: `href="slug.html"`. Web links open in a new tab | `href` |
| `blockquote` | A quote | |
| `div class="callout"` | A box for text to copy. The only allowed `div` | `class="callout"` |
| `pre` `code` `kbd` | Code block, inline code, a key | |
| `figure` `figcaption` | A picture or video with a caption | |
| `img` | A picture from `course/media/`. Alt text is required | `src` `alt` `width` `height` |
| `video` | A video from `course/media/` | `src` `poster` |
| `iframe` | A YouTube or Vimeo embed, `https` only | `src` `title` |
| `table` `thead` `tbody` `tr` `th` `td` | A table. Keep it to 2 to 4 columns so it fits a phone | |
| `hr` | A divider between parts | |
| `br` `sub` `sup` | Line break, small low or high text | |

The build adds the rest itself: heading ids and the contents list, image sizes, lazy loading, the image viewer links, video controls, and new-tab links.

## Templates

A step with a screenshot:

```html
<figure><img src="media/setup-2.webp" alt="The settings page with the Save button circled"><figcaption>2. Click <strong>Save</strong>.</figcaption></figure>
```

A prompt to copy:

```html
<div class="callout">
<p>[What you want, and what it is for]</p>
<p>If you need more context, ask me questions first.</p>
</div>
```

A question in the wrap-up:

```html
<ul>
<li><strong>Do I need a paid plan?</strong> No. Everything here works on the free plan.</li>
</ul>
```

## Reader comments

`comments.json` holds tips from readers, shown at the end of a lesson under "Useful comments from readers". Keep only comments that add a tip, a correction, a real result or a fair objection. Copy them word for word, with the name the reader used.

```json
{ "welcome": [{ "name": "Sam", "body": "Tip: read it once with audio on." }] }
```

## Before a lesson is done

- [ ] It does one job, named in its description
- [ ] The hook is three lines or fewer, and one sentence is highlighted
- [ ] No paragraph is longer than three sentences
- [ ] Every step on screen has a screenshot or is simple enough without one
- [ ] Every picture has alt text that says what it shows
- [ ] Every fact came from the owner's content, or is in `docs/questions.md`
- [ ] It reads well aloud (`npm run audio`, then listen to it once)
- [ ] It looks right on a phone-width window
