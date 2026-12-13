# Courses home

One public page that links to every course. Each course is its own site with its own password; this page only links to them, so it needs no password and holds no course content.

## Add a course

1. Publish the course first (see the course's `docs/development.md`, Publish online).
2. In `index.html`, copy one `<a>…</a>` card inside `<main>`. Change the link to the course's address, the title, the one-line description and the size line.
3. Put the course's logo in `logos/` (copy its `brand/logo.svg`) and point the card's `<img>` at it.
4. Commit and push. Vercel publishes it.

## Publish it

Push this folder to its own GitHub repository, then in Vercel: Add New → Project → import it. No settings needed: it is one static page. Give it the main domain, such as `courses.yourdomain.com`, and give each course a subdomain.

## Change the look

The colours and fonts are the tokens at the top of the `<style>` block, the same names as a course's `theme.css`.

## Placeholders to replace

- Both card links (`https://claude101.example.com`, `https://template.example.com`) are examples. Put the real Vercel or domain addresses.
- `logos/claude-101.svg` is the template's placeholder logo. Replace it with Claude 101's own `doc/images/logo.svg` if you want its real icon.
