import { test } from 'node:test'
import assert from 'node:assert/strict'
import middleware from './middleware.js'

const get = (path = '/assets/a.webp', cookie) => middleware(new Request('https://x.test' + path, { headers: cookie ? { cookie } : {} }))
const post = (password, path = '/') => middleware(new Request('https://x.test' + path, { method: 'POST', body: new URLSearchParams(password === undefined ? {} : { password }) }))
const passes = r => r.headers.get('x-middleware-next') === '1'

test('closed when no password is set', async () => {
  delete process.env.COURSE_PASSWORD
  for (const r of [await get(), await post(''), await post('undefined'), await get('/', 'course=undefined')]) assert.equal(r.status, 503)
})

test('only the right password opens the site', async () => {
  process.env.COURSE_PASSWORD = 'pâss word 1'
  for (const r of [await get(), await get('/', 'course='), await get('/', 'course=nope'), await post('wrong'), await post(''), await post()]) {
    assert.equal(r.status, 401)
    assert(!passes(r))
    assert.equal(r.headers.get('set-cookie'), null)
    assert.match(await r.text(), /type="password"/)
  }
  const bad = await middleware(new Request('https://x.test/', { method: 'POST', body: '{"a":1}', headers: { 'content-type': 'application/json' } }))
  assert.equal(bad.status, 401)

  const ok = await post('pâss word 1', '/welcome.html')
  assert.equal(ok.status, 303)
  assert.equal(ok.headers.get('location'), '/welcome.html')
  assert.match(ok.headers.get('set-cookie'), /HttpOnly; Secure; SameSite=Lax/)
  const cookie = ok.headers.get('set-cookie').split(';')[0]
  assert(passes(await get('/', cookie)))
  assert(passes(await get('/assets/a.webp', 'other=1; ' + cookie)))

  process.env.COURSE_PASSWORD = 'changed'
  assert(!passes(await get('/', cookie)), 'changing the password signs everyone out')
})

test('login never redirects to another site, and only the password page\'s own files are public', async () => {
  process.env.COURSE_PASSWORD = 'a'
  assert.equal((await post('a', '//evil.test/x')).headers.get('location'), '/evil.test/x')
  for (const open of ['/favicon.svg', '/assets/course.css', '/assets/logo.svg']) assert(passes(await get(open)))
  for (const shut of ['/favicon.svg/../index.html', '/assets/fonts/body.woff2', '/media/welcome.m4a', '/media/x.webp', '/index.html', '/assets/course.css/x'])
    assert(!passes(await get(shut)), shut)
})

test('the password page shows the course name from course.json', async () => {
  process.env.COURSE_PASSWORD = 'a'
  const { title } = JSON.parse(await import('node:fs').then(fs => fs.readFileSync('course.json', 'utf8')))
  const escaped = title.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)
  assert((await (await get('/')).text()).includes(`<h1>${escaped}</h1>`))
})
