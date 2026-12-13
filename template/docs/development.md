# Development

Needs Node 20 or newer. AI audio also needs Python 3.12 (see [media.md](media.md#audio)).

```sh
npm install          # first time only
npm run build
npm test
npm run check       # opens every page in Chrome and tests every feature, saves screenshots to check/
```

Open `course/index.html` in a browser (Linux `xdg-open`, Mac `open`). A good build ends with:

```
5 lessons in 3 levels and a summary, all tags, images and links verified
```

It may also list media no page uses, and lessons without up-to-date audio. Both are worth fixing before publishing.

## Common changes

| To do this | Change this, then `npm run build` |
|---|---|
| Add a lesson | Write `lessons/<slug>.html`, add it to `course.json`, add it to `summary.html`, then `npm run audio` |
| Remove a lesson | Delete it from `course.json`, `lessons/`, `summary.html` and `comments.json`. Delete the media the build lists as unused |
| Reorder lessons or levels | `course.json` |
| Rename a lesson | `title` in `course.json`. Keep the `slug` |
| Edit a lesson's text | `lessons/<slug>.html`, then `npm run audio` |
| Add a picture, video or recording | [media.md](media.md) |
| Add or remove a reader comment | `comments.json` |
| Edit the summary | `summary.html` |
| Remove the summary | Delete `summary.html` |
| Change the design | `theme.css` and `brand/` only ([design-system.md](design-system.md)) |
| Change the course name | `title` in `course.json`. The password page follows |
| Change the voice or a pronunciation | [media.md](media.md#ai-audio-with-each-word-lit-up) |
| Change how a feature works | `course.js` (browser), `build.mjs` (pages), `course.css` (layout). Do it in the template first |

## Check before calling it done

1. `npm test` and `npm run build` pass. No unused media, no lessons without audio.
2. `npm run check` passes. It opens every page in Chrome, wide and phone-width, light and dark, and tests audio, the highlight button, recordings, the image viewer, contents, the sidebar button, the buttons and player hiding on scroll, that nothing jumps when a setting changes, the settings menu (listen along, text size, laser pointer, contents, zen mode, dark mode, shortcuts, reset), ticks, search across and inside lessons, Continue and the password page. Needs Google Chrome (or `CHROME=/path/to/chromium`).
3. Look at the screenshots in `check/` (not committed): every page in light and dark, the player, the viewer, the password page.
4. `git status` shows no stray files (`spoken.json`, `node_modules/` and `.venv/` are ignored).

## When the build stops

The message names the file and what to fix. The usual ones:

| Message says | Fix |
|---|---|
| `<div> is only for <div class="callout">` / `<span> is not allowed` | Remove the tag and keep its text, or use an allowed tag ([content-guide.md](content-guide.md#allowed-tags)) |
| `cannot have "style"` / `"class"` / `"id"` | Remove the attribute. Looks come from the theme only |
| `image media/x.webp must be a file in course/media/` | Put the file there, or fix the name (case matters online) |
| `needs alt text` | Add `alt="what it shows"` |
| `link to x.html goes nowhere` | Use the lesson's slug: `href="slug.html"` |
| `summary.html: add a part for <slug>` | Add a heading and link for that lesson to `summary.html` |
| `audio and text have different word counts` | Delete `course/media/<slug>.json` and run `npm run audio` |
| `lessons/x.html is not in course.json` | Add it to `course.json`, or move the file out |

## Publish online

Each course is its own private GitHub repository and its own Vercel project.

1. Create a **private** repository and push the course folder to it.
2. In Vercel: **Add New → Project**, import the repository. Vercel reads `vercel.json` and serves `course/`. Leave the build settings at their defaults: it runs `npm run build`.
3. **Settings → Environment Variables**: add `COURSE_PASSWORD` for Production and Preview. Use a long passphrase. **Redeploy.**
4. Open the site in a private window. It must ask for the password, and show the course name and colours.
5. Optional: **Settings → Domains** to give it an address such as `photo.yourdomain.com`.
6. Add the course to the courses home page (`../home/index.html`).

Rules:

- Never write the password in the repo. Change it in Vercel, then redeploy. Changing it signs everyone out.
- A browser stays signed in for 30 days.
- After changing `middleware.js`, run `npm test`, then check the deployed site in a private window.
- Commit `course/`, including `course/media/`. The build on Vercel needs the media, and does not make audio.

## Copying a template fix into a course

The template and each course are separate folders. When a bug is fixed or a feature added in the template:

1. Fix it in the template. Run its tests and build.
2. Copy only the engine files that changed (`build.mjs`, `course.js`, `course.css`, `size.js`, `audio.py`, `middleware.js` and their tests) into each course.
3. Run `npm test` and `npm run build` in each course. Never copy `theme.css`, `course.json`, `lessons/` or `brand/`: those belong to the course.

## Versions

Every commit is a version. Start the message with its number, such as `1.2.1 Fix the summary link`.

| Change | Example | Number |
|---|---|---|
| Small: a fix, a wording change, one image | 1.2.0 → 1.2.1 | last |
| Medium: a new lesson or feature, new audio | 1.2.1 → 1.3.0 | middle, last goes to 0 |
| Big: a redesign or a new course structure | 1.3.0 → 2.0.0 | first, others go to 0 |

Keep one kind of change per commit. The first commit is 1.0.0. `git log --oneline` shows the latest number.
