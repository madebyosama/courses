# Open questions for the owner

Answer under each question, or tell Claude the answers. Nothing here blocks the template; each answer changes how the next course is made. Answers can change: replace the answer and its date, then update whatever followed from it.

## Content

1. **What form will your content come in?** Documents (Word, Google Docs, PDF), slides, video transcripts, web pages, notes? Claude can read all of these; PDFs with scanned pages need text first.
   Answer:
2. **Are you the author of the content, or is it someone else's?** If someone else's, do you have permission to adapt and host it? A course behind a password is still a copy.
   Answer: A mix (13 December 2026). For each course, Claude asks which parts are someone else's and whether there is permission, and credits sources.
3. **How freely may Claude rewrite?** (a) Rewrite fully into the easy style, keeping every fact. (b) Keep your words, only cut and reformat. (c) Keep some lessons word for word.
   Answer: Ask before building each course (13 December 2026). There is no default.
4. **Is there a named author voice?** Claude 101 spoke as "I", the author. Should lessons say "I", "we", or only "you"?
   Answer:
5. **Who is the reader?** Beginner, professional, a mix? This sets how much Claude explains.
   Answer:
6. **Which language?** Kokoro's voice speaks English well; Spanish, French, Hindi, Italian, Japanese, Portuguese and Chinese need extra setup and testing.
   Answer:
7. **May Claude add things that are not in your content**, clearly marked: examples, a summary page, "what to do first"?
   Answer:

## Pictures

8. **Will you provide screenshots**, or should Claude mark where each is needed for you to take later?
   Answer:
9. **Diagrams and illustrations**: Claude draws them as clean vector pictures (flat, simple shapes). Do you also want painted or photo-style illustrations? Those need an image model or stock photos, with their own cost and licence.
   Answer:
10. **Diagrams adapt to dark mode?** Today they carry their own light background, which reads everywhere and works in the zoom viewer. Fully theme-aware diagrams are possible but cannot be zoomed. Keep as is?
    Answer:

## Audio

11. **AI voice, your own voice, or both?** AI audio highlights each word; recordings do not.
    Answer: Both (13 December 2026). Each lesson uses one or the other, so agree which in the outline.
12. **Which AI voice?** Listen to a few (`VOICE=bf_emma npm run audio` and so on) and pick one per course.
    Answer:
13. **Word highlighting for your recordings?** Possible later by aligning your recording to the text with a speech model (such as WhisperX). It adds a heavy one-time setup. Worth it?
    Answer:

## Video

14. **How much video, and how long?** Short clips stay in the course. Long videos are better on YouTube (unlisted) or Vimeo, but are not behind the course password. OK?
    Answer:

## Design

15. **What form will the design system come in?** Figma file, brand guide PDF, a website to match, CSS variables, a screenshot?
    Answer:
16. **Fonts**: are they free for web use (Google Fonts, Fontshare) or paid (licence needed)?
    Answer:
17. **Does the design need any layout change**, or only colours, fonts and shapes? Layout changes make a course drift from the template.
    Answer:
18. **Keep the dark last level** on the home page?
    Answer:

## Hosting

19. **Which domain?** For example `courses.yourname.com` for the home page and `photo.yourname.com` per course.
    Answer:
20. **Who gets the password?** Just you, a client, students? Many people means a rate limit in Vercel Firewall (the lock has none of its own).
    Answer:
21. **Should the courses home page be public**, or locked too?
    Answer:
22. **Vercel deploy check**: the password page now reads the course name from `course.json` (an `import ... with { type: 'json' }`). This passes the local tests but has not been deployed yet. Deploy the demo once to confirm, before the first real course.
    Answer:

## Features left out (each is small unless noted)

23. **Search across lessons?** About half a day; adds a search box and an index file.
    Answer: Yes, built in (13 December 2026).
24. **Copy buttons on prompts and code?** About an hour.
    Answer:
25. **Quizzes or a certificate?** A day or more; needs decisions on what counts as passing.
    Answer:
26. **Progress across devices, or accounts?** Needs a server and a database: a different kind of project.
    Answer:

## Repositories

27. **Where does each course live on GitHub?** One private repository per course, or one shared repository?
    Answer: One private repository per course (13 December 2026).
