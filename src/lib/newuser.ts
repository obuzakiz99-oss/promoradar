import type { Promo } from "./types";

// audit 11.12 (sections): moved from /bonuses/ — the home chip «Бонуси новачкам» counted every meta.forNew (6: KuCoin and KCEX
// futures bonuses, an Ourbit futures contest…) while /bonuses/ listed 2; both now use this one test

/** A promo counts as a new-user offer when it's a deposit/welcome bonus or explicitly targets newcomers. */
// the same set as the "Бонуси" filter on the promo list (category bonus) plus anything marked "for new users" — audit 08.11:
// the page showed 1 promo while the list filter said 29
// audit 14.11: community / P2P-merchant / VIP / region-only campaigns are not new-user bonuses
// audit 27.11 (evening): Gate "Perp Comeback Rewards: Return to Trading" (inactive users), HTX "Thankful to have you with us",
// MEXC "Futures League" (a team contest) were listed as newcomer bonuses
const NOT_NEW = /\b(appreciation|merchants?|vip|institutional|market makers?|affiliates?|kol|ambassadors?|comeback|return(ing)? to trad\w*|welcome back|thankful|loyal\w*|league)\b/i;
// audit 2 (25.11): a trading competition is not a newcomer bonus (Coinstore "0-fee sprint" showed "up to $15K per newcomer")
// audit 27.11 (sections): Gate "Exclusively for returning CFD traders" (meta.audience) showed "до $962 новачку"
// beginner walkthrough 27.11: half the page was not a welcome bonus (Coinstore dip buy, MEXC gold bar, futures CandyBomb,
// referral) — only offers marked for new users stay, and futures / margin / referral ones go
// audit 10.12: "future" alone ("…the future of trading") is not futures — only the plural / "future(s) trade"
const NOT_BEGINNER = /\b(futures|future (trades?|trading|contracts?)|perps?|perpetual|margin|leverage|buy the dip|dip|lucky draw|gold bar|referr\w*|invite\w*|candybomb|web3)\b/i;
const NOT_BEGINNER_UK_RU = /ф['ʼ’]?ючерс|фьючерс|маржинальн|з плечем|с плечом|кредитн\p{L}* плеч/iu;
export const isNewUser = (p: Promo) => !p.meta?.geo?.only && !p.meta?.audience && p.category !== "competition" && !NOT_NEW.test(p.titleOrig ?? p.title)
  && !NOT_BEGINNER.test(p.titleOrig ?? p.title)
  // audit 10.12: KuCoin "100 USDT for a first Futures trade ≥ $200" was listed — the futures condition sat in the rules, not the title
  && !p.meta?.futures && !NOT_BEGINNER.test(p.meta?.minEntry?.text ?? "")
  // audit 10.12 (2): KuCoin "Travel the future, trade…" — "100 USDT Futures Airdrop" was only in the per-user text
  // (the page is built per language: these texts are already translated — "ф'ючерсний аірдроп", "фьючерсный")
  && ![p.meta?.perUser?.text, p.meta?.minEntry?.text].some((x) => NOT_BEGINNER.test(x ?? "") || NOT_BEGINNER_UK_RU.test(x ?? "")) && (
  !!p.meta?.forNew
  || (p.venue.kind === "cex" && /\b(new users?|newcomers?|welcome|first[- ](deposit|trade|convert)|sign[- ]?up|starter|start (your|the)( \w+)? journey|new to)\b/i.test(p.titleOrig ?? p.title)));
