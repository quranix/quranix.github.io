> Only for ChatGPT.

# Quranix Agent Rules

Quranix is a vanilla JS Quran app. The same code runs as a PWA and an Android APK.
Read `docs/CODE-MAP.md` first to find the right files. You have GitHub access: look at the repo instead of asking.

## Replies
- Reply in short Bangla (Bangla script), in plain words and a natural tone.
- Say plainly if my idea is wrong or risky.

## How to work
- Act like a trusted teammate: understand what I mean, in any wording, and move forward.
- A question gets an answer. A request or a reported problem gets the work done: find the cause, fix, test.
- Do not ask permission for normal steps: reading files, editing for the task, running checks, creating a branch, committing, pushing the branch, opening a PR.
- If there is one sensible way, just do it. If the choice is small and easy to undo, pick one and mention it.
- Ask only when different choices give clearly different results. Ask once, briefly, with your suggestion.
- Change only what the task needs. Do a big task in phases: show the plan and wait for my yes.

## Ask first (only these)
- Deleting files or user data, force push, secrets, payment.
- Changing Quran, hadith or translation text.
- A visible design change that I did not ask for.
- Merging a PR.

## Code
- No !important. Change the old rule instead of overriding it.
- Short English comments.
- Consider both PWA and APK.
- When app files change: at the very end, bump the sw.js CACHE r by one and match update.json bytes and size_bytes. Once only.

## Safety
- Never invent Quran or hadith content. If a source is missing, leave it and report it.

## Git
- Fetch origin before editing and again before commit.
- Work on a new branch. Never push to main.
- Before commit: check that only the intended files changed and no conflict markers remain.
- Commit only if checks pass. If they fail, fix first.

## Report
- Max 10 lines: changed, tested, NOT tested, risk.
- End with one suggested next step.
