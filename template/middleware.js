// Vercel runs this before every request. The password lives in Vercel as COURSE_PASSWORD, never in this repo.
// shortcut: no limit on wrong guesses, so use a long password; add a Vercel Firewall rate limit if you share the site.
import { createHmac } from 'node:crypto'
import { next } from '@vercel/functions'
import course from './course.json' with { type: 'json' }

export const config = { runtime: 'nodejs' }

const MONTH = 60 * 60 * 24 * 30
// The password page needs these before sign-in. They hold no lesson content. Fonts stay locked: their licence may not allow sharing.
const OPEN = new Set(['/favicon.svg', '/assets/course.css', '/assets/logo.svg'])

export default async function middleware(request) {
  const { pathname } = new URL(request.url)
  if (OPEN.has(pathname)) return next()

  const password = process.env.COURSE_PASSWORD
  // No password set means closed, not open.
  if (!password) return page('This course is locked. Set COURSE_PASSWORD in Vercel, then redeploy.', 503)

  // The cookie holds a fingerprint of the password, so changing the password signs everyone out.
  const key = text => createHmac('sha256', text).update('course').digest('hex')
  const cookie = request.headers.get('cookie')?.match(/(?:^|;\s*)course=([^;]*)/)?.[1]
  if (request.method !== 'POST') return cookie === key(password) ? next() : page()

  const form = await request.formData().catch(() => null)
  if (key(String(form?.get('password') ?? '')) !== key(password)) return page('That password is not right. Try again.')
  return new Response(null, {
    status: 303,
    headers: { Location: pathname.replace(/^\/+/, '/'), 'Cache-Control': 'no-store', 'Set-Cookie': `course=${key(password)}; Path=/; Max-Age=${MONTH}; HttpOnly; Secure; SameSite=Lax` },
  })
}

const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)
// Styled by the course's own stylesheet (.lock in course.css), so it follows the course's design.
const page = (message = '', status = 401) => new Response(`<!DOCTYPE html>
<html lang="${esc(course.lang ?? 'en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>${esc(course.title)}</title><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/assets/course.css">
<script>document.documentElement.dataset.theme = localStorage.getItem('theme') ?? ''</script></head>
<body class="lock"><main><img src="/assets/logo.svg" alt="" width="64" height="64"><h1>${esc(course.title)}</h1>
${status === 503 ? `<p>${message}</p>` : `<form method="post"><label for="password">Password</label>
<input id="password" name="password" type="password" autocomplete="current-password" required autofocus${message && ' aria-invalid="true" aria-describedby="error"'}>
${message && `<p id="error" role="alert">${message}</p>`}<button>Open the course</button></form>`}
</main></body></html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } })
