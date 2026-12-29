---
name: trends
description: Finds fresh trends for one of the owner's social accounts and turns them into video or post ideas with ready first lines. Use for "знайди тренди для …", "що зараз залітає", "ідеї для відео/постів", or /trends <account> [topic].
---

# Trends → ideas

Argument: an account name, optionally a topic or a country. No account given and several cards exist → ask which one.

1. **Read the account.** `accounts/<account>.md` and `accounts/journal.md`. Missing card or empty niche → ask for the niche in one question, do not guess it. No `accounts/` folder → say so once and work from what the owner tells you.
2. **Collect.** Run it once per search phrase, with 2–3 phrases from the niche, in parallel:
   ```bash
   node .claude/skills/trends/trends.mjs --geo=US ai game
   ```
   It prints Google Trends, Hacker News, Wikipedia pages that grew since the day before, and YouTube videos of the week by views per hour. A source marked `FAILED` is reported as not checked; never fill the gap from memory.
   X, TikTok and Reels need the owner's own Chrome. Without browser tools say these three were not checked.
3. **Choose 5** that fit the niche and are not in the journal from the last 30 days. Skip deaths, disasters, war and private people's troubles as material for jokes or hooks. Check a surprising news item at its source before building on it: a headline is not a fact.
4. **Explain why it took off**, from what can be seen: first frame, first words, format, topic. If you only saw the title and the numbers, say so.
5. **Write 10 first lines** for each trend, max 8 words each, mark the best 2.

## Answer (Ukrainian; first lines in the account's language)
For each trend: what it is + link + the number seen and when · why it took off · our version in one sentence · first frame · first lines · what the viewer is asked to do.
End with the one idea you would make first and why. Do not promise views.

Do not write to the journal yet: it lists finished clips only.
