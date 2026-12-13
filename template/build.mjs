// Reads course.json, lessons/, summary.html, comments.json, theme.css, course.css and brand/, and writes the finished
// course to course/. Never edits its inputs. course/media/ is input too: it is never cleared (see docs/architecture.md).
import { load } from 'cheerio'
import { createHash } from 'node:crypto'
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { size } from './size.js'

const OUT = 'course/'
const norm = s => s.replace(/\s+/g, ' ').trim()
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)
const read = (file, fallback) => existsSync(file) ? readFileSync(file, 'utf8') : fallback

// ── The course outline ──────────────────────────────────────────────────────────────────────────
const course = JSON.parse(readFileSync('course.json', 'utf8'))
assert(course.title && course.levels?.length, 'course.json: needs "title" and at least one level')
const levels = course.levels.map((l, i) => {
  assert(l.name && l.lessons?.length, `course.json: level ${i + 1} needs "name" and at least one lesson`)
  return { ...l, n: i + 1 }
})
const lessons = levels.flatMap(l => l.lessons.map(x => ({ ...x, level: l })))
const slugs = new Set(lessons.map(l => l.slug))
assert.equal(slugs.size, lessons.length, 'course.json: two lessons share a slug')
for (const l of lessons) {
  assert(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(l.slug) && !['index', 'summary'].includes(l.slug), `course.json: "${l.slug}" is not a valid slug (lowercase words joined by -, not index or summary)`)
  assert(l.title && l.description, `course.json: ${l.slug} needs "title" and "description"`)
  assert(existsSync(`lessons/${l.slug}.html`), `lessons/${l.slug}.html is missing`)
}
for (const f of readdirSync('lessons')) assert(slugs.has(f.replace(/\.html$/, '')), `lessons/${f} is not in course.json. Add it, or move it out of lessons/`)
const summaryHtml = read('summary.html')
const summary = summaryHtml && { slug: 'summary', title: course.summary?.title ?? 'Course summary', description: course.summary?.description ?? 'Every lesson in a few lines, and what to do first.' }

// ── Output folder ───────────────────────────────────────────────────────────────────────────────
mkdirSync(OUT + 'media', { recursive: true })
for (const f of readdirSync(OUT)) if (f !== 'media') rmSync(OUT + f, { recursive: true })
cpSync('brand', OUT + 'assets', { recursive: true })
copyFileSync('brand/logo.svg', OUT + 'favicon.svg')
// Asset links end in ?v=<content hash>, so browsers keep them for a year (vercel.json) and a changed file gets a new address.
const v = (file, dir = '') => `${file}?v=${createHash('sha1').update(readFileSync(OUT + dir + file)).digest('hex').slice(0, 10)}`
writeFileSync(OUT + 'assets/course.css', (readFileSync('theme.css', 'utf8') + '\n' + readFileSync('course.css', 'utf8'))
  .replace(/url\((["']?)(fonts\/[^)"'?]+)\1\)/g, (m, q, f) => existsSync(OUT + 'assets/' + f) ? `url(${q}${v(f, 'assets/')}${q})` : m))
const CSS = v('assets/course.css'), LOGO = v('assets/logo.svg')
// Every word of the course, for the home page search. A script, not JSON, so it also loads from a folder. Holds lesson text: keep it locked.
const plain = file => norm(load(readFileSync(file, 'utf8').replace(/</g, ' <')).text())
writeFileSync(OUT + 'assets/search.js', `window.SEARCH = ${JSON.stringify(Object.fromEntries([...lessons.map(l => [l.slug, plain(`lessons/${l.slug}.html`)]), ...summary ? [['summary', plain('summary.html')]] : []]))}\n`)
const SCRIPT = readFileSync('course.js', 'utf8').replace("'assets/search.js'", `'${v('assets/search.js')}'`)

// Rows of the settings menu, above Dark mode.
const HOME_SETTINGS = `<button class="reset"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v4h4M3.3 7a6.25 6.25 0 1 1-.4 3.5"/></svg>Reset progress</button>`
const LESSON_SETTINGS = `<div class="text-size" role="group" aria-label="Text size"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 14.5 6 3.5l4.5 11M3 11h6M14 5.5v5M11.5 8h5"/></svg>Text size<button class="smaller" aria-label="Smaller text" aria-keyshortcuts="-">−</button><button class="larger" aria-label="Larger text" aria-keyshortcuts="+">+</button></div>
<button class="laser" aria-keyshortcuts="L"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="9" r="2.5" fill="currentColor"/><path d="M9 1.5v2M9 14.5v2M1.5 9h2M14.5 9h2M3.7 3.7l1.4 1.4M12.9 12.9l1.4 1.4M3.7 14.3l1.4-1.4M12.9 5.1l1.4-1.4"/></svg>Laser pointer<kbd aria-hidden="true">L</kbd></button>
<button class="contents-toggle" aria-keyshortcuts="C"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M3 4.5h12M6 9h9M6 13.5h9"/></svg>Contents<kbd aria-hidden="true">C</kbd></button>
<button class="zen" aria-keyshortcuts="Z"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M12.5 3.2A7 7 0 1 0 16 9.3"/></svg>Zen mode<kbd aria-hidden="true">Z</kbd></button>`

// The list of keyboard shortcuts. course.js makes them work.
const shortcuts = settings => [['/', 'Search'], ...settings.includes('"listen"') ? [['P', 'Play or pause']] : [], ...settings === HOME_SETTINGS ? [] : [['Z', 'Zen mode'], ['L', 'Laser pointer'], ['+', 'Larger text'], ['−', 'Smaller text'], ['C', 'Contents'], ['S', 'Sidebar'], ['←', 'Previous lesson'], ['→', 'Next lesson']], ['T', 'Dark mode'], ['?', 'This list']]
  .map(([key, does]) => `<li>${does}<kbd>${key}</kbd></li>`).join('')

// Next lessons download when the reader points at a link. Prefetch only: a prerender would run course.js and move Continue.
const page = (title, body, settings) => `<!DOCTYPE html>
<html lang="${esc(course.lang ?? 'en')}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>${esc(title)}</title><link rel="icon" href="favicon.svg"><link rel="stylesheet" href="${CSS}">
<script type="speculationrules">{"prefetch":[{"where":{"selector_matches":"a[href$='.html']:not([target])"},"eagerness":"moderate"}]}</script>
<script>document.documentElement.dataset.theme = localStorage.getItem('theme') ?? ''; document.documentElement.dataset.sidebar = localStorage.getItem('sidebar') ?? ''; document.documentElement.dataset.text = (localStorage.getItem('text') ?? '').replace('large', '1'); document.documentElement.dataset.highlight = localStorage.getItem('highlight') ?? ''; document.documentElement.dataset.laser = localStorage.getItem('laser') ?? ''; document.documentElement.dataset.contents = localStorage.getItem('contents') ?? ''; document.documentElement.dataset.zen = localStorage.getItem('zen') ?? ''</script></head>
${body.replace('</body>', () => `<button class="settings" aria-label="Settings" title="Settings" popovertarget="settings"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M2 5.25h6.5M13.5 5.25H16M2 12.75h2.5M9.5 12.75H16"/><circle cx="11" cy="5.25" r="2.25"/><circle cx="7" cy="12.75" r="2.25"/></svg></button>
<div class="menu" id="settings" popover>${settings}<button class="theme" aria-keyshortcuts="T">Dark mode<kbd aria-hidden="true">T</kbd></button>
<button class="shortcuts" aria-keyshortcuts="?"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><rect x="1.5" y="4" width="15" height="10" rx="2"/><path d="M4.5 7.25h.01M7.5 7.25h.01M10.5 7.25h.01M13.5 7.25h.01M6 11h6"/></svg>Shortcuts<kbd aria-hidden="true">?</kbd></button></div>
<dialog class="ask keys" closedby="any" aria-labelledby="keys-title"><form method="dialog"><h2 id="keys-title">Keyboard shortcuts</h2><ul>${shortcuts(settings)}</ul><div><button type="button" class="keys-switch"></button><button autofocus>Close</button></div></form></dialog></body>`)}
<script>${SCRIPT}</script>
</html>
`

// ── Lesson bodies ───────────────────────────────────────────────────────────────────────────────
// The only tags and attributes a lesson may use. Anything else stops the build, so new content cannot break the layout.
// The build adds the rest itself: ids, loading, controls, target, image sizes and image links. See docs/content-guide.md.
const ALLOWED = {
  p: [], h2: [], h3: [], h4: [], h5: [], ul: [], ol: ['start'], li: [], hr: [], br: [],
  a: ['href'], strong: [], em: [], b: [], i: [], u: [], s: [], mark: [], code: [], pre: [], sub: [], sup: [], kbd: [],
  blockquote: [], div: ['class'], figure: [], figcaption: [], img: ['src', 'alt', 'width', 'height'],
  video: ['src', 'poster'], iframe: ['src', 'title'], table: [], thead: [], tbody: [], tr: [], th: [], td: [],
}
const MEDIA = /^media\/[\w.-]+$/
const used = new Set()
const words = html => (load(html).text().match(/\S+/g) ?? []).length

function lessonBody(slug, file) {
  const $ = load(readFileSync(file, 'utf8'), null, false)
  $('*').each((_, e) => {
    const where = `${file}: <${e.tagName}>`
    assert(ALLOWED[e.tagName], `${where} is not allowed. Use only: ${Object.keys(ALLOWED).join(' ')}`)
    for (const k of Object.keys(e.attribs)) assert(ALLOWED[e.tagName].includes(k), `${where} cannot have "${k}"`)
    if (e.tagName === 'div') assert.equal(e.attribs.class, 'callout', `${where} is only for <div class="callout">`)
  })
  $('img').each((_, e) => {
    const src = $(e).attr('src') ?? ''
    assert(MEDIA.test(src) && existsSync(OUT + src), `${file}: image ${src} must be a file in course/media/`)
    assert($(e).attr('alt') !== undefined, `${file}: ${src} needs alt text (alt="" only if it is pure decoration)`)
    const [w, h] = size(readFileSync(OUT + src)) ?? []
    if (w && !$(e).attr('width')) $(e).attr({ width: w, height: h })
    $(e).attr('loading', 'lazy')
    // A click opens the image viewer.
    if (!$(e).closest('a').length) $(e).wrap(`<a href="${src}"></a>`)
  })
  $('video').each((_, e) => {
    for (const k of ['src', 'poster']) if ($(e).attr(k)) assert(MEDIA.test($(e).attr(k)), `${file}: video ${k} must be a file in course/media/`)
    $(e).attr({ controls: '', preload: 'none' })
  })
  $('iframe').each((_, e) => {
    assert(/^https:\/\//.test($(e).attr('src') ?? '') && $(e).attr('title'), `${file}: an <iframe> needs an https src and a title`)
    $(e).attr({ loading: 'lazy', allowfullscreen: '' })
  })
  $('a[href]').each((_, e) => {
    const href = $(e).attr('href')
    if (/^https?:/.test(href)) $(e).attr({ target: '_blank', rel: 'noopener' })
    else assert(/^(#|mailto:|media\/)/.test(href) || slugs.has(href.replace(/\.html(#.*)?$/, '')) || href === 'summary.html', `${file}: link to ${href} goes nowhere. Link lessons as <slug>.html`)
  })
  assert(!$('h1').length, `${file}: no <h1>. The title comes from course.json`)
  return $.html()
}

// Lesson page header pills. Minutes come from course.json, or from the word count at 200 words a minute.
const minutes = l => l.minutes ?? Math.max(1, Math.round(words(read(`lessons/${l.slug}.html`)) / 200))
const pills = l => `<span class="pill level-${(l.level.n - 1) % 4 + 1}">${esc(l.level.label ?? l.level.name)}</span><span class="pill time-${minutes(l) > 7 ? 'long' : 'short'}">${minutes(l)} minute${minutes(l) === 1 ? '' : 's'}</span>`

// ── Home page ───────────────────────────────────────────────────────────────────────────────────
const card = (l, extra = pills(l)) => `<a class="card" href="${l.slug}.html" data-slug="${l.slug}"><h3>${esc(l.title)}</h3><p>${esc(l.description)}</p><p class="pills">${extra}</p></a>`
writeFileSync(OUT + 'index.html', page(course.title, `<body class="home">
<search class="find"><input type="text" aria-label="Search lessons" placeholder="Search lessons" autocomplete="off"><button aria-label="Search" title="Search" aria-expanded="false"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="5.25"/><path d="m12 12 4 4"/></svg></button></search>
<dialog class="ask" closedby="any" aria-labelledby="ask-title" aria-describedby="ask-text"><form method="dialog"><h2 id="ask-title">Clear all ticks?</h2><p id="ask-text">Every finished lesson loses its tick, and your place is forgotten. This cannot be undone.</p><div><button autofocus>Cancel</button><button class="clear">Clear ticks</button></div></form></dialog>
<header class="hero"><img src="${LOGO}" alt="" width="64" height="64"><h1>${esc(course.title)}</h1>${course.tagline ? `<p>${esc(course.tagline)}</p>` : ''}<a class="continue" hidden>Continue</a><script>document.currentScript.previousElementSibling.hidden = !localStorage.last /* before the first paint, or it pushes the lessons down */</script><p class="found" role="status"></p></header>
<main>${levels.map((l, i) => `<section class="level${i === levels.length - 1 && levels.length > 1 ? ' last' : ''}" id="level-${l.n}" aria-labelledby="level-${l.n}-name">
<h2 id="level-${l.n}-name"><img src="${LOGO}" alt="" width="32" height="32">${esc(l.name)}</h2><div class="cards">${l.lessons.map(x => card(lessons.find(y => y.slug === x.slug))).join('')}</div></section>`).join('\n')}
${summary ? `<section class="level" id="summary" aria-labelledby="summary-name"><h2 id="summary-name"><img src="${LOGO}" alt="" width="32" height="32">Summary</h2><div class="cards">${card(summary, '')}</div></section>` : ''}
</main></body>`, HOME_SETTINGS))

// ── Lesson pages ────────────────────────────────────────────────────────────────────────────────
const toc = current => levels.map(l => `<h2>${esc(l.name)}</h2><ol>${l.lessons.map(x =>
  `<li><a href="${x.slug}.html" data-slug="${x.slug}"${x.slug === current ? ' aria-current="page"' : ''}>${esc(x.title)}</a></li>`).join('')}</ol>`).join('') +
  (summary ? `<h2>Summary</h2><ol><li><a href="summary.html" data-slug="summary"${current === 'summary' ? ' aria-current="page"' : ''}>${esc(summary.title)}</a></li></ol>` : '')

// Spoken audio. audio.py reads spoken.json and writes media/<slug>.m4a, plus a .json with the start of every word.
// Must list words exactly as course.js does: same blocks, same order, split on whitespace.
const LEAF = 'p,h2,h3,h4,h5,li,figcaption,pre'
const spoken = {}, silent = []
// Two outline icons from Reicon (https://reicon.dev), MIT License, Copyright (c) 2025 REICON.
const icon = shapes => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">${shapes}</svg>`
const HEADPHONES = icon('<g fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2.25C6.06295 2.25 1.25001 7.06294 1.25001 13V16.7242C1.24999 16.7523 1.25 16.7811 1.25001 16.8109L1.25001 18.1891C1.24995 18.4759 1.24991 18.6816 1.27045 18.8639C1.44022 20.3706 2.62936 21.5598 4.13613 21.7295C4.31839 21.7501 4.52402 21.75 4.81088 21.75L4.88465 21.75C4.98859 21.7501 5.09654 21.7502 5.19595 21.739C6.00728 21.6476 6.64759 21.0072 6.73901 20.1959C6.75021 20.0965 6.75011 19.9886 6.75003 19.8846L6.75003 15.1153C6.75011 15.0114 6.75021 14.9034 6.73901 14.804C6.64759 13.9927 6.00728 13.3524 5.19595 13.261C5.09654 13.2498 4.98859 13.2499 4.88465 13.25L4.81092 13.25C4.52404 13.2499 4.3184 13.2499 4.13613 13.2704C3.62924 13.3275 3.15829 13.5 2.75001 13.7611V13C2.75001 7.89137 6.89138 3.75 12 3.75C17.1086 3.75 21.25 7.89137 21.25 13V13.7611C20.8417 13.5 20.3708 13.3275 19.8639 13.2704C19.6816 13.2499 19.476 13.2499 19.1891 13.25L19.1154 13.25C19.0114 13.2499 18.9035 13.2498 18.8041 13.261C17.9927 13.3524 17.3524 13.9927 17.261 14.804C17.2498 14.9034 17.2499 15.0114 17.25 15.1153V19.8846C17.2499 19.9886 17.2498 20.0965 17.261 20.1959C17.3524 21.0072 17.9927 21.6476 18.8041 21.739C18.9035 21.7502 19.0114 21.7501 19.1154 21.75L19.1891 21.75C19.476 21.75 19.6816 21.7501 19.8639 21.7295C21.3707 21.5598 22.5598 20.3706 22.7296 18.8639C22.7501 18.6816 22.7501 18.476 22.75 18.1892V16.8109C22.75 16.7814 22.75 16.7527 22.75 16.7249V13C22.75 7.06294 17.9371 2.25 12 2.25ZM21.25 16.8571C21.25 16.505 21.2488 16.3911 21.239 16.304C21.1476 15.4927 20.5073 14.8524 19.6959 14.761C19.6088 14.7512 19.495 14.75 19.1429 14.75C19.0736 14.75 19.0324 14.75 19.0013 14.7506C18.9815 14.751 18.9729 14.7515 18.9709 14.7517C18.8559 14.7652 18.7652 14.8558 18.7517 14.9708C18.7516 14.9729 18.751 14.9815 18.7507 15.0013C18.75 15.0324 18.75 15.0736 18.75 15.1428V19.8571C18.75 19.9264 18.75 19.9676 18.7507 19.9987C18.751 20.0185 18.7516 20.0271 18.7517 20.0291C18.7652 20.1441 18.8559 20.2348 18.9709 20.2483C18.9719 20.2483 18.9749 20.2485 18.9803 20.2487C18.9851 20.2489 18.992 20.2491 19.0013 20.2493C19.0324 20.2499 19.0736 20.25 19.1429 20.25C19.495 20.25 19.6088 20.2488 19.6959 20.239C20.5073 20.1476 21.1476 19.5072 21.239 18.6959C21.2488 18.6088 21.25 18.4949 21.25 18.1428V16.8571ZM2.75001 17.0011C2.75001 17.0007 2.75001 17.0004 2.75001 17V16.8414C2.75005 16.5016 2.75135 16.3898 2.76102 16.304C2.85243 15.4927 3.49274 14.8524 4.30407 14.761C4.39118 14.7512 4.50505 14.75 4.85715 14.75C4.92639 14.75 4.96761 14.75 4.99871 14.7506C5.01849 14.751 5.02711 14.7515 5.02917 14.7517C5.14413 14.7652 5.23481 14.8558 5.2483 14.9708C5.24845 14.9729 5.24898 14.9815 5.24937 15.0013C5.24998 15.0324 5.25001 15.0736 5.25001 15.1428V19.8571C5.25001 19.9264 5.24998 19.9676 5.24937 19.9987C5.24898 20.0185 5.24845 20.0271 5.2483 20.0291C5.23481 20.1441 5.14413 20.2348 5.02917 20.2483C5.02712 20.2484 5.01851 20.2489 4.99871 20.2493C4.96761 20.2499 4.92639 20.25 4.85715 20.25C4.50505 20.25 4.39118 20.2488 4.30407 20.239C3.49274 20.1476 2.85243 19.5072 2.76101 18.6959C2.7512 18.6088 2.75001 18.4949 2.75001 18.1428L2.75001 17.0011Z"/></g>')
const AUDIO_SETTING = `<button class="listen" aria-pressed="false" aria-keyshortcuts="P">${HEADPHONES}Listen along<kbd aria-hidden="true">P</kbd></button>\n` // only on pages with audio
const SYNC = icon('<g stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M22 12C22 17.52 17.52 22 12 22C6.48 22 3.11 16.44 3.11 16.44M3.11 16.44H7.63M3.11 16.44V21.44M2 12C2 6.48 6.44 2 12 2C18.67 2 22 7.56 22 7.56M22 7.56V2.56M22 7.56H17.56"/></g>')
const PLAY = '<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M4 2v14l12-7z"/><path d="M3 2h4v14H3zM11 2h4v14h-4z"/></svg>'
const audioPlayer = (file, sync) => `<div class="player"><p class="loading" role="status"></p><button class="play" aria-label="Play">${PLAY}</button><input class="timeline" type="range" min="0" max="${sync?.seconds ?? 0}" step="0.1" value="0" aria-label="Audio position"><span class="clock"></span>${sync ? `<button class="sync" aria-label="Go to the spoken word" title="Go to the spoken word">${SYNC}</button><button class="lit" aria-label="Highlight words" title="Highlight words"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.75" y="2.75" width="16.5" height="14.5" rx="3"/><path d="M6.5 13.5 10 6l3.5 7.5M7.7 11h4.6"/></svg></button>` : ''}<button class="speed" title="Playback speed"></button></div>
<audio data-file="${file}"></audio>${sync ? `<script type="application/json" id="words">${JSON.stringify(sync)}</script>` : ''}`

function player(slug, main) {
  // Your own recording wins over AI audio. It plays without word highlighting.
  const recording = ['m4a', 'mp3'].map(e => `media/${slug}.recording.${e}`).find(f => existsSync(OUT + f))
  if (recording) return used.add(recording), audioPlayer(recording)
  const $ = load(main), blocks = $('article').find(LEAF).filter((_, e) => !$(e).find(LEAF).length).toArray().map(e => $(e).text())
  const id = createHash('sha1').update(JSON.stringify(blocks)).digest('hex')
  spoken[slug] = { id, blocks }
  const file = `${OUT}media/${slug}.json`, audio = existsSync(file) && JSON.parse(readFileSync(file, 'utf8'))
  // Audio of older text would highlight the wrong words, so leave the player out until it is made again.
  if (audio?.id !== id) return void silent.push(slug) ?? ''
  assert.equal(audio.starts.length, blocks.join(' ').match(/\S+/g).length, `${slug}: audio and text have different word counts`)
  assert(existsSync(`${OUT}media/${slug}.m4a`), `${slug}: the audio file is missing, delete media/${slug}.json and run "npm run audio"`)
  used.add(`media/${slug}.json`).add(`media/${slug}.m4a`)
  return audioPlayer(`media/${slug}.m4a`, { seconds: audio.seconds, starts: audio.starts })
}

// Contents of one page: gives every heading an id, and lists them. Smaller headings inside the lesson are indented.
function contents(main) {
  const list = [], lesson = main.indexOf('</article>')
  const body = main.replace(/<h([2-5])>(.*?)<\/h\1>/gs, (_, level, inner, at) => {
    list.push({ level: at < lesson ? +level : 0, text: norm(load(inner).text()) })
    return `<h${level} id="part-${list.length}">${inner}</h${level}>`
  })
  if (!list.length) return { body, nav: '' }
  const top = Math.min(...list.filter(h => h.level).map(h => h.level))
  const sub = h => h.level > top ? ' class="sub"' : ''
  return { body, nav: `<nav class="parts" aria-label="On this page"><button class="rail" aria-label="Contents" popovertarget="contents">${list.map(h => `<i${sub(h)}></i>`).join('')}</button>
<div class="panel" id="contents" popover><p>Contents</p><ol>${list.map((h, i) => `<li${sub(h)}><a href="#part-${i + 1}">${esc(h.text)}</a></li>`).join('')}</ol></div></nav>` }
}

const coursePage = ({ slug, title }, head, main, prev, next, { body, nav } = contents(main), sound = player(slug, main)) => writeFileSync(OUT + slug + '.html', page(`${title} · ${course.title}`, `<body class="lesson" data-lesson="${slug}"><div class="progress" aria-hidden="true"></div>
<nav class="toc" aria-label="Lessons"><a class="brand" href="index.html"><img src="${LOGO}" alt="" width="28" height="28">${esc(course.title)}</a><div class="toc-list">${toc(slug)}</div></nav>
<button class="toc-toggle" aria-label="Lessons sidebar" title="Lessons sidebar (S)" aria-keyshortcuts="S"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="1.75" y="2.75" width="14.5" height="12.5" rx="2.5"/><path d="M6.75 3v12"/></svg></button>
<search class="find"><input type="text" aria-label="Search this lesson" placeholder="Search this lesson" autocomplete="off" enterkeyhint="next"><span class="found" role="status"></span><button aria-label="Search" title="Search" aria-expanded="false"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="5.25"/><path d="m12 12 4 4"/></svg></button></search>
<main><header>${head}</header>
${body}
<div class="finish"><span role="status"></span><button>Mark as finished</button></div>
<nav class="pager" aria-label="Previous and next lesson">${prev ? `<a href="${prev.slug}.html"><small>Previous</small>${esc(prev.title)}</a>` : '<a href="index.html"><small>Back to</small>All lessons</a>'}${next ? `<a class="next" href="${next.slug}.html"><small>Next</small>${esc(next.title)}</a>` : '<a class="next" href="index.html"><small>Finished</small>All lessons</a>'}</nav>
</main>${nav}${sound}
<button class="zen-off" aria-label="Exit zen mode" title="Exit zen mode"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M12.5 3.2A7 7 0 1 0 16 9.3"/></svg></button></body>`, (sound && AUDIO_SETTING) + LESSON_SETTINGS))

const comments = JSON.parse(read('comments.json', '{}'))
for (const slug in comments) assert(slugs.has(slug), `comments.json: no lesson called ${slug}`)
lessons.forEach((l, n) => {
  const said = comments[l.slug] ?? []
  coursePage(l, `<p class="where">${esc(l.level.label ?? l.level.name)} · Lesson ${n + 1} of ${lessons.length}</p><h1>${esc(l.title)}</h1><p class="subtitle">${esc(l.description)}</p><p class="pills">${pills(l)}</p>`,
    `<article class="prose">${lessonBody(l.slug, `lessons/${l.slug}.html`)}</article>
${said.length ? `<section class="comments"><h2>${esc(course.commentsTitle ?? 'Useful comments from readers')}</h2>${said.map(c => `<figure><blockquote>${esc(c.body)}</blockquote><figcaption>${esc(c.name)}</figcaption></figure>`).join('')}</section>` : ''}
${l.source ? `<p class="source">${esc(l.source.text)}${l.source.url ? ` <a href="${esc(l.source.url)}" target="_blank" rel="noopener">Original</a>` : ''}</p>` : ''}`,
    lessons[n - 1], lessons[n + 1] ?? summary)
})

if (summary) {
  // Every lesson must appear in the summary, so it cannot fall behind the course.
  for (const l of lessons) assert(summaryHtml.includes(`href="${l.slug}.html"`), `summary.html: add a part for ${l.slug} that links to ${l.slug}.html`)
  coursePage(summary, `<p class="where">After lesson ${lessons.length}</p><h1>${esc(summary.title)}</h1><p class="subtitle">${esc(summary.description)}</p>`,
    `<article class="prose">${lessonBody('summary', 'summary.html')}</article>`, lessons.at(-1))
}

writeFileSync('spoken.json', JSON.stringify(spoken))

// ── Checks ──────────────────────────────────────────────────────────────────────────────────────
// Every local link and file the pages mention must exist.
const files = new Set(readdirSync(OUT, { recursive: true }))
for (const f of readdirSync(OUT).filter(f => f.endsWith('.html')))
  for (const [, ref] of readFileSync(OUT + f, 'utf8').matchAll(/ (?:href|src|poster|data-file)="(?!https?:|mailto:|#)([^"#?]*)/g)) {
    assert(files.has(ref), `${f}: broken link ${ref}`)
    used.add(ref)
  }
// Media nobody links to still costs repo space and deploy time.
// AI audio of a lesson whose text changed is kept: npm run audio replaces it.
const audioOf = f => f.match(/^media\/([\w-]+)\.(json|m4a)$/)?.[1]
const unused = readdirSync(OUT + 'media', { recursive: true }).map(f => 'media/' + f)
  .filter(f => /\.\w+$/.test(f) && !used.has(f) && !(audioOf(f) in spoken))
if (unused.length) console.log(`not used by any page, delete or link them:\n${unused.map(f => '  course/' + f).join('\n')}`)
if (silent.length) console.log(`no up-to-date AI audio, run "npm run audio" (or add a recording): ${silent.join(', ')}`)
console.log(`${lessons.length} lessons in ${levels.length} levels${summary ? ' and a summary' : ''}, all tags, images and links verified`)
