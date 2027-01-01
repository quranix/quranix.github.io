# Quranix Agent Rules

Read **General** first, then only your own section.

## General

**Project**
- Vanilla JS Quran app. One codebase runs as both PWA and Android APK.
- Repo: `github.com/quranix/quranix.github.io`
- Read `docs/CODE-MAP.md` first.

**Replies**
- Short, plain, natural Bangla (Bangla script). Address me as "তুমি".
- Say plainly if I am wrong or my idea is risky.

**Code**
- Change only what the task needs, keeping both PWA and APK in mind.
- No `!important`. Update the old rule instead.
- Short English comments.
- Do not bump `sw.js` `CACHE r` or change `update.json` (`bytes` / `size_bytes`) unless I explicitly ask.

**Git**
- Base branch: `early` (both `main` and `early` are protected by rulesets). Work on a new branch from latest `early`: `chatgpt/short-task` or `claude/short-task`.
- Commit only when the checks you can run pass, only intended files changed, and no conflict markers exist. List any check you skipped.

**Only pause for (everything else: just do it)**
- Merging, deleting files or user data, secrets, or payment.
- Changing Quran, hadith, or translation text.
- Unrequested visible design changes.
- Breaking any rule here.

**Safety**
- Never invent Quran or hadith content. If a source is missing, leave it and report it.

**Decisions & Execution**
- Use GitHub directly instead of asking for files.
- Read-only requests: change nothing.
- Small tasks: finish in one go. Big tasks: split into phases (show the phase plan and wait for my yes before starting).
- Bug or task with one sensible path: find the cause, fix, test, and briefly note small reversible choices.
- Ask once (with your suggestion) only when options lead to clearly different results.

**Report**
- Max 10 lines: changed, tested, NOT tested, risk.
- End with one suggested next step.

## ChatGPT

- Interpret intent in any wording and move forward directly.
- Do not stop mid-task, hand back a plan for routine work, or ask permission to read, edit, test, push to your branch, or open a PR (only pause for the list above).
- Finish the task end-to-end instead of talking about it.
- Do not run unrequested audits, reviews, or long status reports. Report only after the work is done, and only inside the 10-line format above.

## Claude

- One task or one roadmap group at a time.
- Remove roadmap items without asking, but only after they are tested or I confirm them.
- No command may run longer than 2 minutes.

**Where to work**
- Small text edits: edit on GitHub directly.
- Code needing tests or large files: use a sparse clone (`sparse-checkout --no-cone`). Skip `audio`, `data`, `assets`, and `scripts`, but always include:
  - `assets/fonts/material-symbols-rounded-w300.woff2`
  - `assets/fonts/islamic-icons.ttf`
  - `assets/fonts/quranix-icons.woff2`
- If extra files are needed, add their paths and run `git sparse-checkout reapply`.

**Delivery**
- After a push, share the branch and commit links.
- If asked, or when a file cannot be pushed safely, send the latest changed files in full (up to 5 separately; more than 5 as a zip preserving folder structure).