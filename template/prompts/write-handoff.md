# Handoff prompt

A prompt that makes an AI write a `handoff.md` for any project, from a one-page site to a full SaaS product.

1. Copy everything in the box below.
2. Fill in the tags you can. Leave the rest empty: the AI looks in the project first, then asks you.
3. Paste it into an AI that can read the project's files, such as Claude Code.

Never put passwords or keys in the tags. Write where they are kept.

```text
Write a handoff for this project. A capable person or AI who has never seen it
must be able to run it, change it safely and know what to do next, without
asking me anything.

<project>
  <name></name>
  <what_it_does></what_it_does>
  <who_uses_it></who_uses_it>
  <type>simple site | app | SaaS | API | library | other</type>
  <stage>idea | in progress | live | maintenance</stage>
</project>

<handoff>
  <who_takes_over>AI | developer | team | client</who_takes_over>
  <reason></reason>
  <first_job_for_them></first_job_for_them>
  <deadline></deadline>
</handoff>

<rules>
  <must_always></must_always>
  <must_never></must_never>
  <already_decided></already_decided>
</rules>

<state>
  <works></works>
  <in_progress></in_progress>
  <broken_or_risky></broken_or_risky>
</state>

<access>
  <repository></repository>
  <live_url></live_url>
  <hosting_and_services></hosting_and_services>
  <where_secrets_are_kept></where_secrets_are_kept>
  <who_to_ask></who_to_ask>
</access>

<notes></notes>

HOW TO WORK
1. Read the project before writing: existing docs, settings, dependencies,
   tests, recent commits and open issues.
2. Run the install, build and test commands if it is safe. Do not deploy,
   delete, send or change live data.
3. If my tags and the project disagree, tell me. Do not pick one silently.
4. Ask me only what you cannot find out, in one message, most important first.
5. If something is still unknown, write "Unknown" and who could answer it.
   Never guess.

WHAT TO WRITE
Save it as handoff.md in the main folder. Update the file if it exists.
Use these sections in this order. Skip one only if it does not apply.

1. Summary: what it is, who it is for, and its state today. Five lines at most.
2. Start here: the first task, and how to know it is done.
3. Rules: what must always or never happen, each with its reason.
4. Run it: exact commands from a fresh copy to a working project, with versions.
5. How it fits together: main parts, where each lives, and how data moves.
6. Current state: done, in progress, broken. Say what you tested yourself.
7. Decisions: what was chosen, why, and what was rejected.
8. Next steps: in order, each with a clear finish line.
9. Risks and traps: what breaks easily, and what cannot be undone.
10. Access: services, owners, and where secrets are kept. Never the secrets.

If the project is live or has users, also cover:
11. Releases: environments, how to deploy, how to roll back, version numbers.
12. Operations: monitoring, alerts, backups, and the last tested restore.
13. Data and privacy: what personal data is stored, where, for how long, and
    how it is deleted.

If it is a SaaS product, also cover:
14. Accounts: sign-in, roles, and how one customer's data is kept from another's.
15. Billing: provider, plans, failed payments, refunds and webhooks.
16. Running costs, usage limits, and what happens when a service goes down.

CHECK IT AGAINST THESE STANDARDS
Use only the ones that fit this project. For each, write Met, Not met or
Not checked, with the evidence. Never claim full compliance.
- Security: OWASP Top 10. No secrets in code or git history. Least access.
- Accessibility: WCAG 2.2 AA, for anything people see.
- Privacy: the laws where its users live, such as GDPR.
- Settings: kept outside the code, as in the Twelve-Factor App.
- Quality: automated tests for the parts that handle money, data or sign-in.
- Versions: Semantic Versioning, or the scheme the project already uses.
- Licences: code, fonts, images and content are allowed to be used this way.

HOW TO WRITE IT
- Plain words and short sentences. Explain any term a newcomer would not know.
- Use real file paths, commands and links. No "etc." and no "as discussed".
- Keep it under two pages for a simple project and five for a SaaS product.
- Link to existing docs instead of copying them.
- Separate what you checked from what you were told.

BEFORE YOU FINISH
Read it as someone new to the project. Fix anything they would have to ask
about. Check that every path, command and link works and that no secret is in
the file. Then tell me, in five lines or fewer: what you could not verify, the
biggest risk, and the questions still open.
```
