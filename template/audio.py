# /// script
# requires-python = "==3.12.*"
# dependencies = ["kokoro==0.9.4", "soundfile", "numpy", "en-core-web-sm @ https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl"]
# ///
"""Reads spoken.json (written by build.mjs) and speaks every lesson whose text changed.
Encodes with afconvert on a Mac, or ffmpeg anywhere else (Linux: sudo apt install ffmpeg)."""
import json, os, re, shutil, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from kokoro import KPipeline

# Voices: https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md The first letter is the language: a American, b British English.
VOICE, RATE, MEDIA = os.environ.get('VOICE', 'af_heart'), 24000, 'course/media/'
GAP = np.zeros(int(RATE * .25), dtype='float32')  # a breath between blocks

# Swap what should not be read out. One character for one, so positions still match the page.
def speakable(text):
    # A web address is spoken as its site name only.
    text = re.sub(r'(https?://)([^\s/]+)(/\S*?)?(?=[.,;:!?)]*(?:\s|$))', lambda m: ' ' * len(m[1]) + m[2] + ' ' * len(m[3] or ''), text)
    text = re.sub('[→⇒➜>|·]', ',', text)
    return re.sub('[\U0001F000-\U0001FAFF←-⇿⌀-➿⬀-⯿️‍*_#\\[\\]`]', ' ', text)

def speak(pipe, block):
    """Audio for one block, and the start in seconds of each of its words."""
    text, words = speakable(block), [m.span() for m in re.finditer(r'[^\s﻿]+', block)]
    starts, sound, pos, offset, lost, total = [None] * len(words), [], 0, 0, 0, 0
    if re.search(r'\w', text):
        for part in pipe(text, voice=VOICE, split_pattern=None):
            for t in part.tokens or []:
                total += 1
                at = text.find(t.text, pos, pos + len(t.text) + 40)
                if at < 0: lost += 1; continue
                pos = at + len(t.text)
                if t.start_ts is None: continue
                for i, (a, b) in enumerate(words):
                    if a < pos and b > at and starts[i] is None: starts[i] = offset + t.start_ts
            sound.append(part.audio.numpy()); offset += len(sound[-1]) / RATE
    last = 0
    for i, s in enumerate(starts): starts[i] = last = max(last, s if s is not None else last)
    return np.concatenate(sound + [GAP]), starts, lost, total

if __name__ == '__main__':
    pages, pipe = json.load(open('spoken.json')), None
    for slug in sys.argv[1:] or pages:
        page, out = pages[slug], MEDIA + slug
        if os.path.exists(out + '.json') and json.load(open(out + '.json'))['id'] == page['id']: continue
        pipe = pipe or KPipeline(lang_code=VOICE[0], repo_id='hexgrad/Kokoro-82M')
        sound, starts, offset, lost, total = [], [], 0, 0, 0
        for block in page['blocks']:
            s, w, l, t = speak(pipe, block)
            starts += [round((offset + x) * 100) for x in w]
            sound.append(s); offset += len(s) / RATE; lost += l; total += t
        assert lost <= total * .02, f'{slug}: {lost} of {total} spoken tokens not found in the text'
        with tempfile.NamedTemporaryFile(suffix='.wav') as wav:
            sf.write(wav.name, np.concatenate(sound), RATE)
            ffmpeg = os.environ.get('FFMPEG') or shutil.which('ffmpeg')
            if shutil.which('afconvert'): cmd = ['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '40000', wav.name, out + '.m4a']
            elif ffmpeg: cmd = [ffmpeg, '-y', '-loglevel', 'error', '-i', wav.name, '-c:a', 'aac', '-b:a', '40k', '-movflags', '+faststart', out + '.m4a']
            else: sys.exit('Install ffmpeg (Linux: sudo apt install ffmpeg), or run this on a Mac')
            subprocess.run(cmd, check=True)
        # Written last: without it the build ignores the audio.
        json.dump({'id': page['id'], 'seconds': round(offset, 1), 'starts': starts}, open(out + '.json', 'w'), separators=(',', ':'))
        print(f'{slug}: {offset / 60:.1f} min, {len(starts)} words, {lost} of {total} tokens unmatched', flush=True)
