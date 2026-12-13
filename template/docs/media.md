# Pictures, video and audio

All media lives in **`course/media/`**, one flat folder. It is the only copy: the build never clears it, so commit it. Lessons point at it as `media/<file>`.

Name files in lowercase with dashes, starting with the lesson's slug, so you can see what belongs where: `setup-1.webp`, `setup-2.webp`, `setup-flow.svg`, `setup-demo.mp4`.

After every build, read the line "not used by any page". Delete those files, or link them.

## Size budget

A course repo should stay under about 100 MB. Git keeps every version of every file forever, so a replaced file still costs space.

| Kind | Format | Limit |
|---|---|---|
| Screenshots, photos | WebP, quality 75 to 80 | 1600 px wide, about 50 to 200 KB |
| Diagrams, illustrations, icons | SVG | under 50 KB |
| Video | MP4 (H.264 + AAC) | under 2 minutes and 10 MB. Longer: unlisted YouTube |
| AI audio | M4A, made by `npm run audio` | about 0.3 MB a minute, automatic |
| Your recording | M4A or MP3, mono, 48 to 64 kbps | about 0.4 MB a minute |

## Images

```html
<figure><img src="media/setup-1.webp" alt="What the picture shows, in one sentence"><figcaption>1. Open <strong>Settings</strong>.</figcaption></figure>
```

- **Alt text is required.** Describe what the picture shows and why it is there. Use `alt=""` only for pure decoration.
- **Width and height are filled in by the build** from the file. You can leave them out.
- **Every image opens in the viewer** when clicked.
- An image without a caption can stand alone: `<p><img src="media/x.webp" alt="..."></p>` also works, but a `<figure>` is cleaner.

Convert a PNG or JPEG to WebP:

```sh
ffmpeg -i shot.png -vf "scale='min(1600,iw)':-2" -c:v libwebp -quality 78 course/media/setup-1.webp
# or, with Google's tool: cwebp -q 78 -resize 1600 0 shot.png -o course/media/setup-1.webp
```

### Screenshots

- Crop to the part that matters. Circle or arrow what to click (any screenshot tool does this).
- One screenshot per step. The caption starts with the step number.
- Hide private data: names, emails, account numbers.
- Same window size for every shot in a lesson, so steps line up.

## Diagrams and illustrations drawn by Claude

Claude cannot paint photos, but it draws clean vector pictures (SVG) very well: diagrams, flows, comparisons, models, timelines, simple illustrations and mock screens. The demo's [how-it-works.svg](../course/media/how-it-works.svg) and [lesson-anatomy.svg](../course/media/lesson-anatomy.svg) are examples. The prompt is [prompts/draw-diagrams.md](../prompts/draw-diagrams.md).

**When to add one.** Only when it explains faster than words:

- a **flow** or process (A, then B, then C)
- a **structure** (parts of a whole, layers, a page, a system)
- a **comparison** (before and after, option A against B)
- a **cycle**, a **timeline**, a **matrix** (2×2), a **ranking**
- an **abstract idea** made concrete with a simple metaphor picture

Not for decoration, and never for data the reader must trust to the exact number (use a table).

**Rules every drawing follows** (Claude checks these):

1. A full-size **background rectangle in the theme's page colour**, so it reads on light and dark pages and in the viewer.
2. Only the **theme's colours** (from `theme.css`, light values) and its fonts with safe fallbacks.
3. A `viewBox` and a `width`/`height`, landscape, about 960 wide.
4. A `<title>` inside the SVG, and alt text in the lesson.
5. **Text of 18 px or more** in a 960-wide drawing: it shows at about 70% in the lesson column. Few words.
6. No scripts, no links, no images inside, no external fonts. Under 50 KB.
7. One idea per drawing. If it needs a legend, it is two drawings.

**Real photos or painted illustrations**: make them with an image model the owner chooses, or use licensed stock, then convert to WebP. Record where each came from in the lesson's `source` or in `docs/plan.md`, and check the licence.

## Video

```html
<p>Here's the result:</p>
<video src="media/setup-demo.mp4" poster="media/setup-demo-poster.webp"></video>
```

- The build adds the controls, and nothing downloads until play is pressed.
- Always add a **poster** (a still frame), so the reader sees what the video is.
- Shrink a screen recording before adding it:

```sh
ffmpeg -i recording.mov -vf "scale='min(1280,iw)':-2,fps=24" -c:v libx264 -crf 28 -preset slow -c:a aac -b:a 64k -movflags +faststart course/media/setup-demo.mp4
ffmpeg -ss 2 -i course/media/setup-demo.mp4 -frames:v 1 -c:v libwebp -quality 75 course/media/setup-demo-poster.webp
```

- Videos with no sound: add `-an` to drop the audio track.
- **Long videos** go on YouTube as unlisted (or Vimeo), then embed them. They cost nothing in the repo, but need the internet and are not behind the course password:

```html
<iframe src="https://www.youtube-nocookie.com/embed/VIDEO_ID" title="What the video shows"></iframe>
```

## Audio

Every lesson can be listened to. There are two ways, and a lesson uses one.

### AI audio, with each word lit up

`npm run audio` reads every lesson whose text changed, with the open-source Kokoro voice, on your own computer. It writes `course/media/<slug>.m4a` and `course/media/<slug>.json` (the start of every word), then rebuilds. About one minute of work for four minutes of audio. The first run downloads the voice model (about 350 MB, kept outside the project).

**One-time setup:**

```sh
python3 -m venv .venv && .venv/bin/pip install uv
# Linux only: the encoder. Macs already have afconvert.
sudo apt install ffmpeg
```

**Then, after any text change:**

```sh
npm run audio                       # all changed lessons
.venv/bin/uv run audio.py welcome   # one lesson (run npm run build first)
VOICE=am_michael npm run audio      # another voice
```

- **Voices**: the list is at [huggingface.co/hexgrad/Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md). Names starting `a` are American English, `b` British. Pick one voice per course and write it in the course's `docs/plan.md`. Changing voice means deleting every `course/media/<slug>.json` and running `npm run audio` again.
- **Pronunciation**: `speakable()` in `audio.py` swaps what should not be read. It must swap one character for one character, so word positions still match.
- **When the text changes**, the old audio no longer matches, and the build hides that lesson's player until you run `npm run audio`. You will never ship audio that highlights the wrong words.
- **Other languages**: Kokoro speaks Spanish, French, Hindi, Italian, Japanese, Portuguese and Chinese with extra setup (see [questions.md](questions.md)).

### Your own recording

Record the lesson yourself, then save it as:

```
course/media/<slug>.recording.m4a     (or .mp3)
```

Run `npm run build`. The lesson now plays your recording, and `npm run audio` skips it. It has play, timeline, time and speed, but **no word highlighting** (only AI audio knows when each word starts).

Recording tips: a quiet room with soft furnishings; the microphone a hand's width away; read the lesson exactly as written, so readers can follow; leave a second of silence at the start; export mono.

Shrink a recording:

```sh
ffmpeg -i raw.wav -ac 1 -c:a aac -b:a 56k -movflags +faststart course/media/welcome.recording.m4a
```

To go back to AI audio, delete the recording and run `npm run audio`.

## Replacing the demo media

The demo files in `course/media/` (`how-it-works.svg`, `lesson-anatomy.svg`, `step-1.webp`, `step-2.webp`, `demo-video.mp4`, `demo-video-poster.webp`, the audio of each demo lesson, and `video-and-voice.recording.m4a`) are placeholders. When you replace the demo lessons, the build lists them as unused. Delete them then.
