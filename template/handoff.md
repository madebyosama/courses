# Handoff

## Summary

A template for private online courses. It is a working demo course ("Course Template", 5 lessons in 3 levels and a summary) that is copied once per real course, then filled with that course's content and design. It grew out of the Claude 101 course and keeps its layout, reading style and features.

State on 13 December 2026: the template is complete, builds clean, and its tests pass. No real course has been made from it yet. The owner will bring the first content and design system next.

## Start here

The next job is to turn a copy of this template into a real course. Follow [prompts/new-course.md](prompts/new-course.md) step by step. It is done when `npm test`, `npm run build` and `npm run check` pass with no warnings, every lesson has audio, and the owner has read the course and approved it.

## Rules from the owner

1. **One course per folder, one Vercel project per course, one password per course.** Never put two courses in one folder. Why: each course keeps its own design, size and password, and a mistake in one cannot leak another.
2. **Never work in the template itself.** Copy it first. Fix template bugs in the template, then copy the fix into each course by hand.
3. **Easy to read beats faithful to the source.** Ask the owner how freely to rewrite before building each course. For a full rewrite, use the style of [docs/content-guide.md](docs/content-guide.md): short paragraphs, plain words, bold key words, one screenshot per step. Keep every fact, step, number and warning. Never invent facts. Mark anything you are unsure of in [docs/questions.md](docs/questions.md) instead of guessing.
4. **Only `theme.css` and `brand/` change for a new design.** Do not edit `course.css`, `course.js` or `build.mjs` to fit a design. If a design truly needs a layout change, ask the owner first and record it in the course's `docs/plan.md`.
5. **Lessons use only the allowed tags** listed in [docs/content-guide.md](docs/content-guide.md#allowed-tags). The build enforces this.
6. **Keep the repository small.** Images as WebP or SVG, under 1600 px wide. Videos under 2 minutes and 10 MB, otherwise unlisted YouTube. Delete media the build reports as unused.
7. **Never remove the password lock, write a password in the repo, or make a course repo public.**
8. **Every commit is a version**: small change 0.0.1, medium 0.1.0, big 1.0.0. See [docs/development.md](docs/development.md#versions).
9. **`content/` is read only.** Add to it; never edit or delete what the owner put there.

## Run it

Node 20 or newer.

```sh
npm install
npm run build        # writes course/, checks every tag, image, link and audio file
npm test             # password lock and image-size tests
npm run check        # every page and feature in Chrome; screenshots in check/
npm run audio        # AI voice, after text changes. One-time setup in docs/media.md
```

Open `course/index.html` in a browser. Nothing else is needed to view it.

## How it fits together

`build.mjs` reads `course.json` (the outline), `lessons/*.html` (the text), `theme.css` + `course.css` (the look), `brand/` (logo and fonts) and `course/media/` (pictures, video, audio), and writes plain HTML pages to `course/`. `course.js` is inlined into every page and runs the reader features. `middleware.js` is the password page on Vercel. Full detail: [docs/architecture.md](docs/architecture.md).

## Current state

Checked by running it on 13 December 2026, on Linux:

- `npm run build` passes: 5 lessons, 3 levels, summary, all tags, images and links verified.
- `npm test` passes: 5 tests (password lock and image sizes).
- `npm run check` passes in Google Chrome: every page fits phone and wide screens in light and dark with no console errors; AI audio plays and highlights, and the highlight button turns that off; a click on a sentence seeks; the recording plays; the viewer, contents, sidebar button, settings menu (larger text, laser pointer, contents, zen mode, dark mode, keyboard shortcuts, reset), ticks, search and Continue work; the password page renders.
- AI audio made with Kokoro through `audio.py` and ffmpeg on Linux. Word highlighting works on four lessons and the summary.
- A stand-in voice recording plays on the "Video and your own voice" lesson.

Not checked: Vercel deployment of this template (the middleware now imports `course.json`; see [docs/questions.md](docs/questions.md)), Safari, and `audio.py` on a Mac with afconvert since the ffmpeg change.

## Decisions

- **Lessons are HTML, not Markdown.** The page needs figures, captions, callouts and video that Markdown cannot express without HTML anyway, and Claude writes HTML reliably. The build checks it strictly instead.
- **Pictures, video and audio live only in `course/media/`.** One copy, never cleared by the build. No second source folder doubling the repo.
- **Claude draws diagrams and illustrations as SVG files**, with a light background drawn in, so they read on light and dark pages and open in the zoom viewer.
- **The design is a set of tokens.** `theme.css` holds every colour, font and size. `course.css` uses only those names. This is what lets a new design arrive without breaking the layout.
- **Recordings play without word highlighting.** Highlighting needs the start time of every word, which only AI audio gives. Aligning a human recording is possible later (see questions).
- **The last level on the home page is always dark**, as in Claude 101, using the theme's own dark values.
- Removed from Claude 101 because they only served its source: the Substack cleaner, promo cutting, paywall guesses, video downloads.

## Next steps

1. Owner answers [docs/questions.md](docs/questions.md).
2. Owner provides content and a design system for the first course.
3. Copy the template and follow [prompts/new-course.md](prompts/new-course.md).
4. Deploy the course as its own Vercel project with its own password.
5. Add the course to the courses home page (`../home`).

## Risks and traps

- **`course/media/` is the only copy of the media.** Never delete `course/` as a whole. The build clears everything in it except `media/`.
- **Changing lesson text makes its AI audio stale.** The build hides that player until `npm run audio` runs again. It never shows audio that does not match.
- **`build.mjs` and `course.js` must split text into words the same way** (`LEAF` in both). Change one, change both.
- **Git keeps every version of every media file forever.** Replacing a 50 MB video three times costs 150 MB. Get media right before committing.
- **Fonts may need a licence** to be put on a website. Check before adding them to `brand/fonts/`.

## Access

- Hosting: Vercel, one project per course. The output folder is `course/` (`vercel.json`).
- Password: the `COURSE_PASSWORD` environment variable in each Vercel project. It is never in the repo. The owner keeps it.
- Repositories: one private repository per course. The account is not decided yet; ask the owner.
