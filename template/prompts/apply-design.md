# Prompt: apply a design system

Fits a new design into the course by changing only `theme.css` and `brand/`, so the layout and every feature keep working.

```text
Apply this design system to the course: <link, file, screenshot or description>.

Read docs/design-system.md first and follow its steps.

RULES
- Change only theme.css and files in brand/. Never course.css, course.js
  or build.mjs, and never rename a class.
- Every token in theme.css gets a value. Colours as light-dark(light, dark).
- If the design has no dark mode, make one as the guide says.
- Fonts: put .woff2 files in brand/fonts/, add @font-face lines at the top
  of theme.css, and put the family first in --font-serif or --font-sans,
  keeping the fallbacks. Tell me if a font's licence is unclear.
- Logo: brand/logo.svg, square, readable at 28 px on light and dark. If
  none is given, make a simple placeholder from the brand colour.
- If the design needs something tokens cannot do (a different layout, a
  new component), do not build it. List it for me with what it would
  change, and wait.

STEPS
1. List the design's values and the token each one maps to. Show me the
   table of token, old value, new value.
2. Write theme.css and brand/.
3. Check contrast for every pair in docs/design-system.md (Check
   contrast), in light and dark. Compute the ratios. Fix any that fail by
   adjusting the lighter colour, and tell me what you changed.
4. Run npm run build, then npm run check. It must pass. Look at every
   screenshot it saves in check/ (each page in light and dark, wide and
   phone, the audio player, image viewer, contents and password page) and
   fix anything that looks wrong, through theme.css only.
5. Tell me what you could not match, and anything that looks off.
```
