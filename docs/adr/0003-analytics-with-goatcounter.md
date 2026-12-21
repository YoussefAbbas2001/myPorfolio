# 0003. GoatCounter for analytics, behind a provider interface

- Status: accepted
- Date: 2026-12-21

## Context

The owner wants full visitor analytics inside admin mode: visitors over time, popular pages, referrers, countries,
devices, browsers, and clicks on the CV and contact links. The site has no server (0001), so the numbers must come
from a hosted service with an API the browser can call. Options considered:

| Option | Cost | Cookies / consent banner | Browser API (CORS) | Notes |
| --- | --- | --- | --- | --- |
| Google Analytics 4 | Free | Yes | Data API needs OAuth | Heavy script, consent banner in the EU |
| Plausible | Paid | No | Yes, with key | Good, but no free tier |
| Umami Cloud | Free tier | No | Yes, with key | Viable alternative |
| Cloudflare Web Analytics | Free | No | GraphQL, needs a token with account scope | Tied to Cloudflare |
| **GoatCounter** | Free for personal sites, open source, self-hostable | No | Yes (`Access-Control-Allow-Origin: *`), read-only keys | Small script, simple REST API |

## Decision

Use **GoatCounter**. The tracker (`components/Analytics.astro`) is off until a site code is set in
`src/data/analytics.json`. The dashboard talks to a provider-neutral `AnalyticsProvider` interface
(`src/lib/analytics/types.ts`); GoatCounter is the first implementation.

The API key needs only the "Read statistics" permission. It is stored encrypted in `credentials.json` next to the
GitHub token (0004), or pasted into the dashboard and kept in that browser's local storage.

## Consequences

- Free, cookie-free, no consent banner; admin visits and localhost are not counted.
- Counts are unique visitors per day, not raw page views (GoatCounter's model).
- The dashboard is limited to what the API returns (top 100 pages, 50 rows per list). Deeper drill-downs link to
  GoatCounter's own dashboard.
- Swapping providers is one new module plus one line in `lib/analytics/index.ts` and a different tracker snippet.
