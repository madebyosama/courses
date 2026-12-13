# Speed: what to do next

Goal: pages that open and respond faster, with no change to how anything looks or works.
Items 1 and 2 are built in the template (14 December 2026), not yet in Claude 101 or Paul Graham. The rest is not built. Measured 13 December 2026. Do the items top to bottom, and measure again after each one.

## Where the time goes now

A phone-size screen, a processor slowed 4 times, a 1.6 Mbit/s connection with 150 ms delay, files compressed, middle of 3 runs. Other work was running on the computer, so trust differences over 30% and ignore smaller ones.

| Page | Text appears | Main text or title done | Page blocked | Layout work | Downloaded |
|---|---|---|---|---|---|
| Template, a lesson | 0.9 s | 0.9 s | 0.1 s | 0.3 s | 36 KB |
| Paul Graham, home (235 cards) | 1.2 s | 1.2 s | 0.1 s | **2.4 s** | 74 KB |
| Paul Graham, long essay (`greatwork`) | 0.7 s | 1.3 s | **0.7 s** | 0.8 s | 94 KB |
| Claude 101, home | 0.9 s | 1.7 s | 0 s | 0.8 s | **375 KB** |
| Claude 101, a lesson | 0.9 s | **2.1 s** | 0.2 s | 0.7 s | **440 KB** |

The template itself is light. The waits come from heavy fonts, very long pages, and files that are asked for again on every page.

| File | Size (compressed) |
|---|---|
| `course.js`, copied into every page | 31 KB (11 KB) |
| `course.css` | 27 KB (8 KB) |
| Sidebar list, copied into every page, 235 lessons | 18 KB (5 KB) |
| Word times for Listen along, loaded even when audio stays off | 9 KB typical, 26 KB at most |
| Search text, loaded on the first search only | Claude 101 241 KB (90 KB), Paul Graham **2.9 MB (1 MB)** |
| Claude 101 heading fonts, 2 `.otf` files | 612 KB |

## Ranked list

Scores are 1 to 5, and 5 is always good. **Gain**: how much faster it feels. **Reach**: how many pages and courses it helps. **Effort**: 5 is under an hour. **Safety**: 5 cannot change looks or features. Total is out of 20.

| # | What to do | Gain | Reach | Effort | Safety | Total | Courses |
|---|---|---|---|---|---|---|---|
| 1 | **Keep files in the browser.** Name the CSS, fonts, logo and search file by their content, and tell the browser to keep them for a year | 4 | 5 | 4 | 4 | **17** | All |
| 2 | **Fetch the next lesson early**, when the reader points at a link or starts to press it (speculation rules, prefetch only) | 4 | 5 | 5 | 3 | **17** | All |
| 3 | **Turn `.otf` fonts into `.woff2`**, and stop the build on any other font type | 4 | 3 | 5 | 5 | **17** | Claude 101 |
| 4 | **Move `course.js` to its own kept file**, with item 1 | 3 | 5 | 4 | 4 | **16** | All |
| 5 | **Ask for the main fonts first** (preload), after item 3 | 3 | 3 | 5 | 4 | **15** | Claude 101, Paul Graham |
| 6 | **Fade in only the cards on screen** on the home page | 3 | 2 | 5 | 4 | **14** | Long courses |
| 7 | **Load word times only when Listen along is turned on** | 2 | 3 | 4 | 4 | **13** | Courses with audio |
| 8 | **Less work while scrolling**: remember where the headings are instead of measuring each one on every scroll | 2 | 4 | 3 | 4 | **13** | Long pages |
| 9 | **Turn large `.png` pictures into `.webp`** (11 files, 6.8 MB) | 2 | 1 | 4 | 4 | **11** | Claude 101 |
| 10 | **Build the sidebar list once** in a kept file instead of copying it into every page | 3 | 2 | 2 | 3 | **10** | Long courses |
| 11 | **Split or shrink the search text** for very long courses | 3 | 1 | 2 | 3 | **9** | Paul Graham |
| 12 | **Skip drawing text that is off screen** (`content-visibility`) | 2 | 2 | 4 | 1 | **9** | Long pages |

## How items 1 and 2 were built

- **Item 1**: `build.mjs` adds `?v=<content hash>` to the links to `course.css`, the logo, `search.js` and the fonts named in `course.css`. `vercel.json` tells the browser to keep any `/assets/` file asked for with `?v=` for a year, as `private`. File names do not change, so the password page and a course opened from a folder still work. Pages and `media/` are not kept.
- **Item 2**: every page has a `speculationrules` script that prefetches a same-site `.html` link when the reader points at it or starts to press it. Checked in Chrome: pointing at Next downloads the next lesson.

## What we already tried

Quick tests on copies. No course was changed.

| Test | Result |
|---|---|
| Claude 101 fonts as `.woff2` (item 3) | 612 KB became 136 KB. The lesson downloads 207 KB instead of 440 KB. The main text was not done sooner until the fonts were also asked for first |
| Items 3 and 5 together | Main text done in 1.6 s instead of 2.2 s |
| No card fade-in, Paul Graham home (item 6) | Layout work 0.9 s instead of 1.5 s |
| No sidebar list, long essay (item 10) | Main text done in 0.8 s instead of 1.1 s, page blocked 0.3 s instead of 0.5 s |
| Skip off-screen text, long essay (item 12) | Layout work 0.4 s instead of 0.9 s, but the main text was done **later** |
| Skip off-screen cards, Paul Graham home | Main text was done **later**. Not worth it |

Items 1, 2, 4, 7, 8, 9 and 11 are judged from the code and file sizes. They are not tested.

## Watch out for

- **Item 1, password**: every request goes through `middleware.js`. Kept files must be `private`, so no shared server stores a locked page, and the password page still needs its CSS and logo. Pages themselves must keep asking the server, or signing out would not work.
- **Item 1, names**: keep the plain names working when a course is opened from a folder.
- **Item 2, prefetch only**: opening the page in secret (prerender) would run `course.js` and could overwrite the reader's Continue place. Safari and Firefox may ignore the rules, which is harmless.
- **Item 3, licence**: check that a font's licence allows converting it.
- **Item 4, flash**: the one-line script in `<head>` that sets dark mode, text size and zen mode must stay in the page, or the page flashes.
- **Item 7, folder**: a page opened from a folder cannot fetch `.json`. Use a script file, as the search does.
- **Item 12, features**: search, Continue and Listen along all measure text that is off screen. Guessed heights would make them jump to the wrong place.

## Left out on purpose

- **A framework, bundler or service worker**: more to maintain, and the pages are already plain HTML.
- **Shortening names in the code (minifying)**: saves about 3 KB per page once compressed. Item 4 saves more.
- **Smaller audio or video**: they load only when the reader asks, and it would change the quality.

## How to know it worked

1. `npm run check` still passes, and its screenshots look the same as before.
2. Run the same measurement again and update the first table.
3. Targets on that slow phone: main text done under 1.5 s on every page, page blocked under 0.2 s, and a second lesson that downloads only its own text and pictures.
