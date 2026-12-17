# Cloudflare serves security.txt and AI Labyrinth is on

## Status

Accepted on 16 December 2026.

## Context

A Cloudflare Security Insights export for sipes.dev, taken on 16 December 2026, listed two findings. Both are severity Low, issue type "Configuration suggestion" and status Active:

- "Review unwanted AI crawlers with AI Labyrinth", scanned 1 December 2026 (UTC). Recommended action: "Enable AI Labyrinth."
- "Security.txt not configured", scanned 15 December 2026 (UTC). Recommended action: "Configure Security.txt file."

The site is a static export that Cloudflare serves ([0005](0005-cloudflare-serves-the-static-export.md)), and both findings concern Cloudflare zone settings. Neither has a file in the repository.

## Alternatives

**A file at `public/.well-known/security.txt`.** It lost for three reasons. Cloudflare serves its own file at that path while the feature is on. Per [Cloudflare's docs](https://developers.cloudflare.com/security-center/infrastructure/security-file/), "When you turn on Security.txt, Cloudflare serves your file at /.well-known/security.txt", and turning it off "preserves your configuration and sends requests for the file to your origin server". A second copy in `public/.well-known` would therefore at best be shadowed and at worst disagree with the dashboard. How Cloudflare's file ranks against a Workers static asset is inferred from the docs and has not been tested. The insight reports the dashboard setting: the export's detection text says Cloudflare "evaluated the Security Settings configured for this domain and found that Security.txt is not enabled". And a file in the repo would need a pull request and a merge at every renewal ([0015](0015-changes-land-through-branches-and-pull-requests.md)).

**Leaving AI Labyrinth off.** It lost because the owner chose to apply the recommendation. AI Labyrinth neither blocks nor challenges a request, and `app/robots.ts` still allows everyone.

**No change.** Both insights would stay open.

## Decision

Both settings live in the Cloudflare dashboard, under Security > Settings.

- **Security.txt** (filter by Web application exploits, then Security.txt > Configurations) is on. Cloudflare serves it at `/.well-known/security.txt` with four fields:
  - `Contact`: a `mailto:` for the `LINKS.email` address in `lib/constants.ts`.
  - `Expires`: `2027-12-01T00:00:00Z`.
  - `Preferred-Languages`: `en`.
  - `Canonical`: `https://sipes.dev/.well-known/security.txt`.
  - `Encryption`, `Acknowledgements`, `Hiring` and `Policy` are left empty.
- **AI Labyrinth** (filter by Bot traffic) is On.

The owner's instruction was "check it and apply the recommendations".

## Consequences

- Renew `Expires` in the dashboard before 1 December 2027, and keep it less than a year ahead. The date-and-time picker is read as UTC, not the browser's local time: entering 4:00 PM produced `16:00:00Z`, so enter 12:00 AM to get midnight UTC.
- The Security.txt toggle stays disabled until the form has been saved once.
- If `LINKS.email` changes, update `Contact` in the dashboard too.
- Do not add `public/.well-known/security.txt`. While the feature is on, Cloudflare serves its own file at that path, so a copy in the repo would at best be shadowed and at worst disagree with the dashboard.
- AI Labyrinth injects hidden nofollow links into HTML served to suspected AI scrapers, so what a scraper receives can differ from `out/`. Per [Cloudflare's docs](https://developers.cloudflare.com/bots/additional-configurations/ai-labyrinth/) the links "are only seen by bots" and "do not impact your search engine optimization (SEO)". Per the [launch post](https://blog.cloudflare.com/ai-labyrinth/), the links are "presented only to suspected AI scrapers, while allowing legitimate users and verified crawlers to browse normally".
- Turning AI Labyrinth off stops new links at once, but links already issued stay valid for a limited time.
- `app/robots.ts` is unchanged.
- No code or config in the repo holds either setting. This record, its index row in `decisions/README.md` and the Deploying bullet in `.claude/rules/workflow.md` are the only references to them. The two insights may stay Active until Cloudflare's next scan.
