# Plan

## Done: the template (13 December 2026)

- [x] Engine taken from Claude 101: build, reader features, password lock, AI audio
- [x] Content comes from `course.json` and `lessons/`, not from saved web pages
- [x] The build checks every tag, attribute, image, video, link and audio file
- [x] The design moved into tokens (`theme.css`); `course.css` uses only tokens
- [x] Own home page (no copied stylesheet), password page styled by the course
- [x] Your own recordings play beside AI audio
- [x] `audio.py` works on Linux (ffmpeg) as well as Mac (afconvert); voice picked with `VOICE=`
- [x] Image sizes read from files, so pages never jump
- [x] `npm run check`: every page and feature tested in Chrome, with screenshots
- [x] Tables, keys (`kbd`), embeds (`iframe`) supported
- [x] Demo course: 5 lessons in 3 levels and a summary, tiny placeholder media, diagrams drawn by Claude
- [x] Docs and prompts for making a new course
- [x] Courses home page in `../home`

## Next: the first real course

Follow [prompts/new-course.md](../prompts/new-course.md). In short:

- [ ] Owner answers [questions.md](questions.md)
- [ ] Owner provides content (in `content/`) and a design system
- [ ] Copy this folder; rename it after the course
- [ ] Plan the outline and agree it with the owner
- [ ] Apply the design ([prompts/apply-design.md](../prompts/apply-design.md))
- [ ] Write the lessons ([prompts/convert-content.md](../prompts/convert-content.md))
- [ ] Draw the diagrams ([prompts/draw-diagrams.md](../prompts/draw-diagrams.md))
- [ ] Add the owner's screenshots and videos
- [ ] Write the summary ([prompts/write-summary.md](../prompts/write-summary.md))
- [ ] Make the audio, or add recordings
- [ ] Review ([prompts/review-course.md](../prompts/review-course.md)) and owner approval
- [ ] Publish on Vercel with its own password; add it to `../home`
- [ ] Update the course's own `handoff.md` and this plan

## Later, if the owner wants

See [questions.md](questions.md) for each, with the cost.
