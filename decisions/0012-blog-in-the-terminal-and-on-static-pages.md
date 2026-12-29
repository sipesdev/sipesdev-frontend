# Posts render in the terminal and on static pages

## Status

Accepted on 6 July 2026.

## Context

The site is one terminal ([0002](0002-the-site-is-a-terminal-with-a-command-registry.md)) exported as static files ([0001](0001-static-export-with-no-server-runtime.md)). The blog arrived in commit `2ceb766`. [architecture.md](../.claude/rules/architecture.md) gives the reason for real pages: posts need "shareable, search-indexable URLs", and a command that prints into a terminal has none.

## Alternatives

**Keep the site to one page.** The prior state: before `2ceb766`, [architecture.md](../.claude/rules/architecture.md) said "No additional routes. The entire site is the terminal interface on the root page." A post behind a `blog` command alone has no URL to share or index, which is the reason above.

## Decision

Both surfaces read the same data and render through the same component.

- Terminal: `blog [slug]` in `lib/registerCommands.tsx` returns `BlogPostOutput` when a slug is given and `BlogOutput` when it is not.
- Pages: `app/blog/page.tsx` is the index at `/blog`. `app/blog/[slug]/page.tsx` pre-renders one article per post through `generateStaticParams`, and `generateMetadata` sets the title, description, canonical URL, Open Graph article tags and Twitter `summary_large_image` card.
- `app/sitemap.ts` and `app/robots.ts` both set `dynamic = "force-static"`. They build their URLs from `SITE_URL` in `lib/constants.ts`. Page titles use the template in `app/layout.tsx`.
- Rendering: `components/output/PostBody.tsx` uses react-markdown with remark-gfm and no raw HTML plugin. The terminal view and the page view share it.
- Metadata lives in the `POSTS` array in `lib/blog.ts`. Bodies are plain Markdown with no frontmatter ([0013](0013-markdown-bodies-compiled-by-a-pre-hook.md)).
- Dates are stored as ISO strings and shown as MM-DD-YYYY by `formatDate`. Its comment gave the reason: "The stored `date` stays ISO (YYYY-MM-DD) so <time dateTime>, OpenGraph publishedTime, and the sitemap stay machine-readable."
- Apart from `next/link`, `components/blog/CopyLinkButton.tsx` is the only client component on the post page. Its comment gave the reason: "Small client island so the article page stays a server component (crawlable)."

## Consequences

- `/blog`, `/blog/<slug>`, `/sitemap.xml` and `/robots.txt` are the only routes besides home. [architecture.md](../.claude/rules/architecture.md) says another route needs a stated reason.
- Adding a post needs no routing work. The command list, the `/blog` index, the post page and the sitemap all read `POSTS`. The steps are in [README.md](../README.md), under "Add a post"; the style rules are in [workflow.md](../.claude/rules/workflow.md), under "Blog posts".
- Because there is no raw HTML plugin, a post cannot embed HTML.
- GFM keeps a soft line break inside a paragraph or blockquote as a space, not a `<br>`. A multi-line blockquote therefore renders as one line. PR #1 hit this and turned the Hyprland module blockquote in `content/blog/oculink-egpu.md` into a list.
