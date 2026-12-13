# Features

Everything a course made from this template does, where it lives, and how to check it works. Nothing here needs a server, a database or an account: every page is plain HTML that also works when opened from a folder.

## Home page

| Feature | What the reader sees | Made by |
|---|---|---|
| Hero | Logo (gently floating), course title, tagline | `build.mjs` from `course.json` |
| Levels | One section per level, its name and the logo (spins on hover). Sections alternate between the page and panel colours | `build.mjs`, `.level` in `course.css` |
| Dark last level | The final level is always drawn in the theme's dark colours, as a finale | `.level.last` in `course.css` |
| Lesson cards | Title, description, a level pill and a reading-time pill. Arrow and lift on hover. Cards fade up one after another | `.card` |
| Ticks | A ✓ on every card the reader has marked as finished | `course.js`, saved in the browser |
| Continue mark | A ▸ on the card of the lesson the Continue button opens, unless it already has a tick | `.reading`, `course.js` |
| Search | The magnifier, top right. It grows into a text box; typing hides every card whose lesson does not hold all the words. Searches titles, descriptions and the full lesson text, ignoring case and accents. Esc or the magnifier closes it | `.find`, `course.js`, `assets/search.js` (written by `build.mjs`, loaded on the first search) |
| Continue | A button under the tagline that opens the last lesson at the same place, in the text and in the audio. After the end of a lesson it offers the next one. Hidden until a lesson has been opened | `.continue`, `course.js`, saved in the browser |
| Reset progress | In the settings menu, once there is a tick or a Continue button to clear. Asks first in a popup styled by the theme, then clears every tick and the Continue button | `.reset`, `.ask`, `course.js` |
| Summary card | A last section linking to the summary, if `summary.html` exists | `build.mjs` |

## Lesson page, top to bottom

1. **Reading progress**: a 4 px accent line along the top edge.
2. **Sidebar** (wide screens): course name, then every level and lesson, current one highlighted, finished ones ticked. It scrolls to the current lesson on open. Under 60rem it becomes a top bar linking home.
3. **Where you are**: "Beginner · Lesson 3 of 5".
4. **Title**, **subtitle** (the lesson's description), **pills** (level, minutes).
5. **The lesson** (see [content-guide.md](content-guide.md) for every element).
6. **Useful comments from readers**, if `comments.json` has any for this lesson.
7. **Source credit**, if the lesson has a `source` in `course.json`.
8. **Mark as finished**: ticks the lesson on the home page and in the sidebar. The button then gives way to "✓ Finished" and a separate Undo button.
9. **Previous and Next** cards. The first lesson's Previous goes home; the last goes to the summary, then home.

## Always on screen

| Feature | Detail |
|---|---|
| Hiding on scroll | Search, settings, the sidebar icon and the audio player slide away while the reader scrolls down and come back on the way up, so nothing covers the text. They stay while the sidebar is open, while one is in use, and when the voice scrolls the page |
| Settings | The round button at the top right of every page. Opens a menu of the settings below, with a tick by each one that is on. Esc or a click outside closes it |
| Dark mode | In settings. Follows the system setting until the reader picks one, then remembers it |
| Listen along | In settings, only on pages that have audio. Shows the player. Off on every page load |
| Text size | In settings, on lesson pages and the summary. − and + move the lesson text between normal and three larger sizes (20%, 40% and 60% bigger). Remembered on every page. Phones have it too |
| Laser pointer | In settings, on lesson pages. Turns the mouse into a glowing dot in the accent colour, for presenting. Hold and drag to draw a line that fades in under a second. While it is on, dragging does not select text. Remembered on every page. Not on touch screens, which have no mouse |
| Contents | In settings. Hides the contents rail, or brings it back. Remembered. Only where the rail shows |
| Zen mode | In settings, on lesson pages. Hides the sidebar, search, settings, contents, progress line and audio player. One round button, top right, ends it, and so does Esc. Remembered from lesson to lesson. Audio that is playing goes on; `P` pauses it |
| Shortcuts | `/` search, `P` play or pause (turns Listen along on), `Z` zen mode, `L` laser pointer, `+` `-` larger and smaller text, `C` contents, `S` sidebar, `T` light or dark, `←` `→` previous and next lesson, `?` the list. The home page has `/`, `T` and `?`. A settings row shows its key while you point at it. The list, also in settings, can switch them all off, for people who use voice control. They stay quiet while typing, with Ctrl, Alt or Cmd held, and while a popup or the image viewer is open. Not shown on touch screens |
| Sidebar button | The plain icon in the corner of the sidebar. With the sidebar hidden, it sits at the top left of the page. Hides the lesson list and re-centres the text, or brings it back. Remembered on every page. Hidden at 60rem and narrower |
| Search in the lesson | The magnifier, leftmost of the round buttons, grows into a box. Every match lights up and the box shows "2 of 7". Enter goes to the next one, Shift+Enter back, Esc closes. Ignores case and accents. On phones it covers the other buttons while open |
| Contents rail | Dashes on the right, one per heading, short for sub-headings, accent for where you are. Click for the list. Esc or click outside closes. Hidden under 60rem |
| Scrollbars | Accent colour, shown only while scrolling or hovered |

## Listening

Two kinds of audio. A lesson has at most one.

| | AI audio (synced) | Your recording |
|---|---|---|
| File | `course/media/<slug>.m4a` + `<slug>.json`, made by `npm run audio` | `course/media/<slug>.recording.m4a` or `.mp3`, made by you |
| Play, pause, timeline, time, speed | Yes | Yes |
| Each word lights up as spoken | Yes | No |
| Button in the player turns the lit words and the shading under the pointer off or on; remembered on every page | Yes | No |
| Point at a sentence, click to hear it from there | Yes | No |
| Page follows the voice; sync button jumps back | Yes | No |
| Text selectable while listening | No (clicks play sentences) | Yes |
| After the text changes | Player hidden until `npm run audio` runs again | Keeps playing; re-record it yourself |

Both: the file downloads only when the reader turns audio on, with a percentage; the speed (1× to 2×, and 0.75×) is remembered.

## Pictures and video

- **Image viewer**: click any lesson image. Arrow keys or swipe move between images; scroll, pinch, +/− or a click zoom; drag to look around; Esc closes. Shows "2 of 7 · caption".
- **Image sizes** are read from the files and written into the page, so nothing jumps while images load.
- **Lazy loading**: images and videos load only when needed.
- **Video**: native player, nothing downloads until play is pressed.
- **YouTube or Vimeo embeds**: allowed as an `<iframe>`, shown 16:9.

## Progress

A lesson is finished only when the reader presses **Mark as finished** at its end. Scrolling or listening to the end does not tick it. Progress stays in that browser (localStorage). No accounts.

## Password (online only)

On Vercel, every page, image, video and audio file is behind one password per course. The password page uses the course's own title, logo and colours. A browser stays signed in for 30 days. Changing the password signs everyone out. With no password set, the site stays closed. See [development.md](development.md#publish-online).

## Checks the build runs

The build stops, with a message saying what to fix, if:

- `course.json` is missing a title, a level, a lesson file, or has a bad or repeated slug
- a file in `lessons/` is not in `course.json`
- a lesson uses a tag or attribute that is not allowed, or an `<h1>`
- an image is not in `course/media/`, or has no `alt`
- a video is not in `course/media/`, or an iframe has no `https` address or title
- a link points to a lesson or file that does not exist
- the summary is missing a lesson
- a lesson's AI audio has a different word count from its text

It also lists media files no page uses, and lessons without up-to-date audio.

## Accessibility

- Every text link is underlined. Focus is always visible (accent ring).
- Every image needs alt text (enforced). Buttons have labels. The page has landmarks (`nav`, `main`) and the current lesson is marked for screen readers.
- Motion stops for readers who ask for reduced motion.
- The theme's colours must keep 4.5:1 contrast; [design-system.md](design-system.md#check-contrast) shows how to check.

## Suggested next (not built yet)

Faster pages have their own list in [optimization.md](optimization.md), and small glitches in [uiux.md](uiux.md).

Only what matters most, best first (13 December 2026). Scores are judgement, not measurement: 1 is low, 5 is high. **Ease** 5 means about an hour, 3 about a day.

| # | Suggestion | Reader value | Risk if skipped | Readers affected | Ease | Total /20 |
|---|---|---|---|---|---|---|
| 1 | **Prove the password online** | 5 | 5 | 5 | 4 | **19** |
| 2 | **Test Safari, iPhone and Firefox** | 4 | 5 | 4 | 3 | **16** |
| 3 | **Update existing courses from the template** | 3 | 4 | 4 | 3 | **14** |

1. **Prove the password online.** It passes local tests but has never run on Vercel. Deploy the demo once, try a right and a wrong password, and open a picture's address without signing in. Also add a Vercel Firewall rate limit: the lock does not limit wrong guesses.
2. **Test Safari, iPhone and Firefox.** `npm run check` uses Chrome only. Audio, lit words, the picture viewer and the popup are the parts most likely to differ.
3. **Update existing courses from the template.** Fixes are copied into each course by hand today, so courses drift apart. One command should bring over the engine files and stop if a course has changed them itself.

## Left out on purpose

Add one only if the owner asks. Each is noted in [questions.md](questions.md).

- Copy buttons on prompts
- Quizzes and certificates
- Accounts and progress across devices
- Word highlighting for human recordings
