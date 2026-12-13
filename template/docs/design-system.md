# Design system

How a course looks, and how to give it a new design **without breaking the layout or any feature**.

## The one rule

A new design changes **only `theme.css` and `brand/`**.

| File | Holds | Change it for a new design? |
|---|---|---|
| `theme.css` | Every colour, font, size and radius, as named tokens | **Yes** |
| `brand/logo.svg` | The logo: favicon, home page, sidebar, password page | **Yes** |
| `brand/fonts/` | Font files, if the design uses fonts that are not on every computer | **Yes** |
| `course.css` | Layout and components. Uses only the tokens | No |
| `course.js` | Reader features. Depends on class names in `course.css` | No |
| `build.mjs` | Writes the pages and their class names | No |

Why this works: `course.css` never names a colour, font or size of its own. It says `var(--accent)`, `var(--font-serif)`, `var(--radius)`. Change the token and every place that uses it changes together, in light and dark, on every page, and nothing moves out of place.

If a design truly needs something tokens cannot do (a different layout, a new component), stop and ask the owner. Record the change and the reason in the course's `docs/plan.md`, since it makes that course drift from the template.

## Tokens

Each colour has a light and a dark value: `light-dark(light, dark)`.

### Surfaces

| Token | Paints | Template value (light / dark) |
|---|---|---|
| `--bg` | The page | `#f5f4ed` / `#141413` |
| `--panel` | Sidebar, quotes, every other home section, inline code, table headers | `#f1e4d3` / `#1f1e1d` |
| `--card` | Cards, callouts, code blocks, comments, round buttons, settings menu, player, reset popup, Previous/Next | `#ffffff` / `#30302e` |
| `--hover` | Hovered cards and links, `<mark>` highlight | `#f8e6d8` / `#3a3937` |
| `--line` | Borders, dividers, the sentence under the pointer while listening | `#e5b89c` / `#55534e` |

### Text

| Token | Paints | Template value |
|---|---|---|
| `--text` | Main text and headings | `#141413` / `#faf9f5` |
| `--muted` | Sidebar links, captions, subtitles, "Lesson 3 of 5" | `#5e5d59` / `#b0aea5` |

### Brand

| Token | Paints | Template value |
|---|---|---|
| `--accent` | Link underlines, ticks, list markers, focus ring, progress line, contents marker, scrollbar, audio slider, card arrow, laser pointer | `#c96442` / `#d97757` |
| `--strong` | Play button, the word being spoken, the password button, the Clear ticks, Continue and Mark as finished buttons | `#b4532f` |
| `--strong-hover` | Hovered play, password, Clear ticks, Continue and Mark as finished buttons | `#9b3a24` |
| `--on-strong` | Text and icons on `--strong` | `#ffffff` |

### Pills

| Token | Paints |
|---|---|
| `--level-1-bg` … `--level-4-bg`, `--level-1-text` … `--level-4-text` | Level pill on cards and lesson headers. Level 5 reuses level 1's colours, and so on |
| `--time-short-bg`, `--time-short-text` | Reading time of 7 minutes or less |
| `--time-long-bg`, `--time-long-text` | Reading time over 7 minutes |

### Type

| Token | Used for | Template value |
|---|---|---|
| `--font-serif` | Headings, titles, brand, card titles, Previous/Next. It need not be a serif: it is the *display* font | Georgia |
| `--font-sans` | Body text, buttons, everything else | system UI font |
| `--font-mono` | Code, prompts in `<pre>` | system monospace |
| `--heading-weight` | Weight of display text | `500` |
| `--heading-tracking` | Letter spacing of big titles | `-.025em` |
| `--body-size` | Lesson text size. The text size setting shows it 20%, 40% or 60% bigger | `1.0625rem` (17 px) |
| `--body-leading` | Lesson line height | `1.65` |

### Shape and space

| Token | Controls | Template value |
|---|---|---|
| `--radius` | Corners of cards, images, callouts, quotes, comments, inputs | `1rem` |
| `--sidebar` | Lesson list width on wide screens | `17rem` |
| `--column` | Reading column width | `46rem` |

## Fitting a new design system, step by step

The prompt for Claude is [prompts/apply-design.md](../prompts/apply-design.md). By hand:

1. **Collect the design's values**: background, surface, border, text, secondary text, brand colour, a darker brand colour for buttons, fonts, corner radius. Take dark-mode values from the design if it has them.
2. **Map them onto the tokens** with the tables above. Most design systems have the same roles under other names:

   | Design systems often call it | Token |
   |---|---|
   | background, canvas, base | `--bg` |
   | surface-2, subtle, muted background, secondary background | `--panel` |
   | surface, card, elevated, paper | `--card` |
   | border, divider, outline, stroke | `--line` |
   | foreground, on-surface, primary text | `--text` |
   | secondary/tertiary text, subdued | `--muted` |
   | primary, brand, accent, link | `--accent` |
   | primary-strong, button, CTA, primary-600/700 | `--strong` |

3. **No dark mode in the design?** Make one: dark `--bg` near black with a hint of the brand hue, `--panel` and `--card` slightly lighter steps, `--text` near white, a lighter `--accent`.
4. **Fonts**: copy the `.woff2` files to `brand/fonts/`, uncomment the `@font-face` lines at the top of `theme.css`, name your files, and put the family first in `--font-serif` / `--font-sans`. Keep the fallbacks after it. Paths are relative to `course/assets/`, so `url(fonts/x.woff2)` is right. Check the font's licence allows web use.
5. **Logo**: replace `brand/logo.svg`. Square, simple, readable at 28 px, works on light and dark. Keep the file name.
6. **Build and check**: `npm run build`, then `npm run check`. It tests every feature and saves screenshots of every page, light and dark, wide and phone, plus the player, viewer and password page, to `check/`. Look at every screenshot.
7. **Check contrast** (below). Fix any pair that fails by moving the lighter colour, not by changing `course.css`.

## Check contrast

Text must reach 4.5:1 against what it sits on. Check these pairs, in light and in dark:

- `--text` on `--bg`, `--panel`, `--card`, `--hover`
- `--muted` on `--bg`, `--panel`, `--card`
- `--on-strong` on `--strong` and `--strong-hover`
- each `--level-N-text` on `--level-N-bg`, each `--time-*-text` on its `-bg`
- `--accent` on `--bg` needs 3:1 (it marks links and focus, beside underlined text)

Any contrast checker works, such as the one in Chrome's DevTools colour picker, or webaim.org/resources/contrastchecker.

## Things that are fixed on purpose

- **The image viewer is always dark**, whatever the theme, so pictures stand out.
- **The last level on the home page is always dark.** It uses the theme's own dark values, so it matches any design. To turn it off, delete the `.level.last` rule (a change to `course.css`, so ask first).
- **Fixed sidebar, not sticky**: sticky shakes while the page scrolls.
- **Image width is not set in CSS**: it would cancel the space reserved before images load, and jumps would land short.

## Class names are a contract

`build.mjs` writes these classes and `course.js` looks for them. Restyle them through tokens, never rename them.

| Class | Element |
|---|---|
| `home`, `hero`, `level`, `last`, `cards`, `card`, `pills`, `pill`, `level-1`…`level-4`, `time-short`, `time-long`, `done`, `reset`, `ask`, `clear`, `find`, `open`, `continue`, `reading`, `found` | Home page |
| `lesson`, `toc`, `toc-list`, `toc-toggle`, `text-size`, `smaller`, `larger`, `laser`, `trail`, `contents-toggle`, `zen`, `zen-off`, `shortcuts`, `keys`, `keys-switch`, `down`, `find`, `open`, `found`, `brand`, `where`, `subtitle`, `prose`, `callout`, `comments`, `source`, `finish`, `marked`, `pager`, `next` | Lesson page |
| `progress`, `parts`, `rail`, `sub`, `on`, `panel` | Reading progress and contents |
| `settings`, `menu`, `theme`, `listen`, `player`, `loading`, `play`, `timeline`, `clock`, `sync`, `lit`, `speed`, `audio-on`, `listening`, `synced` | Settings and audio |
| `lightbox`, `stage`, `zoomed`, `tools`, `in`, `out`, `close`, `prev`, `forward` | Image viewer |
| `lock` | Password page |
| `scrolling` | Scrollbars |
