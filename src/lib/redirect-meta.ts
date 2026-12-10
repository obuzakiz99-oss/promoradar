import type { Metadata } from "next";

// audit 10.12: the noindex redirect stubs (/best/, /insights/, /tools/) inherited the home page's canonical, hreflang and og:url
// from the [lang] layout — e.g. /uk/best/ said "noindex" and "canonical = /uk/" at once. One shared set for all stubs:
// no canonical, no hreflang, no og/twitter card (Next replaces these top-level keys wholesale, so null/empty drops the layout's).
export const REDIRECT_META: Metadata = {
  robots: { index: false, follow: true },
  alternates: { canonical: null, languages: {} },
  openGraph: null,
  twitter: null,
};
