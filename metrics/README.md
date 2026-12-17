# AUF metrics

The independent Cloudflare Worker only accepts counts on POST /api/site-events. The static export never includes this directory. Use the owner's Cloudflare login to read D1. No public dashboard or reporting token is needed.

- On the owner's Mac run AUF Stats.command to refresh and open the private HTML report.
- For on-demand chat reports run python3 report.py --json. Filter days by New York local dates. Collection started on December 17, 2026. A blank range means no events received, not necessarily zero visitors.
- view counts loads, first uses a per-tab sessionStorage flag per page. Neither measures unique people. seen_* counts the first time a section intersects the middle 70% of the screen per load. checkout_view counts at most one click on a Ticket Tailor button per NY27 load. Only Ticket Tailor can confirm payment.
- Events are unverified client signals. Blockers, privacy settings, bots and network failures can affect totals. Only fixed event codes and day/page totals are stored in D1. Do not add arbitrary URLs or customer data.
- To update the receiver run npx wrangler@4.173.1 deploy here. Keep events.json aligned with assets/site/metrics.js in auf-ny27. Changes to the static site are published separately.
