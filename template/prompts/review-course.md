# Prompt: review a course before it goes out

```text
Review this course before it is published. Change nothing until you have
shown me the findings, then fix what I approve.

Read handoff.md, docs/content-guide.md, docs/media.md and
docs/design-system.md first. Run npm test, npm run build and npm run check,
and look at every screenshot in check/.

CHECK
1. Builds: tests and build pass; no unused media; no lesson without audio
   (unless I chose that); no "[Screenshot needed" or "[Check:" notes left,
   or list them.
2. Each lesson against the checklist at the end of docs/content-guide.md.
   Quote the worst paragraph of each lesson and how to fix it.
3. Facts: every fact, number and step is in content/. List anything you
   cannot trace back.
4. The course: levels build on each other; no lesson repeats another;
   descriptions are outcomes; reading times 5 to 11 minutes.
5. Pictures: alt text says what each shows; diagrams follow the rules in
   docs/media.md; screenshots show no private data; sizes in budget.
6. Design: only theme.css and brand/ differ from the template's engine
   files (compare build.mjs, course.js, course.css, middleware.js with the
   template if it is next to this folder). Contrast pairs pass.
7. Accessibility: headings in order, link text makes sense alone, nothing
   relies on colour alone.
8. Size: the size of course/media and of the repo (du -sh). Anything over
   the budget in docs/media.md.
9. Secrets: no password, key or private data in any file or commit.

REPORT
A table: area, finding, file, fix, how serious (blocks release / should
fix / nice to have). Then the three things to fix first.
```
