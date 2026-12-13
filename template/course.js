const $ = (q, el = document) => el.querySelector(q)
const $$ = (q, el = document) => [...el.querySelectorAll(q)]

// Five outline icons from Reicon (https://reicon.dev), MIT License, Copyright (c) 2025 REICON.
const ICONS = {
  left: 'M10.5303 5.46967C10.8232 5.76256 10.8232 6.23744 10.5303 6.53033L5.81066 11.25H20C20.4142 11.25 20.75 11.5858 20.75 12C20.75 12.4142 20.4142 12.75 20 12.75H5.81066L10.5303 17.4697C10.8232 17.7626 10.8232 18.2374 10.5303 18.5303C10.2374 18.8232 9.76256 18.8232 9.46967 18.5303L3.46967 12.5303C3.17678 12.2374 3.17678 11.7626 3.46967 11.4697L9.46967 5.46967C9.76256 5.17678 10.2374 5.17678 10.5303 5.46967Z',
  right: 'M13.4697 5.46967C13.7626 5.17678 14.2374 5.17678 14.5303 5.46967L20.5303 11.4697C20.8232 11.7626 20.8232 12.2374 20.5303 12.5303L14.5303 18.5303C14.2374 18.8232 13.7626 18.8232 13.4697 18.5303C13.1768 18.2374 13.1768 17.7626 13.4697 17.4697L18.1893 12.75H4C3.58579 12.75 3.25 12.4142 3.25 12C3.25 11.5858 3.58579 11.25 4 11.25H18.1893L13.4697 6.53033C13.1768 6.23744 13.1768 5.76256 13.4697 5.46967Z',
  x: 'M18.4697 19.5303C18.7626 19.8232 19.2374 19.8232 19.5303 19.5303C19.8232 19.2374 19.8232 18.7626 19.5303 18.4697L13.0607 12L19.5303 5.53033C19.8232 5.23744 19.8232 4.76256 19.5303 4.46967C19.2374 4.17678 18.7626 4.17678 18.4697 4.46967L12 10.9393L5.53033 4.46967C5.23744 4.17678 4.76256 4.17678 4.46967 4.46967C4.17678 4.76256 4.17678 5.23744 4.46967 5.53033L10.9393 12L4.46967 18.4697C4.17678 18.7626 4.17678 19.2374 4.46967 19.5303C4.76256 19.8232 5.23744 19.8232 5.53033 19.5303L12 13.0607L18.4697 19.5303Z',
  plus: 'M11.25 20C11.25 20.4142 11.5858 20.75 12 20.75C12.4142 20.75 12.75 20.4142 12.75 20V12.75H20C20.4142 12.75 20.75 12.4142 20.75 12C20.75 11.5858 20.4142 11.25 20 11.25H12.75V4C12.75 3.58579 12.4142 3.25 12 3.25C11.5858 3.25 11.25 3.58579 11.25 4V11.25H4C3.58579 11.25 3.25 11.5858 3.25 12C3.25 12.4142 3.58579 12.75 4 12.75H11.25V20Z',
  minus: 'M20.75 12C20.75 12.4142 20.4142 12.75 20 12.75H4C3.58579 12.75 3.25 12.4142 3.25 12C3.25 11.5858 3.58579 11.25 4 11.25H20C20.4142 11.25 20.75 11.5858 20.75 12Z',
}

// Light and dark. The system setting decides until the reader picks one.
const root = document.documentElement, themeButton = $('.theme')
const isDark = () => (root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark'
const paintTheme = () => themeButton.setAttribute('aria-pressed', isDark())
themeButton.onclick = () => {
  root.dataset.theme = isDark() ? 'light' : 'dark'
  localStorage.setItem('theme', root.dataset.theme)
  paintTheme()
}
paintTheme()

// The top buttons and the player hide on the way down (.down in course.css), but never beside an open sidebar.
// Starts late, like the scrollbars below.
let hold = 0 // until when the voice scrolls the page: that must not take the pause button away
let before = 0 // where the last scroll ended
setTimeout(() => {
  before = scrollY
  addEventListener('scroll', () => {
    if (Math.abs(scrollY - before) < 8) return
    if (Date.now() > hold) root.classList.toggle('down', scrollY > before && scrollY > 80 && !$('.toc-list')?.offsetWidth)
    before = scrollY
  }, { passive: true })
}, 500)

// Show a scrollbar only while its own area scrolls. Starts late, to ignore the jumps a page makes as it opens.
setTimeout(() => addEventListener('scroll', ({ target }) => {
  const el = target === document ? root : target
  el.classList.add('scrolling')
  clearTimeout(el.hideBar)
  el.hideBar = setTimeout(() => el.classList.remove('scrolling'), 1000)
}, { capture: true, passive: true }), 500)

// The line along the top: how far down the page the reader is. The contents rail marks the same spot.
const readLine = $('.progress')
if (readLine) {
  const marks = $$('.rail i'), links = $$('.parts a'), heads = links.map(a => $(a.hash))
  const paintRead = () => {
    const read = Math.min(1, scrollY / (root.scrollHeight - innerHeight || 1))
    readLine.style.scale = `${read} 1`
    const now = read > .999 ? heads.length - 1 : heads.findLastIndex(h => h.getBoundingClientRect().top < innerHeight * .3)
    marks.forEach((m, i) => m.classList.toggle('on', i === now))
    links.forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))
  }
  // A page with no headings has no contents panel.
  const panel = $('.panel')
  if (panel) panel.onclick = e => { if (e.target.closest('a')) panel.hidePopover() }
  addEventListener('scroll', paintRead, { passive: true })
  new ResizeObserver(paintRead).observe(document.body)
}

// Progress ticks. Only the reader decides that a lesson is finished, with the button at its end.
// Read from storage every time: another tab may have changed it.
const done = () => new Set(JSON.parse(localStorage.getItem('done') || '[]'))
const finish = $('.finish')
const paintTicks = () => {
  const slugs = done()
  $$('[data-slug]').forEach(a => a.classList.toggle('done', slugs.has(a.dataset.slug)))
  if (!finish) return
  const marked = slugs.has(document.body.dataset.lesson)
  finish.classList.toggle('marked', marked)
  $('span', finish).textContent = marked ? '✓ Finished' : ''
  $('button', finish).textContent = marked ? 'Undo' : 'Mark as finished'
}
if (finish) $('button', finish).onclick = () => {
  const slugs = done(), slug = document.body.dataset.lesson
  slugs.delete(slug) || slugs.add(slug)
  localStorage.setItem('done', JSON.stringify([...slugs]))
  paintTicks()
}
paintTicks()
addEventListener('pageshow', paintTicks) // also runs when the Back button brings this page back
const reset = $('.reset')
if (reset) {
  reset.onclick = () => {
    $('.menu').hidePopover() // first, so focus comes back to the settings button
    $('.ask').showModal()
  }
  $('.ask .clear').onclick = () => {
    localStorage.removeItem('done')
    localStorage.removeItem('last')
    paintTicks()
    paintContinue()
  }
}

// Continue. Leaving a lesson saves the page, the block at the top of the screen and the audio time.
// The home page links back with #continue. A lesson read to its end continues at the next one.
const last = () => JSON.parse(localStorage.getItem('last') || 'null')
const goOn = $('.continue')
function paintContinue() {
  const card = last() && $$('.card').find(c => c.getAttribute('href') === last().page), title = card && $('h3', card).textContent
  $$('.card').forEach(c => c.classList.toggle('reading', c === card))
  goOn.hidden = !title
  reset.hidden = !last() && !done().size // nothing to clear
  if (title) goOn.href = last().page + '#continue', goOn.textContent = `Continue: ${title}`
}
if (goOn) paintContinue() // now, not once the page has loaded: the button would push the lessons down
if (goOn) addEventListener('pageshow', paintContinue) // also runs when the Back button brings this page back
let listenFrom = 0
if ($('.pager')) {
  const page = document.body.dataset.lesson + '.html', blocks = [...$('article').children], audio = $('audio')
  if (location.hash === '#continue' && last()?.page === page) {
    if (last().block) blocks[last().block]?.scrollIntoView()
    listenFrom = last().time
  }
  const save = () => {
    const time = audio?.ended ? 0 : audio?.currentTime || listenFrom
    if (!time && scrollY && $('.pager').getBoundingClientRect().top < innerHeight) {
      const next = $('.pager .next').getAttribute('href')
      return next === 'index.html' ? localStorage.removeItem('last') : localStorage.setItem('last', JSON.stringify({ page: next, block: 0, time: 0 }))
    }
    const block = scrollY ? blocks.findIndex(b => b.getBoundingClientRect().bottom > 60) : 0
    localStorage.setItem('last', JSON.stringify({ page, block: block < 0 ? blocks.length - 1 : block, time }))
  }
  addEventListener('pagehide', save)
  document.addEventListener('visibilitychange', () => document.hidden && save()) // phones often skip pagehide
}

// Search. The home page hides the cards that do not match. A lesson lights up its matches, and Enter goes to the next one.
const fold = s => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[‘’]/g, "'").toLowerCase()
const find = $('.find')
if (find) {
  const button = $('button', find), input = $('input', find)
  const search = $('article') ? searchLesson($('article'), input) : searchCourse($$('.card'))
  const open = on => {
    find.classList.toggle('open', on)
    button.setAttribute('aria-expanded', on)
    button.setAttribute('aria-label', on ? 'Close search' : 'Search')
    input.value = ''
    search('')
    ;(on ? input : button).focus()
  }
  button.onclick = () => open(!find.classList.contains('open'))
  input.oninput = () => search(input.value)
  find.onkeydown = e => { if (e.key === 'Escape' && find.classList.contains('open')) open(false) }
}

function searchCourse(cards) {
  const read = c => fold(`${$('h3', c).textContent} ${$('p', c).textContent} ${window.SEARCH?.[c.dataset.slug] ?? ''}`)
  let texts = cards.map(read), index, query
  return function search(typed) {
    query = typed
    const terms = fold(query.trim()).split(/\s+/)
    cards.forEach((c, i) => {
      c.style.animation = 'none' // or every card fades in again as it comes back
      c.hidden = !terms.every(t => texts[i].includes(t))
    })
    $$('.level').forEach(l => { l.hidden = !$('.card:not([hidden])', l) })
    const n = cards.filter(c => !c.hidden).length
    $('.found').textContent = query.trim() && `${n || 'No'} ${n === 1 ? 'page' : 'pages'} found`
    if (query) scrollTo(0, 0)
    if (index) return
    // The lesson text loads on the first search only. Until it arrives, titles and descriptions are searched.
    index = document.createElement('script')
    index.src = 'assets/search.js'
    index.onload = () => { texts = cards.map(read); search(query) }
    document.head.append(index)
  }
}

function searchLesson(article, input) {
  let text, places, matches = [], now = 0
  // The lesson as one folded string, and where in the page each of its characters came from.
  const read = () => {
    text = ''
    places = []
    const walk = document.createTreeWalker(article, NodeFilter.SHOW_TEXT)
    while (walk.nextNode()) [...walk.currentNode.data.matchAll(/./gsu)].forEach(({ 0: char, index }) => {
      for (const c of /\s/.test(char) ? (text.endsWith(' ') ? '' : ' ') : fold(char)) {
        text += c
        for (let i = 0; i < c.length; i++) places.push([walk.currentNode, index, index + char.length])
      }
    })
  }
  const show = () => {
    $('.found').textContent = input.value.trim() && (matches.length ? `${now + 1} of ${matches.length}` : 'None')
    if (CSS.highlights) {
      const all = new Highlight(), here = new Highlight()
      matches.forEach((m, i) => (i === now ? here : all).add(m))
      CSS.highlights.set('match', all)
      CSS.highlights.set('match-now', here)
    }
    if (!matches.length) return
    const { top, bottom } = matches[now].getBoundingClientRect()
    if (top < 80 || bottom > innerHeight * .8) scrollBy(0, top - innerHeight * .3)
  }
  input.onkeydown = e => {
    if (e.key !== 'Enter' || !matches.length) return
    now = (now + (e.shiftKey ? -1 : 1) + matches.length) % matches.length
    show()
  }
  return typed => {
    if (!text) read()
    const query = fold(typed.trim()).replace(/\s+/g, ' ')
    matches = []
    for (let i = query ? text.indexOf(query) : -1; i >= 0; i = text.indexOf(query, i + query.length)) {
      const range = new Range(), [first, start] = places[i], [last, , end] = places[i + query.length - 1]
      range.setStart(first, start)
      range.setEnd(last, end)
      matches.push(range)
    }
    // Start from where the reader is, not from the top.
    now = Math.max(0, matches.findIndex(m => m.getBoundingClientRect().bottom > 0))
    show()
  }
}

// Makes a change that moves the text, and keeps the line being read where it was. Safari does not do this by itself.
function keepPlace(change) {
  const line = innerHeight * .3, block = scrollY && [...$('article').children].findLast(b => b.getBoundingClientRect().top <= line)
  if (!block) return change()
  const { top, height } = block.getBoundingClientRect(), part = Math.min(1, (line - top) / (height || 1))
  change()
  const now = block.getBoundingClientRect()
  scrollBy({ top: now.top + part * now.height - top - part * height, behavior: 'instant' })
  before = scrollY // not the reader's scroll, so the buttons stay
}

// Lesson text size: 0 is normal, 3 the largest. course.css does the work.
if ($('.text-size')) {
  const level = () => +root.dataset.text
  // Not disabled: that would drop the keyboard focus at the last step.
  const paint = () => {
    $('.smaller').setAttribute('aria-disabled', level() === 0)
    $('.larger').setAttribute('aria-disabled', level() === 3)
  }
  for (const [name, step] of [['.smaller', -1], ['.larger', 1]]) $(name).onclick = () => {
    keepPlace(() => { root.dataset.text = Math.min(3, Math.max(0, level() + step)) || '' })
    localStorage.setItem('text', root.dataset.text)
    paint()
  }
  paint()
}

// The laser pointer, and the contents rail, which is on until hidden. course.css does the work.
for (const [name, key, on, hides] of [['.laser', 'laser', 'on'], ['.contents-toggle', 'contents', 'hidden', true]]) {
  const button = $(name)
  if (!button) continue
  const paint = () => button.setAttribute('aria-pressed', (root.dataset[key] === on) !== !!hides)
  button.onclick = () => {
    root.dataset[key] = root.dataset[key] === on ? '' : on
    localStorage.setItem(key, root.dataset[key])
    paint()
  }
  paint()
}

// Zen mode: one button in settings turns it on, the only button left turns it off.
for (const button of $$('.zen, .zen-off')) button.onclick = () => {
  const on = button.matches('.zen')
  keepPlace(() => { root.dataset.zen = on ? 'on' : '' })
  localStorage.setItem('zen', root.dataset.zen)
  root.classList.remove('down')
  $('.menu').togglePopover(false)
  $(on ? '.zen-off' : '.settings').focus() // the button just pressed is gone
}

// Keyboard shortcuts. Single keys misfire for people who speak to their computer, so the list can switch them off.
root.dataset.keys = localStorage.getItem('keys') ?? ''
const keySheet = $('.keys'), keySwitch = $('.keys-switch')
const paintKeys = () => { keySwitch.textContent = root.dataset.keys === 'off' ? 'Turn shortcuts on' : 'Turn shortcuts off' }
keySwitch.onclick = () => {
  root.dataset.keys = root.dataset.keys === 'off' ? '' : 'off'
  localStorage.setItem('keys', root.dataset.keys)
  paintKeys()
}
paintKeys()
const showKeys = () => { $('.menu').togglePopover(false); keySheet.showModal() }
$('.shortcuts').onclick = showKeys
const SHORTCUTS = {
  '/': () => {
    if (root.dataset.zen === 'on' && $('article')) return // the search is hidden
    $('.find.open') ? $('.find input').focus() : $('.find button').click()
  },
  '?': showKeys,
  p: async () => {
    const listen = $('.listen')
    if (listen?.getAttribute('aria-pressed') === 'false') await listen.onclick() // downloads the audio first
    if (document.body.classList.contains('listening')) $('.play').click()
  },
  // Without blur, the next press of Space would click the button that just got the focus.
  z: () => { $(root.dataset.zen === 'on' ? '.zen-off' : '.zen')?.click(); document.activeElement.blur() },
  l: () => { if (matchMedia('(any-hover: hover)').matches) $('.laser')?.click() },
  t: () => themeButton.click(),
  '+': () => $('.larger')?.click(),
  '=': () => $('.larger')?.click(), // the same key on many keyboards, without Shift
  '-': () => $('.smaller')?.click(),
  c: () => { if ($('.parts') && root.dataset.zen !== 'on' && !matchMedia('(max-width: 60rem)').matches) $('.contents-toggle')?.click() }, // only where the rail shows
  s: () => { if ($('.toc-toggle')?.checkVisibility()) $('.toc-toggle').click() }, // not on phones or in zen mode
  arrowleft: () => $('.pager a')?.click(),
  arrowright: () => $('.pager .next')?.click()
}
addEventListener('keydown', e => {
  const key = e.key.toLowerCase(), arrow = key.startsWith('arrow'), at = e.target
  if (!Object.hasOwn(SHORTCUTS, key) || root.dataset.keys === 'off' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || $('dialog[open]')) return
  if (at.matches('input:not([type=range]), textarea, select')) return
  // Arrows also move the audio slider, a video, a text selection and wide code.
  if (arrow && (e.shiftKey || at.matches('input, video') || at !== document.body && at.scrollWidth > at.clientWidth && getComputedStyle(at).overflowX !== 'visible')) return
  e.preventDefault()
  SHORTCUTS[key]()
})

// Esc ends zen mode too, even with the shortcuts off. With a popup open, it only closes the popup.
addEventListener('keydown', e => { if (e.key === 'Escape' && root.dataset.zen === 'on' && !$('dialog[open]')) SHORTCUTS.z() })

// Laser pointer. Hold the mouse and drag to draw a line that thins towards its tail and is gone in under a second.
if ($('.laser')) {
  const canvas = document.createElement('canvas'), pen = canvas.getContext('2d'), FADE = 850, TAIL = 42
  canvas.className = 'trail'
  canvas.ariaHidden = true
  document.body.append(canvas)
  // A cursor image cannot read the theme's colours, so it is made here, again whenever light and dark switch.
  const tint = () => {
    const colour = getComputedStyle(canvas).color
    const dot = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><radialGradient id="g"><stop offset=".25" stop-color="${colour}"/><stop offset=".4" stop-color="${colour}" stop-opacity=".45"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient><circle cx="16" cy="16" r="16" fill="url(#g)"/><circle cx="16" cy="16" r="2" fill="#fff"/></svg>`
    root.style.setProperty('--laser', `url("data:image/svg+xml,${encodeURIComponent(dot)}")`)
  }
  tint()
  themeButton.addEventListener('click', tint)
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', tint)

  let points = [], drawing = false, dragged = false, frame = 0
  const ease = t => 1 - (1 - Math.max(0, t)) ** 3
  const draw = () => {
    const now = performance.now()
    points = points.filter(p => now - p.t < FADE)
    pen.clearRect(0, 0, innerWidth, innerHeight)
    points.forEach((p, i) => {
      const a = points[i - 1], b = points[i - 2] ?? a
      if (!a) return
      pen.lineWidth = Math.max(.1, 6.8 * Math.min(ease(1 - (points.length - 1 - i) / TAIL), ease(1 - (now - p.t) / FADE)))
      pen.beginPath()
      pen.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2)
      pen.quadraticCurveTo(a.x, a.y, (a.x + p.x) / 2, (a.y + p.y) / 2) // a curve, so a fast move has no corners
      pen.stroke()
    })
    frame = points.length ? requestAnimationFrame(draw) : 0
  }
  const add = e => {
    const a = points.at(-1) ?? { x: e.clientX, y: e.clientY }
    points.push({ x: a.x + (e.clientX - a.x) * .58, y: a.y + (e.clientY - a.y) * .58, t: performance.now() }) // smooths a shaky hand
    frame ||= requestAnimationFrame(draw)
  }
  addEventListener('pointerdown', e => {
    dragged = false
    if (root.dataset.laser !== 'on' || e.pointerType === 'touch' || e.button || !e.target.closest('main')) return
    canvas.width = innerWidth * devicePixelRatio
    canvas.height = innerHeight * devicePixelRatio
    pen.scale(devicePixelRatio, devicePixelRatio)
    pen.lineCap = 'round'
    pen.strokeStyle = getComputedStyle(canvas).color
    points = []
    drawing = true
    add(e)
  })
  addEventListener('pointermove', e => { if (drawing) { dragged = true; add(e) } })
  for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { drawing = false })
  addEventListener('dragstart', e => { if (drawing) e.preventDefault() })
  // Pointing at a link or a sentence must not open or play it.
  addEventListener('click', e => { if (dragged && root.dataset.laser === 'on' && e.target.closest('main')) e.preventDefault(), e.stopPropagation() }, true)
}

// Not scrollIntoView: that scrolls the whole page too.
const toc = $('.toc'), here = toc && $('[aria-current]', toc)
const showHere = () => { if (here) toc.scrollTop = here.offsetTop - toc.clientHeight / 2 }
showHere()

// Hide or show the lesson list. Wide screens only: a phone never shows it.
const tocToggle = $('.toc-toggle')
if (tocToggle) {
  const paintToc = () => tocToggle.setAttribute('aria-expanded', root.dataset.sidebar !== 'hidden')
  tocToggle.onclick = () => {
    keepPlace(() => { root.dataset.sidebar = root.dataset.sidebar === 'hidden' ? '' : 'hidden' })
    localStorage.setItem('sidebar', root.dataset.sidebar)
    paintToc()
    showHere() // a hidden list forgets where it was scrolled to
  }
  paintToc()
}

if ($('audio')) player($('audio'))
lightbox($$('article a[href^="media/"]').filter(a => $('img', a)))

function player(audio) {
  // No #words means the lesson plays your own recording: no word highlighting, and its length is known only once it loads.
  const sync = $('#words') && JSON.parse($('#words').textContent), starts = sync?.starts
  let seconds = sync?.seconds || 0
  const body = document.body, toggle = $('.listen'), status = $('.loading'), line = $('.timeline'), play = $('.play'), speed = $('.speed'), clock = $('.clock')
  const time = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
  const article = $('article'), sentences = new Map()
  let words, current = -1, following = true

  // Must list words exactly as build.mjs does: same blocks, same order, split on whitespace.
  const LEAF = 'p,h2,h3,h4,h5,li,figcaption,pre'
  let count = 0
  const findWords = () => $$(LEAF, article).filter(b => !$(LEAF, b)).flatMap(block => {
    const list = [], nodes = [], walk = document.createTreeWalker(block, NodeFilter.SHOW_TEXT)
    let text = ''
    while (walk.nextNode()) { nodes.push([text.length, walk.currentNode]); text += walk.currentNode.data }
    const at = i => nodes.findLast(([start]) => start <= i)
    sentences.set(block, list)
    let ended = true
    return [...text.matchAll(/\S+/g)].map(m => {
      const range = new Range(), last = m.index + m[0].length - 1
      const [a, first] = at(m.index), [b, end] = at(last)
      range.setStart(first, m.index - a)
      range.setEnd(end, last - b + 1)
      if (ended) list.push({ range: range.cloneRange(), word: count })
      else list.at(-1).range.setEnd(end, last - b + 1)
      ended = /[.!?…][)\]"'”’]*$/.test(m[0])
      count++
      return range
    })
  })

  const paint = () => {
    const now = audio.currentTime
    line.value = now
    line.style.setProperty('--done', `${now / (seconds || 1) * 100}%`)
    line.setAttribute('aria-valuetext', `${time(now)} of ${time(seconds)}`)
    clock.textContent = `${time(now)} / ${time(seconds)}`
    if (!starts) return
    const i = starts.findLastIndex(s => s <= now * 100)
    if (!body.classList.contains('listening') || i === current) return
    current = i
    if (i < 0) return CSS.highlights?.delete('word')
    if (CSS.highlights) {
      const mark = new Highlight(words[i])
      mark.priority = 1 // above the hovered sentence
      CSS.highlights.set('word', mark)
    }
    // Follow the voice, but let go as soon as the reader scrolls somewhere else.
    const { top, bottom } = words[i].getBoundingClientRect()
    if (top >= 0 && bottom <= innerHeight * .75) following = true
    else if (following) goTo(words[i])
  }
  const goTo = word => {
    const { top } = word.getBoundingClientRect()
    hold = Date.now() + 1000
    scrollBy({ top: top - innerHeight * .3, behavior: Math.abs(top) > innerHeight * 2 ? 'instant' : 'auto' })
  }
  const tick = () => { paint(); if (!audio.paused) requestAnimationFrame(tick) }
  const seek = s => { following = true; audio.currentTime = s; paint() }

  for (const type of ['wheel', 'touchmove', 'pointerdown', 'keydown']) addEventListener(type, () => { following = false }, { passive: true })
  // While audio is on, point at a sentence to light it up and click to hear it. Text cannot be selected then (see lesson.css).
  const sentenceAt = e => starts && body.classList.contains('listening') && !e.target.closest('a, video') &&
    sentences.get(e.target.closest(LEAF))?.find(({ range }) => [...range.getClientRects()].some(r =>
      e.clientX >= r.left - 3 && e.clientX <= r.right + 3 && e.clientY >= r.top - 5 && e.clientY <= r.bottom + 5))
  const hover = sentence => {
    article.style.cursor = sentence ? 'pointer' : ''
    if (sentence) CSS.highlights?.set('sentence', new Highlight(sentence.range))
    else CSS.highlights?.delete('sentence')
  }
  article.addEventListener('mousemove', e => hover(sentenceAt(e)))
  article.addEventListener('mouseleave', () => hover())
  article.addEventListener('click', e => {
    const sentence = sentenceAt(e)
    if (!sentence) return
    hover()
    seek(starts[sentence.word] / 100 + .01)
    audio.play()
  })

  // The file is fetched whole, once, the first time audio is turned on for this lesson.
  let file
  const download = async () => {
    const url = audio.dataset.file
    let src = url
    // Pages opened from a folder cannot fetch, but the file is already on this computer.
    if (location.protocol !== 'file:') {
      const r = await fetch(url)
      if (!r.ok) throw new Error(`audio: ${r.status}`)
      const total = +r.headers.get('content-length'), reader = r.body.getReader(), parts = []
      for (let got = 0, part; !(part = await reader.read()).done;) {
        parts.push(part.value)
        got += part.value.length
        if (total) status.dataset.percent = `${Math.min(100, Math.round(got / total * 100))}%`
      }
      src = URL.createObjectURL(new Blob(parts, { type: 'audio/mp4' }))
    }
    await new Promise((ok, fail) => { audio.onloadedmetadata = ok; audio.onerror = fail; audio.src = src })
    seconds ||= audio.duration
    line.max = seconds
  }
  toggle.onclick = async () => {
    const on = toggle.getAttribute('aria-pressed') !== 'true'
    toggle.setAttribute('aria-pressed', on)
    body.classList.toggle('audio-on', on)
    if (!on) {
      audio.pause()
      body.classList.remove('listening')
      hover()
      CSS.highlights?.delete('word')
      current = -1
      return
    }
    if (!file) {
      status.textContent = 'Downloading audio'
      file = download()
    }
    try { await file } catch {
      file = null
      delete status.dataset.percent
      status.textContent = 'The audio did not download. Turn it off and on to try again.'
      return
    }
    if (toggle.getAttribute('aria-pressed') !== 'true') return // turned off again while downloading
    if (starts) words ??= findWords()
    getSelection().removeAllRanges()
    body.classList.add('listening')
    body.classList.toggle('synced', !!starts)
    if (listenFrom) seek(listenFrom), listenFrom = 0
    paint()
  }
  if (starts) {
    $('.sync').onclick = () => { following = true; goTo(words[Math.max(current, 0)]) }
    const lit = $('.lit'), paintLit = () => lit.setAttribute('aria-pressed', root.dataset.highlight !== 'off')
    lit.onclick = () => {
      root.dataset.highlight = root.dataset.highlight === 'off' ? '' : 'off'
      localStorage.setItem('highlight', root.dataset.highlight)
      paintLit()
    }
    paintLit()
  }

  play.onclick = () => audio.paused ? audio.play() : audio.pause()
  audio.onplay = () => { following = true; play.setAttribute('aria-label', 'Pause'); play.classList.add('on'); tick() }
  audio.onpause = () => { play.setAttribute('aria-label', 'Play'); play.classList.remove('on') }
  audio.onseeked = paint
  line.oninput = () => seek(+line.value)

  const speeds = [1, 1.25, 1.5, 1.75, 2, .75]
  const setSpeed = r => { audio.defaultPlaybackRate = audio.playbackRate = r; speed.textContent = `${r}×`; localStorage.setItem('speed', r) }
  speed.onclick = () => setSpeed(speeds[(speeds.indexOf(audio.playbackRate) + 1) % speeds.length])
  setSpeed(+localStorage.getItem('speed') || 1)
  paint()
}

function lightbox(links) {
  if (!links.length) return
  const button = (name, label, icon) => `<button class="${name}" aria-label="${label}"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${ICONS[icon]}"/></svg></button>`
  const box = document.createElement('dialog')
  box.className = 'lightbox'
  box.setAttribute('aria-label', 'Image viewer')
  box.innerHTML = `<div class="stage"><img alt="" draggable="false"></div><p aria-live="polite"></p>
<div class="tools">${button('out', 'Zoom out', 'minus')}${button('in', 'Zoom in', 'plus')}${button('close', 'Close', 'x')}</div>
${button('prev', 'Previous image', 'left')}${button('forward', 'Next image', 'right')}`
  document.body.append(box)
  const img = $('img', box), stage = $('.stage', box), MAX = 8
  let n = 0, scale = 1, x = 0, y = 0

  // Keeps the image over the spot it opened in, so it cannot be dragged out of sight.
  const place = (smooth = false) => {
    const mx = img.offsetWidth * (scale - 1) / 2, my = img.offsetHeight * (scale - 1) / 2
    x = Math.min(mx, Math.max(-mx, x))
    y = Math.min(my, Math.max(-my, y))
    img.style.transition = smooth ? 'transform .15s' : ''
    img.style.transform = `translate(${x}px, ${y}px) scale(${scale})`
    stage.classList.toggle('zoomed', scale > 1)
  }
  // The spot under (px, py) stays where it is while everything else grows around it.
  const zoom = (to, px = stage.clientWidth / 2, py = stage.clientHeight / 2, smooth = true) => {
    to = Math.min(MAX, Math.max(1, to))
    const cx = px - stage.clientWidth / 2, cy = py - stage.clientHeight / 2
    x = cx - (cx - x) * to / scale
    y = cy - (cy - y) * to / scale
    scale = to
    place(smooth)
  }
  const show = i => {
    n = (i + links.length) % links.length
    scale = 1
    place()
    img.src = links[n].href
    img.alt = $('img', links[n]).alt
    const caption = links[n].closest('figure')?.querySelector('figcaption')?.textContent ?? ''
    $('p', box).textContent = `${n + 1} of ${links.length}${caption && ` · ${caption}`}`
    for (const d of [1, -1]) new Image().src = links[(n + d + links.length) % links.length].href
  }

  links.forEach((a, i) => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    show(i)
    box.showModal()
  }))
  const actions = { out: () => zoom(scale / 1.5), in: () => zoom(scale * 1.5), close: () => box.close(), prev: () => show(n - 1), forward: () => show(n + 1) }
  for (const name in actions) $('.' + name, box).onclick = actions[name]
  const keys = { ArrowLeft: 'prev', ArrowRight: 'forward', '+': 'in', '=': 'in', '-': 'out' }
  box.onkeydown = e => { if (keys[e.key] && !e.metaKey && !e.ctrlKey) actions[keys[e.key]]() }

  // Scroll to zoom. A trackpad pinch arrives here too, as small steps with ctrlKey set.
  box.addEventListener('wheel', e => {
    e.preventDefault()
    const step = e.deltaY * (e.deltaMode ? 16 : 1) * (e.ctrlKey ? .01 : .002)
    zoom(scale * Math.exp(-Math.max(-.5, Math.min(.5, step))), e.clientX, e.clientY, false)
  }, { passive: false })

  // One finger or the mouse: drag to move, swipe to change image, tap to zoom. Two fingers: pinch.
  const fingers = new Map()
  let start
  stage.onpointerdown = e => {
    if (e.button) return
    stage.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, e)
    start = fingers.size === 1 ? { x: e.clientX, y: e.clientY, onImage: e.target === img, moved: false, swipe: scale === 1 } : null
  }
  stage.onpointermove = e => {
    const old = fingers.get(e.pointerId)
    if (!old) return
    fingers.set(e.pointerId, e)
    if (fingers.size === 2) {
      const other = [...fingers.values()].find(f => f.pointerId !== e.pointerId)
      const gap = f => Math.hypot(f.clientX - other.clientX, f.clientY - other.clientY)
      zoom(scale * gap(e) / (gap(old) || 1), (e.clientX + other.clientX) / 2, (e.clientY + other.clientY) / 2, false)
    } else if (start) {
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 5) start.moved = true
      if (scale > 1 && start.moved) { x += e.clientX - old.clientX; y += e.clientY - old.clientY; place() }
    }
  }
  stage.onpointerup = stage.onpointercancel = e => {
    if (!fingers.delete(e.pointerId) || !start || e.type === 'pointercancel') return
    const across = e.clientX - start.x
    if (start.swipe && Math.abs(across) > 50) show(n - Math.sign(across))
    else if (!start.moved && !start.onImage) box.close()
    else if (!start.moved) zoom(scale > 1 ? 1 : 2.5, e.clientX, e.clientY)
  }
}
