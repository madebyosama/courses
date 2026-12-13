# Architecture

One script reads the course's files and writes plain HTML. There is no framework, no server and no database. Online, one small file asks for a password first.

```
course.json         the outline: title, tagline, levels, lessons, summary title
lessons/<slug>.html one per lesson: the inside of the article, allowed tags only
summary.html        the closing page (optional; leave it out for no summary)
comments.json       reader tips by lesson slug (optional)
theme.css           design tokens: the only CSS a new design changes
course.css          layout and components, built from the tokens
brand/              logo.svg and fonts/, copied to course/assets/
course.js           reader features, inlined into every page
build.mjs           the whole build
size.js             reads image sizes from file headers (for build.mjs)
check.mjs           opens the built course in Chrome and tests every feature (npm run check)
audio.py            AI voice with Kokoro, run by hand with npm run audio
middleware.js       password page, run by Vercel before every request
vercel.json         tells Vercel the site is in course/, and to keep ?v= assets for a year
content/            the owner's raw material. Read by Claude, never published, never edited
docs/  prompts/     documentation and ready prompts
course/             the finished site. Rebuilt every time, except media/
  index.html        home page
  <slug>.html       one page per lesson
  summary.html
  favicon.svg
  assets/           course.css (theme + course), search.js (every word, for the home page search), logo.svg, fonts/
  media/            images, videos, AI audio + word times, recordings. INPUT: never cleared
spoken.json         lesson text for audio.py, written by the build (not committed)
```

## course.json

```json
{
  "title": "Course name",
  "tagline": "One sentence under the title on the home page.",
  "lang": "en",
  "commentsTitle": "Useful comments from readers",
  "summary": { "title": "Course summary", "description": "Every lesson in a few lines." },
  "levels": [
    {
      "name": "Level 1:",
      "label": "Beginner",
      "lessons": [
        { "slug": "first-steps", "title": "First steps", "description": "If you are new, start here.", "minutes": 6,
          "source": { "text": "Based on the 2024 workshop.", "url": "https://example.com" } }
      ]
    }
  ]
}
```

| Field | Required | Notes |
|---|---|---|
| `title` | yes | Home page, sidebar, page titles, password page |
| `tagline` | no | Under the title on the home page |
| `lang` | no | Language of the pages, default `en`. Screen readers use it |
| `commentsTitle` | no | Heading above reader comments |
| `summary` | no | Title and description of the summary page. The page exists only if `summary.html` does |
| `levels[].name` | yes | Section heading on the home page and in the sidebar |
| `levels[].label` | no | The level pill and "Beginner · Lesson 3 of 9". Defaults to `name` |
| `lessons[].slug` | yes | File name: `lessons/<slug>.html` becomes `course/<slug>.html`. Lowercase words joined by dashes. Never change it once published: links and ticks use it |
| `lessons[].title` | yes | Card, sidebar, page title |
| `lessons[].description` | yes | Card text and the lesson's subtitle |
| `lessons[].minutes` | no | Reading time. Left out, the build counts 200 words a minute |
| `lessons[].source` | no | A credit line at the end of the lesson, with an optional link |

## How the build works

1. **Read the outline** and check it: a title, levels, unique valid slugs, a file for every lesson, no stray files.
2. **Clear `course/`** except `media/`. Copy `brand/` to `course/assets/`. Join `theme.css` and `course.css` into `course/assets/course.css`.
3. **Write the home page** from the outline, and `assets/search.js` with the text of every lesson. The password protects that file like the lessons.
4. **For each lesson**: check every tag and attribute against the allowed list; check every image, video and link; add image sizes, lazy loading, viewer links, video controls and new-tab links; number the headings and build the contents rail; add the audio player if the lesson has a recording or up-to-date AI audio; write the page with its sidebar, comments, source and Previous/Next.
5. **Write the summary** the same way, after checking it links every lesson.
6. **Write `spoken.json`**: the text of every lesson in the exact blocks and words the page uses, with a fingerprint.
7. **Check every local link and file** on every page. List unused media and lessons without audio.

## How audio stays in step with the text

- The build splits each lesson into blocks (`p`, `h2`–`h5`, `li`, `figcaption`, `pre`, innermost only) and the blocks into words on whitespace. `course.js` does exactly the same in the browser. **`LEAF` in `build.mjs` and `course.js` must stay identical.**
- `audio.py` speaks each block, records when each word starts, and saves the fingerprint of the text it spoke in `<slug>.json`.
- On every build, a lesson whose fingerprint changed gets no player until `npm run audio` runs. A word-count mismatch stops the build.
- A recording (`<slug>.recording.m4a` or `.mp3`) takes the lesson out of `spoken.json`, so `audio.py` skips it, and the player plays it without highlighting.

## Decisions

- **Two npm dependencies.** `cheerio` parses lesson HTML properly. `@vercel/functions` provides `next()`, the way Vercel documents letting a request through.
- **HTML lessons, strictly checked**, instead of Markdown: figures, captions, callouts and video need HTML anyway, and the check keeps every lesson inside what the layout supports.
- **Media is input, not output.** It sits in `course/media/` so it is never copied twice, and the build never deletes it.
- **Design as tokens.** One file per design. `course.css` is shared by every course, so a fix in the template applies to all.
- **The lock fails closed.** With no password set, nobody gets in.
- **Progress lives in the browser.** No accounts, nothing to secure, works offline. It does not follow the reader to another device.
- **Audio is made once, on the owner's computer.** No server, no running costs, no AI at reading time.
- **One repository and one Vercel project per course.** Courses never share a password, a design or a deploy, and each repo stays small.

## Limits

- Pages are static. Anything that needs a server (accounts, payments, analytics, comments from readers) needs a different setup.
- The contents rail needs `<h2>`–`<h5>` without attributes; the build writes the ids.
- Browsers without the CSS Highlight API (older Firefox) play audio without the word highlight.
- Opened from a folder (`file://`), audio cannot show a download percentage; it plays straight from disk.
