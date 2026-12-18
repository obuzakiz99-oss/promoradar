export type VenueKind = "cex" | "dex" | "defi" | "airdrop";

export type Category =
  | "airdrop"       // launchpool, launchpad, airdrops, jumpstart, megadrop, points
  | "competition"   // trading competitions, trade-to-earn, tournaments
  | "bonus"         // deposit / new-user / welcome bonuses
  | "earn"          // staking, savings, flash earn, hold-to-earn
  | "farming"       // DeFi liquidity / lending incentive rewards
  | "listing"       // listing campaigns & token giveaways
  | "referral"      // invite friends, affiliate
  | "other";

export interface Venue {
  id: string;
  name: string;
  kind: VenueKind;
  color: string;
  ink: string;
  monogram: string;
  logo?: string;
}

export interface Reward {
  amount: number;
  unit: string;
  usd?: number;
  label: string;
}

export interface Promo {
  id: string;
  venue: Venue;
  title: string;
  titleOrig?: string;        // original-language title when `title` is a translation (slugs use this)
  url: string;               // original page / rules
  joinUrl?: string;          // where "Join" leads (referral link or app)
  category: Category;
  publishedAt: number;       // ms; 0 for ongoing programmes without a date
  startsAt?: number;
  endsAt?: number;
  reward?: Reward;
  tags: string[];
  sponsored?: boolean;
  evergreen?: boolean;       // ongoing programme (farming pools, points)
  meta?: {
    source?: string;         // "airdrops.io", "DefiLlama"…
    rawTitle?: string;       // the exchange's own headline before tidyHeadline — what the AI reads and amounts are parsed from
    voucherish?: boolean;    // the rules say the reward is a coupon / voucher / futures bonus (counted at 0.4 like a voucher)
    linkKey?: string;        // first campaign link in a Telegram post (bit.ly, landing…) — finds the same campaign posted twice
    actions?: string;        // what to do (airdrops)
    requires?: string[];     // telegram, x, email, kyc, discord…
    confirmed?: boolean;
    hot?: number;            // 0..100
    apr?: number;            // reward APR, %
    baseApr?: number;
    tvlUsd?: number;
    chain?: string;
    symbol?: string;
    perUser?: { amount: number; unit: string; usd?: number; text: string };   // most one person can get (from the rules)
    minEntry?: { amount: number; unit: string; kind: "trade" | "deposit" | "stake" | "hold" | "buy"; text: string };   // smallest $ threshold that earns anything
    datesFromRules?: boolean;
    geo?: { only?: string; noUA?: boolean; noEU?: boolean; text?: string; checked?: boolean; vague?: boolean; occupied?: boolean; ex?: string[]; inc?: string[]; other?: boolean };   // ex/inc: ISO codes the rules exclude / allow; other: "…and other restricted regions" (list incomplete)   // region-exclusive / country restrictions
    zeroFee?: boolean;         // a 0% trading-fee offer (the "0 fees" tab)
    standing?: boolean;        // a standing policy with no end date (the `until` of a hand-added entry is only our re-check date)
    forNew?: boolean;          // only for new users
    forAll?: boolean;          // the rules say every user may join (lib/evidence.ts, quote-checked)
    officialFound?: boolean;   // a Telegram promo whose exchange page was found by search (lib/official.ts)
    fromRules?: string[];      // fields filled from the quote-checked reading of the official rules (lib/evidence.ts applyEvidence)
    tiers?: Array<{ min: number; reward: string; amount: number; unit: string }>;   // threshold → reward table from the rules
    aprPct?: number;           // advertised APR of an interest-type promo
    aprStable?: number;        // the APR the rules give a stablecoin (USDT/USDC…) when the headline rate belongs to another coin
    needVol?: { futures?: number; spot?: number };   // trading volume the smallest reward requires (fees are a real cost)
    community?: string;        // 19.12: only for one partner community / someone else's referral code ("only for Themelia's community", "register via the specified R-code") — the name, or ""
    audience?: boolean;        // only part of the users can join (P2P merchants, VIPs, invited / selected users, IPO subscribers)
    aprUpTo?: boolean;         // the APR is a ceiling ("up to 20%": base 5% + boosts) — never a sure rate
    aprSubOnly?: boolean;      // the promo's end is only the SUBSCRIPTION deadline ("subscriptions close Dec 15") — interest keeps running
    aprDays?: number;          // the APR is paid for this many days ("8% APR paid over 3 months" = 90), not until the promo ends
    futures?: boolean;         // the trading requirement is on futures (lower fees than spot)
    noDeposit?: boolean;       // quiz / register-to-claim / check-in style: no money needed
    payout?: import("./payout").Payout;   // what the reward really is & how it is paid (read from the rules)
    value?: import("./value").Value;   // expected net $ for a typical participant + confidence (value.ts)
    verified?: import("./verified-apply").VerifiedView;   // hand-checked fields from src/config/verified.json (17.12)
    thin?: boolean;            // no amount, no dates, no rules yet (teaser-like) — shown last   // start/end were read from the rules text
  };
}
