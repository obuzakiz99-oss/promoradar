import { VENUE_RESTRICTED } from "@/lib/countries";

/**
 * 19.12 (ChatGPT review, owner: "виправ це"): «Україна: не вказано» and «KYC: невідомо» stood on almost every card. Promo rules
 * rarely say either, but the exchange's own general terms do — a promo that says nothing inherits them, shown as the
 * exchange's rule (never as "the promo is open to Ukraine": the promo can still exclude countries).
 *
 * KYC: exchanges where every account must pass identity verification before trading or deposits (Binance since 2021,
 * KuCoin since 15.07.2023, Bitget since 01.09.2023, Bybit and OKX for all new accounts) — taking part in any promo needs it.
 * Add an exchange only with its rule checked on its own site.
 */
export const VENUE_KYC: Record<string, true> = { binance: true, bybit: true, okx: true, kucoin: true, bitget: true };

/** The exchange's terms list the countries it does not serve and Ukraine is not among them (sources in VENUE_RESTRICTED). */
export const venueServesUA = (venue: string) => !!VENUE_RESTRICTED[venue] && !VENUE_RESTRICTED[venue].codes.includes("UA");
