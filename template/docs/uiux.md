# Look and feel: glitches to fix next

Small things that snap, jump or feel unfinished. Nothing in the first list is fixed yet.
Found 13 December 2026 in Chrome, in the template, Claude 101 and Paul Graham. "Measured" means seen frame by frame. "From the code" means not seen yet, so test it first.

**Size**: 3 is noticed by everyone, 1 only if you look for it. **Ease**: 3 is under an hour, 1 is a day.

## To fix

| # | What happens | How to test it | Good when | Found | Size | Ease |
|---|---|---|---|---|---|---|
| 1 | **Hiding the sidebar snaps.** The sidebar vanishes and the text jumps 136 px sideways in one frame | Press the sidebar icon on a wide screen | The sidebar slides and the text glides with it, in about 0.2 s | Measured | 3 | 2 |
| 2 | **Zen mode snaps.** Everything vanishes and the text jumps sideways in one frame | Press `Z` twice | Everything around the lesson fades, and the text glides | Measured | 3 | 2 |
| 3 | **The settings menu snaps** open and shut | Press the settings button, then Esc | A short fade, with a small move from the button | Measured | 3 | 3 |
| 4 | **The audio player pops in** and out at the bottom | Turn Listen along on, then off | It slides up, as it already does when you scroll | Measured | 3 | 2 |
| 5 | **Popups snap**: the shortcut list and Clear all ticks, with their dark backdrop | Press `?`, then Esc | The popup and backdrop fade together | Measured | 2 | 3 |
| 6 | **The picture viewer snaps** open | Click a picture in a lesson | It fades in. Growing out of the picture is better, but more work | Measured | 2 | 2 |
| 7 | **The contents list snaps** open and shut | Click the dashes on the right | Same fade as the settings menu | Measured | 2 | 3 |
| 8 | **Home search forgets your place.** The page jumps to the top, and stays there when you close the search | Scroll down the home page, press `/`, type a letter, press Esc | Closing the search brings you back to where you were | Measured | 2 | 3 |
| 9 | **Cards jump into new places** while you type in the home search | Type slowly in the home search | Cards fade or glide. Must stay fast with 235 cards | From the code | 2 | 1 |
| 10 | **Text size snaps.** The line being read stays put, but every other line jumps | Press `+` three times in the middle of a lesson | Probably fine as it is. Moving text is harder to read, so decide before building | Measured | 1 | 1 |
| 11 | **Letters change shape while the page loads** on Claude 101, and lines move a little (0.035, where under 0.1 counts as good) | Open a Claude 101 lesson on a slow connection | No visible change. Items 3 and 5 of [optimization.md](optimization.md) help | Measured | 2 | 2 |
| 12 | **Mark as finished swaps in one frame** to "✓ Finished" and Undo | Press the button at the end of a lesson | The tick appears with a small, calm movement | From the code | 1 | 3 |
| 13 | **The top of a lesson jumps on phones in zen mode**, as the bar with the course name vanishes | On a phone, at the top of a lesson, turn zen mode on | The bar slides away | Measured | 1 | 2 |
| 14 | **Dark mode switches in one hard flash** | Press `T` in a dark room | Colours fade in about 0.15 s, with no slow frames on long pages | From the code | 1 | 2 |

Start with 3, 5 and 7: one shared fade fixes all three. Then 1 and 2, which share the same movement.

## Rules for every fix

- **Reduced motion**: readers who ask their system for less movement get none. `course.css` already turns every transition off for them, so use transitions and nothing else.
- **Short**: 0.15 to 0.25 s. The buttons that hide on scroll use 0.2 s.
- **Only move or fade.** Use `translate` and `opacity`. Animating width or height makes long essays stutter.
- **Never delay a press.** The setting changes at once; only the picture of it takes time.
- **No new tools.** Browsers can do all of this in CSS. Where an older browser cannot, it snaps as it does today.

## Test by hand

Go through this on a computer and on a phone, in light and dark.

1. Press every row of the settings menu twice. The menu must not change size or move.
2. In the middle of a long lesson, press `+` `+` `+` `-` `-` `-`, then `Z` `Z`. The line you were reading must stay where it was.
3. Scroll down, then up. The buttons and player slide away and come back, with no flicker if you change direction quickly.
4. Press `Z`, `?` and `/` quickly, many times. Nothing may get stuck open or half faded.
5. Turn the phone on its side with the menu, the search, and then the player open.
6. Open the home page after reading a lesson. The cards must not move when Continue appears.
7. Press Mark as finished. Nothing below or above it may move.
8. Open the longest lesson and scroll fast while the audio plays. It must not stutter.
9. Turn on "reduce motion" in the system settings, and repeat 1 to 4. Nothing may move by itself.
10. Repeat on Safari, an iPhone and Firefox. None of them has been tested yet.

## Already fixed (13 December 2026)

`npm run check` tests all of these except the last.

| What moved | Cause |
|---|---|
| The settings menu changed width, by up to 15 px, with every tick | Rows now always keep room for the tick |
| The line being read moved, by up to 230 px on a phone, when the text size changed | The page now puts that line back where it was |
| The settings button vanished after leaving zen mode on a phone | The page moving by itself no longer counts as scrolling down |
| The page moved 12 px on Mark as finished | The row keeps its height |
| The home page moved down when Continue appeared | The button gets its room before the page is first drawn |
| Some sidebar titles wrapped onto a second line when ticked (12 of 235 in Paul Graham) | The tick no longer takes up room |
