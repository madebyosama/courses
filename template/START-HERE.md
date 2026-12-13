# Start here

This folder is a **course template**: a working demo course that you turn into a real one. Every course you make from it gets its own content, its own design and its own password, with the same layout and features.

## Make a new course in five steps

1. **Copy this folder** inside `courses/` and rename it after the course, such as `courses/photography-101`. Never work in the template itself.
2. **Put your content in `content/`**: documents, notes, slides, transcripts, saved web pages, anything. Put your screenshots and videos in `content/` too.
3. **Gather your design**: a brand guide, a website to match, a screenshot, or just colours, fonts and a logo.
4. **Open the folder in Claude Code** and paste:

   ```text
   Read START-HERE.md, then follow prompts/new-course.md.
   My content is in content/. My design system is: [link, file or a few words].
   ```

5. **Answer Claude's questions**, read the course it builds, and publish it (see [docs/development.md](docs/development.md#publish-online)).

Claude rewrites your content into short, easy lessons in the style of [docs/content-guide.md](docs/content-guide.md), draws the diagrams, applies your design, makes the audio, and checks everything with the build.

## See the demo first

```sh
npm install
npm run build
xdg-open course/index.html   # Mac: open course/index.html
```

The demo is five short lessons about the template itself. Each one shows features: text and formatting, pictures and diagrams, video and a voice recording, AI audio that lights up each word, and how to make it yours.

## Where everything is

| You want to | Read |
|---|---|
| Know the rules before changing anything (people and AI) | [handoff.md](handoff.md) |
| See every feature | [docs/features.md](docs/features.md) |
| Write or convert lessons | [docs/content-guide.md](docs/content-guide.md) |
| Add images, diagrams, video or audio | [docs/media.md](docs/media.md) |
| Fit a new design without breaking anything | [docs/design-system.md](docs/design-system.md) |
| Understand how the files fit together | [docs/architecture.md](docs/architecture.md) |
| Build, test, publish, set the password | [docs/development.md](docs/development.md) |
| See what is done and what comes next | [docs/plan.md](docs/plan.md) |
| Answer the open questions | [docs/questions.md](docs/questions.md) |
| Copy a ready prompt for Claude | [prompts/](prompts/) |

## The files you will touch

```
course.json      the outline: title, levels, lessons
lessons/         one HTML file per lesson
summary.html     the last page (optional)
comments.json    reader tips at the end of lessons (optional)
theme.css        the design: colours, fonts, sizes
brand/           logo.svg and fonts/
course/media/    images, videos and audio
content/         your raw material, read by Claude, never published
```

Everything else is the engine. You should not need to open it.
