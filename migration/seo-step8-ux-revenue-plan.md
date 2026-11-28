# SEO Step 8 — UX, CTR and revenue measurement plan

Site: https://seogroupsbuytools.com
Audit date: 2026-11-29
Scope: measurement, validation, and conversion analysis only. Do not change approved designs, titles, prices, SEO descriptions or checkout routes without verified evidence.

## Baseline windows

- Latest completed 28-day period: 2026-11-01 to 2026-11-28
- Previous 28-day period: 2026-10-04 to 2026-10-31
- Segment by device (Mobile, Desktop) and country. Compare matched landing page + query records at similar average positions before interpreting CTR differences.
- Refresh only after GSC and GA4 data are complete; record the export date to avoid mixing incomplete days.

## Revenue-first tracking

| Metric | Source | Definition |
|---|---|---|
| Search clicks / impressions / CTR / average position | GSC | Use query + page + device + country; CTR = clicks / impressions |
| Organic sessions | GA4 | Session default channel group Organic Search, landing page |
| Checkout CTA clicks | GA4 click event | Clicks on pay.seogroupsbuytools.com links; not purchases |
| Verified purchases | GA4 / payment records | Deduplicated purchase events with valid transaction_id |
| Purchase revenue | GA4 / payments | Verified purchase revenue, net/refund method documented |
| Purchase conversion rate | GA4 | Verified purchases / organic sessions |
| Revenue per organic session | GA4 | Verified organic purchase revenue / organic sessions |
| Dead clicks / rage clicks / quick backs | Clarity | Session/page evidence; not proof of a ranking signal |
| Scroll depth | Clarity | By device and landing page; audit CTA position and visibility |

## Priority validation matrix

1. P0 /pricing/ and homepage: verify outbound checkout CTAs reach the intended pay subdomain; reconcile purchases back to initial organic landing pages (including cross-domain session continuity). Do not count clicks as purchases.
2. P0 homepage hero: manually test search, category match, no-results behavior, keyboard operation and mobile viewport.
3. P1 /seo-tools/ahrefs/ and /seo-tools/semrush/: test mobile buy boxes, CTA visibility, usage-limit disclosures and abandoned journeys.
4. P1 /tools/: test filters, all category combinations, no-results messaging and product destinations.
5. P1 sitewide: rerun interactive mobile navigation audit, inspect browser JS errors and compare live/preview.
6. P2 GSC: flag unusually low CTR only for query/page/device cohorts with comparable average ranking position and adequate impressions; change metadata only after reviewing actual search intent.

## 30-day measurement checklist

- Day 1: export matched 28-day GSC windows by device and GA4 organic landing-page purchases/revenue. Confirm ownership and tags.
- Day 2–4: test GA4 purchase events on pay subdomain using real authorized validation, with transaction ID deduplication; verify cross-domain continuity and checkout consent configuration.
- Day 5–7: review Clarity recordings and mobile heatmaps for the highest commercial landing pages. Record issue, evidence and reproducible steps; don't infer observed friction from screenshots alone.
- Day 8–14: fix only confirmed UX defects and test each fix on mobile + desktop; preserve content parity.
- Day 15–21: validate traffic and checkout events, identify sudden tracking breaks and inspect any increase in abandoned checkout starts.
- Day 22–28: continue measurement, compare cohorts and reconcile purchases with real payment totals.
- Day 29–30: review the completed 28-day window, prioritize improvements by revenue-per-session and verified purchase volume; do not conflate CTR with conversion rate.

## Measurement blockers

No site-specific GSC export, GA4 landing-page purchase export or Clarity session/heatmap data were supplied for this audit. Actual device CTR changes, conversion rates, dead/rage clicks, and revenue impact are unknown.
The source contains pay-subdomain links, but end-to-end cross-domain GA4 attribution has not been verified from live purchase data.
Repo interactive audit is a Playwright script, not proof that live behavior currently passes.
