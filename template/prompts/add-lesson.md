# Prompt: add or change a lesson in a finished course

```text
<Add a lesson | Change the lesson <slug>> using <files in content/ or my notes below>.

<notes></notes>

Follow prompts/convert-content.md for the text, and prompts/draw-diagrams.md
for any picture. Then:
1. Update course.json (new lessons: where in which level).
2. Update summary.html for this lesson.
3. Run npm run build and fix everything it reports.
4. Run npm run audio, or tell me the recording file name to save.
5. Add the change to docs/plan.md.
6. Tell me the version number for the commit (docs/development.md,
   Versions) and a one-line commit message.
Do not change the slug of a published lesson: links and readers' ticks use it.
```
