# Course Template

A private online course that is easy to read and easy to listen to, made from your content and dressed in your design. This repository is the **template**: a working demo course to copy once per new course.

**Start with [START-HERE.md](START-HERE.md).**

## What every course gets

- A home page of levels and lesson cards, ticks for the lessons the reader marks as finished and a way to clear them, search across every lesson and inside each one, and Continue where you left off
- Lesson pages with a sidebar readers can hide, "Lesson 3 of 12", a contents rail, reading progress, Previous and Next
- Short, easy lessons written in one tested style ([docs/content-guide.md](docs/content-guide.md))
- Screenshots and diagrams that open full screen and zoom; short videos; YouTube embeds
- AI audio that lights up each word as it is spoken (readers can turn that off), or your own recordings
- Light and dark mode, three larger text sizes, a laser pointer for presenting, phone layout, keyboard shortcuts and screen-reader support
- One password per course on Vercel; plain HTML that also works offline
- A build that refuses anything that would break the page

Full list: [docs/features.md](docs/features.md).

## Use it

```sh
npm install
npm run build        # then open course/index.html
npm test
npm run audio        # AI voice; setup in docs/media.md
```

## Make a course from it

Copy this folder, put your content in `content/`, open it in Claude Code and paste:

```text
Read START-HERE.md, then follow prompts/new-course.md.
My content is in content/. My design system is: [link, file or a few words].
```

## Credit

Built from the Claude 101 course engine. The audio and image viewer icons are from [Reicon](https://reicon.dev) (MIT). The AI voice is [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0). Demo media is made for this template.
