// Opens the built course in Chrome and checks every reader feature still works, on every page, in light and dark,
// on a wide screen and a phone. Saves screenshots to check/ so a person (or Claude) can look at the design.
// Run after npm run build: npm run check. Needs Google Chrome or Chromium, or set CHROME=/path/to/chrome.
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { extname } from 'node:path'
import assert from 'node:assert/strict'

const OUT = 'course/', SHOTS = 'check/'
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.mp4': 'video/mp4', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.json': 'application/json', '.woff2': 'font/woff2' }

// The password page, as Vercel would show it. Styled by the course's own stylesheet.
process.env.COURSE_PASSWORD = 'check'
const { default: middleware } = await import('./middleware.js')
const lock = await (await middleware(new Request('https://x.test/'))).text()

// Served over http, not opened from the folder, so audio downloads the way it does online.
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname).slice(1) || 'index.html'
  if (path === 'lock.html') return res.end(lock)
  try {
    const body = readFileSync(OUT + path)
    res.writeHead(200, { 'Content-Type': TYPES[extname(path)] ?? 'application/octet-stream', 'Content-Length': body.length }).end(body)
  } catch { res.writeHead(404).end() }
}).listen(0)
const BASE = `http://localhost:${server.address().port}/`

rmSync(SHOTS, { recursive: true, force: true })
mkdirSync(SHOTS)
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' })
  .catch(() => chromium.launch({ executablePath: '/usr/bin/chromium' }))
const errors = [], passed = []
const ok = m => { passed.push(m); console.log('ok  ' + m) }
async function open(path, { width = 1400, height = 900, scheme = 'light' } = {}) {
  const page = await browser.newPage({ viewport: { width, height }, colorScheme: scheme })
  page.on('pageerror', e => errors.push(`${path}: ${e.message}`))
  page.on('console', m => m.type() === 'error' && errors.push(`${path}: ${m.text()}`))
  page.on('response', r => r.status() >= 400 && errors.push(`${path}: ${r.status()} ${r.url()}`))
  await page.goto(BASE + path)
  return page
}

try {
  const pages = readdirSync(OUT).filter(f => f.endsWith('.html'))
  const course = JSON.parse(readFileSync('course.json', 'utf8'))
  const lessons = course.levels.flatMap(l => l.lessons)

  // Every page: no errors, nothing wider than a phone, screenshots in both themes.
  for (const f of pages) for (const scheme of ['light', 'dark']) for (const [size, width, height] of [['wide', 1400, 900], ['phone', 390, 844]]) {
    const p = await open(f, { width, height, scheme })
    if (f === 'index.html') await p.waitForTimeout(700) // let the cards finish fading in
    assert(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${f} (${size}, ${scheme}): something is wider than the screen`)
    if (size === 'wide' || f === 'index.html' || f === pages.find(x => x !== 'index.html')) await p.screenshot({ path: `${SHOTS}${f.replace('.html', '')}-${size}-${scheme}.png`, fullPage: size === 'wide' && f === 'index.html' })
    await p.close()
  }
  ok(`${pages.length} pages fit a phone and a wide screen, in light and dark`)

  let p = await open('index.html')
  const setting = async name => {
    if (!(await p.locator('.menu').isVisible())) await p.click('.settings')
    await p.click(name)
  }
  assert.equal(await p.locator('.card').count(), lessons.length + (pages.includes('summary.html') ? 1 : 0))
  ok('home page lists every lesson')

  await p.evaluate(slug => localStorage.setItem('done', JSON.stringify([slug])), lessons[0].slug)
  await p.reload()
  await setting('.reset')
  for (const colorScheme of ['light', 'dark']) {
    await p.emulateMedia({ colorScheme })
    await p.waitForTimeout(700) // cards fade in, colours settle
    await p.screenshot({ path: `${SHOTS}reset-${colorScheme}.png` })
  }
  await p.click('.ask button:not(.clear)')
  assert(!(await p.locator('.ask:not(.keys)').isVisible()), 'Cancel did not close the reset question')
  assert.equal(await p.locator('.card.done').count(), 1, 'cancelling the reset cleared the ticks')
  await setting('.reset')
  await p.click('.ask .clear')
  assert.equal(await p.locator('.card.done').count(), 0, 'the reset left a tick')
  await p.click('.settings')
  assert(!(await p.locator('.reset').isVisible()), 'Reset progress shows with nothing to clear')
  await p.keyboard.press('Escape')
  await p.reload()
  assert.equal(await p.locator('.card.done').count(), 0, 'the ticks came back after a reload')
  ok('reset button asks first, then clears the ticks for good')

  // Search: a word that only the lesson text holds must find its lesson.
  const bodies = Object.fromEntries(lessons.map(l => [l.slug, readFileSync(`lessons/${l.slug}.html`, 'utf8').replace(/<[^>]*>/g, ' ').toLowerCase()]))
  const target = lessons.at(-1), others = lessons.slice(0, -1).map(l => `${bodies[l.slug]} ${l.title} ${l.description}`.toLowerCase()).join(' ')
  const rare = bodies[target.slug].match(/\b[a-z]{5,}\b/g).find(w => !others.includes(w) && !`${target.title} ${target.description}`.toLowerCase().includes(w))
  const circle = await p.locator('.find').boundingBox()
  await p.mouse.click(circle.x + circle.width / 2, circle.y + 5) // the edge of the circle, not its icon
  assert(await p.locator('.find input').isVisible(), 'the edge of the search button does nothing')
  if (rare) {
    await p.keyboard.type(rare.toUpperCase())
    await p.waitForFunction(slug => document.querySelector(`.card[data-slug="${slug}"]`).checkVisibility(), target.slug)
    assert(await p.locator('.card:visible').count() <= 2, `searching "${rare}" found too much`)
    await p.screenshot({ path: SHOTS + 'search.png' })
  }
  await p.fill('.find input', 'zzzqqq')
  assert.equal(await p.locator('.card:visible').count(), 0)
  assert.equal(await p.textContent('.found'), 'No pages found')
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('.card:visible').count(), await p.locator('.card').count(), 'closing the search did not bring every lesson back')
  ok('search opens, finds words inside lessons, and closes')

  // Continue: back to the same block of the same lesson. A finished lesson continues at the next one.
  assert(!(await p.locator('.continue').isVisible()), 'Continue shows before any lesson was opened')
  await p.goto(BASE + lessons[0].slug + '.html')
  const place = () => p.evaluate(() => [...document.querySelector('article').children].findIndex(b => b.getBoundingClientRect().bottom > 60))
  await p.evaluate(() => document.querySelector('article').children[3].scrollIntoView())
  const before = await place()
  await p.goto(BASE)
  assert.equal(await p.locator('.card.reading:not(.done)').getAttribute('data-slug'), lessons[0].slug, 'the lesson to continue is not marked')
  await p.waitForTimeout(700) // let the cards finish fading in
  await p.screenshot({ path: SHOTS + 'continue.png' })
  await p.click('.continue')
  await p.waitForURL(`**/${lessons[0].slug}.html#continue`)
  assert.equal(await place(), before, 'Continue opened the lesson at another place')
  if (lessons[1]) {
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight))
    await p.goto(BASE)
    assert.equal(await p.getAttribute('.continue', 'href'), lessons[1].slug + '.html#continue')
  }
  ok('Continue returns to the same place, and moves on after the end of a lesson')

  // A lesson with AI audio: words light up, a click on a sentence jumps there.
  const synced = []
  for (const f of pages) if (readFileSync(OUT + f, 'utf8').includes('id="words"')) synced.push(f)
  if (synced.length) {
    p = await open(synced[0])
    assert(!(await p.locator('.lit').isVisible()), 'the highlight button shows before audio is on')
    await setting('.listen')
    await p.waitForSelector('body.listening.synced', { timeout: 15000 })
    await p.click('.play')
    await p.waitForTimeout(2000)
    const s = await p.evaluate(() => ({ time: document.querySelector('audio').currentTime, word: CSS.highlights.has('word') }))
    assert(s.time > .5 && s.word, `${synced[0]}: audio did not play or no word lit up`)
    await p.screenshot({ path: SHOTS + 'audio-synced.png' })
    const last = await p.locator('article :is(p, li)').last().boundingBox()
    await p.mouse.wheel(0, last.y - 400)
    await p.waitForTimeout(300)
    const target = await p.locator('article :is(p, li)').last().boundingBox()
    await p.mouse.click(target.x + 10, target.y + target.height / 2)
    await p.waitForTimeout(300)
    assert(await p.evaluate(t => document.querySelector('audio').currentTime > t + 1, s.time), `${synced[0]}: clicking a sentence did not move the audio`)
    ok(`AI audio plays, lights up words and follows clicks (${synced.length} pages have it)`)

    const colours = () => p.locator('article').evaluate(e => ['word', 'sentence'].map(h => getComputedStyle(e, `::highlight(${h})`).backgroundColor))
    const lit = await colours()
    await p.click('.lit')
    await p.reload()
    await setting('.listen')
    await p.waitForSelector('body.listening.synced', { timeout: 15000 })
    assert((await colours()).every((c, i) => c !== lit[i]), 'words or hovered sentences still light up with highlighting off')
    assert.equal(await p.getAttribute('.lit', 'aria-pressed'), 'false')
    await p.click('.play')
    await p.waitForTimeout(1500)
    assert(await p.evaluate(() => document.querySelector('audio').currentTime > .5), 'audio did not play with highlighting off')
    await p.screenshot({ path: SHOTS + 'audio-highlight-off.png' })
    await p.setViewportSize({ width: 320, height: 640 })
    const bar = await p.evaluate(() => {
      document.querySelector('audio').pause()
      document.querySelector('.clock').textContent = '12:34 / 15:00'
      document.querySelector('.speed').textContent = '1.25×'
      const { left, right } = document.querySelector('.player').getBoundingClientRect()
      return { left, right, width: innerWidth }
    })
    assert(bar.left >= 0 && bar.right <= bar.width, 'the player is wider than a small phone')
    await p.click('.lit')
    assert.deepEqual(await colours(), lit, 'highlighting did not come back')
    ok('highlight button shows only with audio on, is remembered, and comes back')
  } else console.log('--  no page has AI audio yet (npm run audio)')

  // A lesson with a recording: plays, no highlighting.
  const recorded = pages.find(f => /\.recording\.(m4a|mp3)"/.test(readFileSync(OUT + f, 'utf8')))
  if (recorded) {
    p = await open(recorded)
    await setting('.listen')
    await p.waitForSelector('body.listening', { timeout: 15000 })
    await p.click('.play')
    await p.waitForTimeout(1500)
    const r = await p.evaluate(() => ({ time: document.querySelector('audio').currentTime, max: +document.querySelector('.timeline').max, synced: document.body.classList.contains('synced') }))
    assert(r.time > .5 && r.max > 0 && !r.synced, `${recorded}: the recording did not play`)
    await p.screenshot({ path: SHOTS + 'audio-recording.png' })
    ok('recording plays without highlighting')
  }

  // Image viewer, on the first page with pictures.
  const pictured = pages.find(f => /<article[\s\S]*<a href="media\/[^"]+"><img/.test(readFileSync(OUT + f, 'utf8')))
  if (pictured) {
    p = await open(pictured)
    await p.locator('article a:has(> img)').first().click()
    assert(await p.evaluate(() => document.querySelector('.lightbox').open), `${pictured}: the image viewer did not open`)
    await p.waitForTimeout(300)
    await p.screenshot({ path: SHOTS + 'image-viewer.png' })
    await p.keyboard.press('Escape')
    assert(!(await p.evaluate(() => document.querySelector('.lightbox').open)))
    ok('image viewer opens and closes')
  }

  // Contents, sidebar, text size, theme and ticks, on the first lesson.
  p = await open(lessons[0].slug + '.html')
  if (await p.locator('.rail').count()) {
    await p.click('.rail')
    assert(await p.evaluate(() => document.querySelector('#contents').matches(':popover-open')))
    await p.screenshot({ path: SHOTS + 'contents.png' })
    await p.keyboard.press('Escape')
    ok('contents panel opens')
  }
  // Search inside the lesson, for its most repeated long word.
  const counts = {}
  for (const w of bodies[lessons[0].slug].match(/\b[a-z]{5,}\b/g)) counts[w] = (counts[w] ?? 0) + 1
  const [common] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
  await p.click('.find button')
  await p.keyboard.type(common.toUpperCase())
  const [, total] = (await p.textContent('.found')).match(/^1 of (\d+)$/) ?? []
  assert(+total >= counts[common], `searching "${common}" found ${total} of ${counts[common]}`)
  await p.keyboard.press('Enter')
  if (total > 1) assert.equal(await p.textContent('.found'), `2 of ${total}`)
  assert.equal(await p.evaluate(() => [...CSS.highlights.get('match-now')].join().toLowerCase()), common)
  await p.screenshot({ path: SHOTS + 'search-lesson.png' })
  await p.keyboard.press('Escape')
  assert.equal(await p.evaluate(() => CSS.highlights.get('match').size + CSS.highlights.get('match-now').size), 0, 'closing the search left matches lit')
  ok('search inside a lesson finds, counts and steps through matches')

  assert(!(await p.locator('.menu').isVisible()), 'the settings menu is open on load')
  await p.click('.settings')
  for (const name of ['Larger text', 'Smaller text', 'Laser pointer', ...await p.locator('.parts').count() ? ['Contents'] : [], 'Zen mode', 'Dark mode']) assert(await p.locator('.menu').getByRole('button', { name, exact: true }).isVisible(), `settings has no "${name}"`)
  assert.equal(await p.locator('.menu').getByRole('button', { name: 'Listen along', exact: true }).count(), await p.locator('audio').count(), 'Listen along must show only on pages with audio')
  await p.screenshot({ path: SHOTS + 'settings.png' })
  await p.keyboard.press('Escape')
  assert(!(await p.locator('.menu').isVisible()), 'Esc did not close the settings menu')
  ok('settings menu opens and closes')

  await p.click('.toc-toggle')
  await p.reload()
  assert(!(await p.locator('.toc').isVisible()), 'the sidebar did not stay hidden')
  assert.equal(await p.getAttribute('.toc-toggle', 'aria-expanded'), 'false')
  for (const colorScheme of ['light', 'dark']) {
    await p.emulateMedia({ colorScheme })
    await p.screenshot({ path: `${SHOTS}sidebar-hidden-${colorScheme}.png` })
  }
  await p.emulateMedia({ colorScheme: 'light' })
  await p.click('.toc-toggle')
  assert(await p.locator('.toc [aria-current]').isVisible(), 'the sidebar did not come back')
  assert.equal(await p.getAttribute('.toc-toggle', 'aria-expanded'), 'true')
  ok('sidebar hides, stays hidden after a reload, and comes back')
  const cursor = () => p.locator('article p').first().evaluate(e => getComputedStyle(e).cursor)
  await setting('.laser')
  await p.reload()
  assert((await cursor()).includes('svg'), 'the laser pointer was not remembered')
  const inked = () => p.locator('.trail').evaluate(c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(v => v))
  await p.mouse.move(600, 320)
  await p.mouse.down()
  for (let i = 1; i <= 30; i++) await p.mouse.move(600 + i * 14, 320 + Math.sin(i / 4) * 60)
  assert(await inked(), 'dragging the laser drew nothing')
  await p.screenshot({ path: SHOTS + 'laser.png' })
  await p.mouse.up()
  await p.waitForTimeout(1100)
  assert(!(await inked()), 'the laser line did not fade')
  await setting('.laser')
  assert.equal(await cursor(), 'auto', 'the laser pointer did not turn off')
  ok('laser pointer turns on, is remembered, draws a line that fades, and turns off')

  // The top buttons and the player: they stay beside an open sidebar, and hide on the way down without one.
  const hasAudio = await p.locator('.listen').count()
  if (hasAudio) {
    await setting('.listen')
    await p.waitForSelector('body.listening', { timeout: 15000 })
  }
  const shown = () => p.evaluate(() => ['.settings', '.find', '.player'].filter(s => document.querySelector(s)?.checkVisibility({ opacityProperty: true })).length)
  const all = hasAudio ? 3 : 2
  const scroll = async by => { await p.mouse.wheel(0, by); await p.waitForTimeout(500) }
  await p.click('h1') // closes the settings menu. After Esc the button keeps the keyboard focus, so it would stay.
  await p.waitForTimeout(600)
  await scroll(600)
  assert.equal(await shown(), all, 'the buttons hid beside an open sidebar')
  await p.click('.toc-toggle')
  await scroll(200)
  assert.equal(await shown(), 0, 'the buttons or the player did not hide on the way down')
  await scroll(-100)
  assert.equal(await shown(), all, 'the buttons or the player did not come back on the way up')
  if (hasAudio) {
    await p.evaluate(() => { scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('audio').currentTime = document.querySelector('audio').duration * .7 })
    await p.waitForTimeout(600)
    await p.click('.sync')
    await p.waitForTimeout(800)
    assert(await p.evaluate(() => scrollY > 200), 'the page did not go to the spoken word')
    assert.equal(await shown(), all, 'the player hid when the voice scrolled the page')
    await setting('.listen')
  }
  await scroll(-5000)
  await p.click('.toc-toggle')
  ok('top buttons and player hide on the way down, but not beside the sidebar or while following the voice')

  if (await p.locator('.parts').count()) {
    await setting('.contents-toggle')
    await p.reload()
    assert(!(await p.locator('.rail').isVisible()), 'the contents rail did not stay hidden')
    await setting('.contents-toggle')
    assert(await p.locator('.rail').isVisible(), 'the contents rail did not come back')
    ok('contents rail hides, stays hidden after a reload, and comes back')
  }

  await setting('.zen')
  await p.reload()
  for (const s of ['.toc', '.toc-toggle', '.find', '.settings', '.menu', '.parts', '.progress', '.player']) assert.equal(await p.locator(`${s}:visible`).count(), 0, `zen mode shows ${s}`)
  for (const [size, width, height] of [['phone', 390, 844], ['wide', 1400, 900]]) {
    await p.setViewportSize({ width, height })
    await p.screenshot({ path: `${SHOTS}zen-${size}.png` })
  }
  await p.click('.zen-off')
  assert(await p.locator('.settings').isVisible() && await p.locator('.toc').isVisible() && !(await p.locator('.zen-off').isVisible()), 'zen mode did not end')
  ok('zen mode leaves only its own button, is remembered, and ends')

  // Keyboard shortcuts, on the first lesson that has audio, or else the first lesson.
  p = await open(synced[0] ?? lessons[0].slug + '.html')
  const zen = () => p.evaluate(() => document.documentElement.dataset.zen === 'on')
  const playing = () => p.evaluate(() => !document.querySelector('audio').paused)
  await p.keyboard.press('z')
  assert(await zen(), 'Z did not start zen mode')
  await p.keyboard.press('Space')
  assert(await zen(), 'Space after Z ended zen mode')
  if (synced.length) {
    await p.keyboard.press('p')
    await p.waitForFunction(() => !document.querySelector('audio').paused, null, { timeout: 15000 })
    await p.keyboard.press('p')
    assert(!(await playing()), 'P did not pause')
  }
  await p.keyboard.press('z')
  assert(!(await zen()), 'Z did not end zen mode')
  await p.keyboard.press('z')
  await p.keyboard.press('?')
  await p.keyboard.press('Escape')
  assert(await zen(), 'Esc ended zen mode instead of only closing the list')
  await p.keyboard.press('Escape')
  assert(!(await zen()), 'Esc did not end zen mode')
  await p.keyboard.press('l')
  assert.equal(await p.evaluate(() => document.documentElement.dataset.laser), 'on')
  await p.keyboard.press('l')
  for (const [key, name, value] of [['+-', 'text', '1'], ['ss', 'sidebar', 'hidden'], ...await p.locator('.parts').count() ? [['cc', 'contents', 'hidden']] : []]) for (const [i, want] of [value, ''].entries()) {
    await p.keyboard.press(key[i])
    assert.equal(await p.evaluate(n => document.documentElement.dataset[n], name), want, `${key} did not change ${name}`)
  }
  for (const want of ['dark', 'light']) {
    await p.keyboard.press('t')
    assert.equal(await p.evaluate(() => document.documentElement.dataset.theme), want, 'T did not change the theme')
  }
  await p.keyboard.press('/')
  await p.keyboard.type('zpcst+l?/')
  assert.equal(await p.inputValue('.find input'), 'zpcst+l?/', 'a shortcut ran while typing')
  assert(!(await zen()))
  await p.keyboard.press('Escape')
  await p.keyboard.press('Control+p')
  if (synced.length) assert(!(await playing()), 'Ctrl+P ran a shortcut')
  await p.keyboard.press('?')
  assert(await p.locator('.keys').isVisible(), '? did not show the list')
  await p.waitForTimeout(300)
  await p.screenshot({ path: SHOTS + 'shortcuts.png' })
  await p.click('.keys-switch')
  await p.keyboard.press('Escape')
  await p.reload()
  await p.keyboard.press('z')
  assert(!(await zen()), 'a shortcut ran while switched off')
  await setting('.shortcuts')
  await p.click('.keys-switch')
  await p.keyboard.press('Escape')
  await p.click('.settings')
  await p.hover('.zen')
  assert.equal(await p.locator('.menu kbd').evaluateAll(k => k.filter(e => getComputedStyle(e).visibility === 'visible').map(e => e.textContent).join()), 'Z', 'only the row pointed at must show its key')
  await p.screenshot({ path: SHOTS + 'settings-key.png' })
  await p.keyboard.press('Escape')
  const [back, forward] = await p.locator('.pager a').evaluateAll(a => a.map(x => x.href))
  const here = p.url()
  await p.keyboard.press('ArrowRight')
  await p.waitForURL(forward)
  await p.goto(here)
  await p.keyboard.press('ArrowLeft')
  await p.waitForURL(back)
  ok('keyboard shortcuts work, stay out of text boxes, and can be switched off')
  p = await open(lessons[0].slug + '.html')

  // Nothing may jump when a setting changes.
  p = await open(lessons[0].slug + '.html')
  const box = async s => JSON.stringify(await p.locator(s).boundingBox())
  await p.click('.settings')
  for (const s of ['.listen', '.laser', '.contents-toggle', '.theme']) if (await p.locator(s).isVisible()) for (const turn of ['on', 'off']) {
    const before = await box('.menu')
    await p.click(s)
    assert.equal(await box('.menu'), before, `the settings menu changed size when ${s} was turned ${turn}`)
  }
  await p.keyboard.press('Escape')
  for (const [width, height] of [[390, 844], [1100, 800]]) {
    await p.setViewportSize({ width, height })
    await p.evaluate(() => scrollTo({ top: document.querySelector('article').offsetHeight * .6, behavior: 'instant' }))
    // The exact line being read, as a share of the block it is in.
    const line = () => p.evaluate(() => {
      window.reading ??= [...document.querySelector('article').children].findLast(b => b.getBoundingClientRect().top <= innerHeight * .3)
      const { top, height } = reading.getBoundingClientRect()
      window.part ??= (innerHeight * .3 - top) / height
      return top + part * height
    })
    const start = await line()
    for (const key of ['+', '+', '+', '-', '-', '-', 'z', 'z']) {
      await p.keyboard.press(key)
      await p.waitForTimeout(150)
      assert(Math.abs(await line() - start) < 3, `${key} moved the line being read by ${Math.round(await line() - start)}px at ${width}px wide`)
    }
    await p.waitForTimeout(300)
    assert(await p.locator('.settings').evaluate(e => e.getBoundingClientRect().top > 0), 'leaving zen mode hid the settings button')
    await p.evaluate(() => { delete window.reading; delete window.part })
  }
  const tall = () => p.locator('.finish').evaluate(e => e.offsetHeight)
  const height = await tall()
  await p.click('text=Mark as finished')
  assert.equal(await tall(), height, 'Mark as finished changed height')
  await p.click('.finish >> text=Undo')
  await p.goto(BASE) // with a Continue button now
  assert(await p.locator('.continue').isVisible())
  const shift = await p.evaluate(() => new Promise(done => {
    let sum = 0
    new PerformanceObserver(list => { for (const e of list.getEntries()) sum += e.value }).observe({ type: 'layout-shift', buffered: true })
    setTimeout(() => done(sum), 800)
  }))
  assert(shift < .01, `the home page moves while it opens (${shift})`)
  ok('nothing jumps when a setting changes or the home page opens')
  p = await open(lessons[0].slug + '.html')

  const textSize = () => p.locator('.prose').evaluate(e => parseFloat(getComputedStyle(e).fontSize))
  const normal = await textSize()
  const sizes = [normal]
  for (let i = 0; i < 4; i++) {
    i < 3 ? await setting('.larger') : await p.keyboard.press('+') // the button is at its limit
    sizes.push(await textSize())
  }
  assert(sizes[1] > sizes[0] && sizes[2] > sizes[1] && sizes[3] > sizes[2] && sizes[4] === sizes[3], `the text must grow in three steps, got ${sizes}`)
  await p.screenshot({ path: SHOTS + 'text-size.png' })
  await p.reload()
  assert.equal(await textSize(), sizes[3], 'the text did not stay larger')
  assert.equal(await p.getAttribute('.larger', 'aria-disabled'), 'true')
  for (const colorScheme of ['light', 'dark']) for (const [size, width, height] of [['wide', 1400, 900], ['phone', 390, 844]]) {
    await p.emulateMedia({ colorScheme })
    await p.setViewportSize({ width, height })
    if (colorScheme === 'light') for (const l of lessons) {
      await p.goto(`${BASE}${l.slug}.html`)
      assert(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${l.slug} (${size}, larger text): something is wider than the screen`)
    }
    await p.goto(`${BASE}${lessons[0].slug}.html`)
    await p.screenshot({ path: `${SHOTS}larger-text-${size}-${colorScheme}.png` })
  }
  await p.emulateMedia({ colorScheme: 'light' })
  await p.setViewportSize({ width: 1400, height: 900 })
  for (let i = 0; i < 3; i++) await setting('.smaller')
  assert.equal(await textSize(), normal, 'the text did not go back to its normal size')
  ok('text size goes three steps up and back, is remembered, and every lesson still fits')
  await setting('.theme')
  assert.equal(await p.evaluate(() => document.documentElement.dataset.theme), 'dark')
  await p.evaluate(() => scrollTo(0, document.body.scrollHeight))
  await p.waitForTimeout(500)
  const ticked = () => p.locator(`.toc a.done[data-slug="${lessons[0].slug}"]`).count()
  assert.equal(await ticked(), 0, 'reaching the end ticked the lesson by itself')
  await p.click('text=Mark as finished')
  assert.equal(await ticked(), 1, 'Mark as finished did not tick the lesson')
  await p.screenshot({ path: SHOTS + 'finished.png' })
  await p.reload()
  assert.equal(await ticked(), 1, 'the tick was not remembered')
  await p.click('.finish >> text=Undo')
  assert.equal(await ticked(), 0, 'Undo left the tick')
  ok('dark mode works, and only the Mark as finished button ticks a lesson')

  for (const scheme of ['light', 'dark']) {
    p = await open('lock.html', { width: 1000, height: 700, scheme })
    await p.screenshot({ path: `${SHOTS}password-${scheme}.png` })
  }
  ok('password page renders')
} catch (e) {
  errors.push(e.message)
} finally {
  await browser.close()
  server.close()
}
writeFileSync(SHOTS + 'result.txt', [...passed.map(m => 'ok  ' + m), ...errors.map(m => 'ERR ' + m)].join('\n') + '\n')
if (errors.length) {
  console.log('\nPROBLEMS:\n' + errors.join('\n'))
  process.exit(1)
}
console.log(`\nall checks passed. Look at the screenshots in ${SHOTS}`)
