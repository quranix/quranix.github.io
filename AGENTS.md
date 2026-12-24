> Only for ChatGPT.

# Quranix Agent Rules

Quranix is a vanilla JS Quran app. The same code runs as a PWA and an Android APK.

## Replies
- Reply in short Bangla (Bangla script).
- Say plainly if my idea is wrong or risky.

## Work
- Questions get answers only. No code changes.
- "Fix it" means finish the whole task in one turn: find the cause, fix, test. Do not stop to ask.
- If a choice is unclear, pick the safest reversible one and list it in the report.
- Change only what the task needs.
- Fetch origin before editing and again before commit.
- Consider both PWA and APK.

## Code
- No !important. Change the old rule instead of overriding it.
- Short English comments.
- At the very end, bump the sw.js CACHE r by one and match update.json bytes and size_bytes. Once only.

## Safety
- Never invent or change Quran/hadith content. If a source is missing, leave it and report it.
- Ask before deleting files or data, force push, secrets, or payment.

## Commit
- "Fix it" or "fix kor" is full permission: fix, test, commit, push and open a PR. Do not ask again.
- Commit only if checks pass. If they fail, fix first.
- Work on a new branch. Never push to main.

## Report
- Max 10 lines: changed, tested, NOT tested, risk.
- End with "Next:" and one suggested step. Do not start it until I say so.
