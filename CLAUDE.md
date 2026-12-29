# PromoRadar — notes for Claude

Answer in Ukrainian, short and plain; explain any technical term.

## This repository is public
Anyone can read every file, commit and pull request here. Never commit:
- keys, tokens, passwords;
- names, handles, plans, statistics or content ideas of the owner's social accounts. They live in `accounts/`, which is git-ignored;
- anything from the owner's computer or private messages.

## Site
Next.js static export, `/uk/` `/en/` `/ru/`, live at https://promoradar.xyz. Overview: `README.md`.
- A push to `main` deploys the site. The site also rebuilds every 30 minutes.
- Before a commit: `npx tsc --noEmit` (needs `npm install`), `node scripts/test-math.mjs`, `node scripts/audit-ui.mjs`. A full `next build` takes over an hour in the cloud; leave it to CI.
- Comment style for a fix: `// audit DD.MM: what was wrong — example`.
- Never change `src/config/refs.json` or referral links without a direct request.
- Never get around bot protection on a source: a 403 or a captcha means "could not check".
- No GitHub links on the site.

## Social content
- Skills: `/trends <account>` finds topics and first lines, `/video <account> <topic>` makes a clip.
- Before any content work read `accounts/<account>.md` and `accounts/journal.md`. If the folder is missing, say so and ask for the account's niche and tone; do not guess them.
- Post texts are in English unless the account card says otherwise. Talk to the owner in Ukrainian.
- **Publish nothing without the owner's "yes" to that exact text and file.** A yes to one post is not a yes to the next one.
- Never invent views, results, reviews or personal experience. No bought or fake engagement, no mass posting, no copying other people's videos: take the format, not the footage or the text.
- Promise better odds, never a viral result.
- What has worked and what has not: the notes in `accounts/journal.md`.
