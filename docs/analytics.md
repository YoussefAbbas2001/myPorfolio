# Analytics

The site counts visitors with [GoatCounter](https://www.goatcounter.com) (free for personal sites, open source,
no cookies, no consent banner) and shows the numbers in its own dashboard at **`/admin/analytics`**.

Until you add a GoatCounter site code, nothing is loaded and nothing is counted.

## What you get

| Section | Shows |
| --- | --- |
| Key numbers | Visitors in the period and the change vs the period before, average per day, busiest day, how many different pages were viewed, visitors who clicked the CV, email or an outside link |
| Visitors over time | Bars per day (per week for 90 days, per month for 12 months), hover for exact numbers, and a table view |
| Top pages | The most visited pages with their titles |
| By section | Home, Projects, Labs, Articles, Books, Guides, About… added up |
| Clicks | `download-<file>` for PDFs (your CV), `click-email`, `outbound-<site>` for links out, and anything you mark with `data-track="name"` |
| Where visitors come from | Referrers (LinkedIn, Google, GitHub…) and campaigns |
| Countries and languages | From the visitor's IP country (not stored) and browser language |
| Devices, systems, browsers | Screen size class (phone, tablet, desktop), OS and browser |
| When people visit | Weekday × hour heatmap |
| Content with no visitors | Projects, labs, articles and books that nobody opened in the period |
| Site content | Counts of each content type and the books in progress (always shown, built with the site) |

Time ranges: 7 days, 30 days, 90 days, 12 months. **Download CSV** exports every list. Results are cached for five minutes per range; **Refresh** fetches fresh numbers.

## Set it up (about 10 minutes)

1. **Create a GoatCounter site.** Sign up at <https://www.goatcounter.com/signup>. The *code* you choose becomes
   your address, e.g. `abbas` → `https://abbas.goatcounter.com`.
2. **Tell the site.** In `/admin` → *Profile & Site* → *Analytics*, set *Site code* to that code
   (or edit `src/data/analytics.json`: `"goatcounter": { "code": "abbas" }`). Only the name is needed, but if you
   paste the whole `<script data-goatcounter=…>` snippet GoatCounter shows you, the name is picked out of it.
   Publish. From the next deploy, visits are counted.
3. **Create a read-only API key.** In GoatCounter: *Settings → API* (`https://<code>.goatcounter.com/user/api`),
   *New API key*, tick only **Read statistics**, save, and copy the key.
4. **Connect the dashboard.** Either:
   - **Paste it once per browser:** open `/admin/analytics` while signed in to admin mode and paste the key.
     It stays in that browser's local storage and is sent only to GoatCounter. Or
   - **Unlock it with your admin password everywhere:** run `npm run admin:analytics`, enter your admin username and
     password and the key, then commit `public/admin/credentials.json`. Signing in at `/admin` on any device now also
     unlocks the dashboard.
5. Open the dashboard from the **Analytics** button in the admin bar.

## Settings (`src/data/analytics.json`)

| Field | Default | Meaning |
| --- | --- | --- |
| `provider` | `"goatcounter"` | `"none"` turns analytics off completely |
| `goatcounter.code` | `""` | Your site code; empty means off |
| `goatcounter.endpoint` | `""` | Only for a self-hosted GoatCounter, e.g. `https://stats.example.com` |
| `countAdminVisits` | `false` | Count your own visits while in admin mode |
| `trackEvents` | `true` | Count clicks on email, PDF and outbound links |

## Good to know

- Numbers are **unique visitors**, which is GoatCounter's main measure, not raw page loads.
- Visits from `localhost` (`npm run dev`, `npm run preview`) are never counted.
- Admin pages (`/admin/*`) and pages marked `noindex` don't load the tracker.
- To count a button or link as a named event, add `data-track="cta-hire-me"` to it.
- To see where a shared link performs, add `?utm_campaign=linkedin-post` to it; it shows under *Campaigns*.
- Lost key or leaving a device? Delete the key in GoatCounter, or press **Use a different API key** on the dashboard.
  **Exit** in the admin bar also forgets it on that browser.

## Course and quiz analytics (`/admin/learning`)

The same sign-in and API key open a second page, **Learning** in the admin bar. For each course it shows:

- **Totals**: course home visitors, chapter visits, readers who reached the end of a chapter, quizzes finished,
  average first-try score, and the share of questions answered right the first time.
- **Chapter by chapter**: a funnel per chapter (visitors → read half → read all → quiz started → quiz finished →
  marked done), with the average score. Where the numbers fall sharply is where readers leave.
- **One chapter in detail** (click a row): the score spread, every quiz question with how many got it right and wrong,
  the checks and games in the text, and the figures people played with.
- **Hardest questions** across the course, **English vs Arabic** readers, and the **final quiz** with its right
  answers grouped by the chapter each question comes from.

Numbers are unique visitors, and answers count the first try only; retakes are shown separately. Nothing about the
reader is sent, only which chapter, which question and right or wrong.

Turn it off with `"trackLearning": false` in `src/data/analytics.json` (or the **Analytics** settings in the editor).
Each answer is one GoatCounter event, which counts toward the monthly allowance of your GoatCounter plan.

### For course authors

A course reports to analytics by dispatching DOM events; it never imports the analytics code.

```ts
import { emit, watchFigures } from '@/lib/learning/contract';

emit('learn:start',  { course: 'robotics', topic: 'choosing-a-camera' });                 // quiz started
emit('learn:answer', { course: 'robotics', topic: 'choosing-a-camera', kind: 'quiz',     // kind: quiz | check | game
                       id: 'q2', right: false, first: true });                              // first: first try?
emit('learn:quiz',   { course: 'robotics', topic: 'choosing-a-camera', score: 4, total: 6, first: true });
emit('learn:done',   { course: 'robotics', topic: 'choosing-a-camera' });                  // reader marked it done
watchFigures('robotics', 'choosing-a-camera', 'figure[data-interactive]');                 // first touch of a figure
```

Set `<html data-course="…" data-topic="…">` on chapter pages to get reading depth (25/50/75/100% of the `article`).
Ids must be stable and path-safe (`a-z 0-9 . -`); a final quiz uses `<chapter>.<question>` so answers map back to
their chapter. Then add an adapter for the course in `src/utils/learning-catalog.ts` (EGX and robotics are there as examples). See ADR 0011.

## For developers

```
src/components/Analytics.astro      tracker (in <head> via BaseHead), events, admin/localhost skipping
src/pages/admin/analytics.astro     the dashboard: layout, drawing, states (sign-in, setup, key, loading, error)
src/lib/analytics/types.ts          Report, AnalyticsProvider: the provider-neutral contract
src/lib/analytics/goatcounter.ts    GoatCounter client: requests (rate-limited to 4/s), mapping to a Report
src/lib/analytics/range.ts          date ranges and the previous period
src/lib/analytics/summary.ts        derived numbers: change %, sections, weekly buckets, heatmap, CSV
src/lib/analytics/session.ts        admin session, API key and a 5-minute cache, shared by both dashboards
src/pages/admin/learning.astro      course and quiz dashboard
src/lib/learning/                   contract (DOM events), events (path grammar), bridge, report (pure)
src/utils/learning-catalog.ts       chapters and questions of each course, read from content at build time
tests/analytics/, tests/learning/   tests with a fake fetch, no network
```

**Adding a provider** (Plausible, Umami…): implement `AnalyticsProvider` in `src/lib/analytics/<name>.ts`, register
it in `src/lib/analytics/index.ts`, add its tracker snippet to `Analytics.astro` behind `provider === '<name>'`, and
add the option to the analytics file in `public/admin/config.yml`. The dashboard needs no change.
See [ADR 0003](adr/0003-analytics-with-goatcounter.md) for why GoatCounter was chosen.
