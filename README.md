<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.svg">
  <img src="docs/banner-light.svg" alt="Courses. So easy, the words light up.">
</picture>
</p>

<div align="center">

**Turn a messy pile of notes into the easiest thing your reader will open all day.**

Short lessons. Big pictures. A voice that reads along. Just keep pressing Next.

[See it move](#see-it-move) · [Make a course](#make-a-course) · [What's inside](#whats-inside) · [Template docs](template/README.md)

</div>

<br>

## See it move

<p><a href="docs/tour.mp4"><img src="docs/tour.webp" alt="A tour of the demo course: opening a lesson, pressing play, words lighting up as they are spoken, clicking a sentence to hear it, switching to dark mode, and a tick appearing on the finished lesson"></a></p>

This is the real demo course, not a mock-up. [**Watch it with the sound on**](docs/tour.mp4) to hear the voice.

## It reads to you

<p><img src="docs/listen.webp" alt="A lesson close up, each word lighting up in orange at the moment it is spoken"></p>

**This is the best thing in here.** Press the headphones and every word lights up the moment it is spoken.

- **Click any sentence** and the voice jumps there.
- **Sit back** and the page scrolls along with the voice.
- **Pick your pace**, from 0.75× to 2×. It remembers.

The voice is AI, made once on your own computer. After that it is just a file: your readers need no app, no account and no AI.
Prefer your own voice? Record it, and the lesson plays that instead, without the lit words.

## Words that get out of the way

Every lesson is written to one rule: **one idea per paragraph, one or two sentences each.**

You bring this:

> Prior to the commencement of any photographic session, it is generally advisable for the practitioner to ensure that
> the battery has been sufficiently charged and that adequate storage capacity remains available on the memory card, as
> the exhaustion of either will necessitate the termination of the session.

Your reader gets this:

> **Charge your battery.**
>
> Then check your card has space.
>
> Run out of either, and the shoot is over.

Claude does the rewriting, as freely as you allow and under orders to keep every fact, step, number and warning. The full recipe is in the
[content guide](template/docs/content-guide.md).

## Pictures you can fall into

<p><img src="docs/viewer.webp" alt="Clicking a diagram in a lesson, which opens full screen, zooms in under the pointer, and moves on to the next picture"></p>

Click any picture and it fills the screen. Scroll or pinch to zoom up to 8×, swipe for the next one.

Claude draws the diagrams. You bring the screenshots and videos.

## Your design, not ours

<p><img src="docs/designs.webp" alt="The same lesson in four designs: warm cream, forest green, white and violet, and midnight blue with gold"></p>

**Same lesson, four designs.** The first is the template's own, the rest are examples. Only the colours, fonts, corners and logo changed. One file, [`theme.css`](template/theme.css), and one folder, `brand/`. The layout never moves.

## Anywhere, day or night

<p><img src="docs/anywhere.webp" alt="The same lesson in dark mode on a computer and in light mode on a phone"></p>

It fits the phone in your hand, follows your system's light or dark setting, and works offline.

<details>
<summary><b>And all the little things</b></summary>
<br>

- **You always know where you are.** "Lesson 3 of 5", a sidebar, and a line along the top that fills as you read.
- **Finished lessons get a tick.** It is saved in the reader's own browser, and nowhere else.
- **Every lesson says how long it takes**, right on its card.
- **Long lessons get a contents list** on the right edge, one dash per heading.
- **Videos load only when played.** YouTube and Vimeo embeds work too.
- **Built for everyone.** Keyboard, screen readers, and no movement for people who turn motion off.

The full list is in [features.md](template/docs/features.md).

</details>

## It catches mistakes before your reader does

Forget to describe a picture, and the build stops and tells you what to fix:

```text
lessons/pictures.html: media/step-1.webp needs alt text (alt="" only if it is pure decoration)
```

It does the same for broken links, missing pictures, stray tags and audio that doesn't match the words.

## Small on purpose

- **A whole lesson page is 16 KB** compressed, before pictures and sound. That is the "Listen along" lesson, script and styles included.
- **No server, no database, no reader accounts.** It is plain HTML that opens from a folder, even with no internet.
- **One password per course.** Online, every page, picture and sound sits behind it.

## Make a course

You need [Node 20 or newer](https://nodejs.org) and [Claude Code](https://claude.com/claude-code).

**1. Copy the template.** Name the copy after your course.

```sh
cp -r template photography-101
```

**2. Drop everything into `photography-101/content/`.** Documents, slides, transcripts, screenshots, notes.

**3. Open `photography-101/` in Claude Code and paste this:**

```text
Read START-HERE.md, then follow prompts/new-course.md.
My content is in content/. My design system is: [link, file or a few words].
```

Claude asks a few questions, including how freely it may rewrite your words, then writes the lessons, draws the diagrams, applies your design and makes the audio. You read it and say yes.

<sub>The voice needs a one-time setup: Python and, on Linux, ffmpeg. See [media.md](template/docs/media.md#ai-audio-with-each-word-lit-up).</sub>

**4. Publish it.** Each course gets its own private GitHub repository, its own Vercel project and its own password. Push the course folder,
import it in Vercel, and set `COURSE_PASSWORD` to a long passphrase ([step by step](template/docs/development.md#publish-online)). Then add a card for it in [`home/`](home/README.md).

<sub>The password page passes its tests, but has not been through a real Vercel deploy yet. Open your site in a private window and check it asks for the password before you share it.</sub>

> [!IMPORTANT]
> Never edit `template/` to make a course. Copy it. Every future course starts from it.

### Just want to look around?

```sh
cd template
npm install
npm run build
```

Then open `template/course/index.html`.

## What's inside

| Folder | What it is |
|---|---|
| [`template/`](template/README.md) | The demo course: 5 lessons, 3 levels and a summary. Copy it to start a new one |
| [`home/`](home/README.md) | The public page that links to every course |
| `docs/` | The pictures on this page |

Inside the template, [`START-HERE.md`](template/START-HERE.md) is the way in and [`handoff.md`](template/handoff.md) holds the rules, for people and for Claude.

## Licences

The voice is [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0). The audio and picture viewer icons are from
[Reicon](https://reicon.dev) (MIT). The banner is lettered in [Newsreader](https://github.com/productiontype/Newsreader) (OFL).
