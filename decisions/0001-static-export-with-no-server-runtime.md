# The site is a static export with no server runtime

## Status

Accepted on 7 April 2026.

## Context

The project began as a create-next-app scaffold (`526fd9d`, 26 November 2025) whose `next.config.ts` held only a placeholder comment. The first real commit (`2465ea5`) set the site up for static export. No reason was recorded in the commit or the code. The rule file describes the result: `next build` writes to `out/` and no Node.js server is needed at runtime ([architecture.md](../.claude/rules/architecture.md)). Presumably static export was enough because the site is a portfolio whose pages can all be built ahead of time.

## Alternatives

**Next.js with a server runtime.** The state of the scaffold before `2465ea5`. It would allow API routes, server actions and per-request rendering. No commit or file records a need for any of them.

## Decision

`next.config.ts` sets:

- `output: "export"`, so `next build` writes plain HTML, CSS and JS to `out/`.
- `images.unoptimized: true`, because the image optimization API does not exist in a static export.
- `trailingSlash: false`.

Nothing runs on a server after the build. Deployment serves the contents of `out/` ([0005](0005-cloudflare-serves-the-static-export.md)).

## Consequences

- No `app/api/` directory, no `getServerSideProps`, no server actions, and no data fetched at request time.
- Dynamic routes need `generateStaticParams` so every URL exists at build time.
- `next/image` stays unoptimized. Do not remove `images.unoptimized`, or the build fails.
- Generating pages and metadata at build time is allowed, because it runs once during export. The blog relies on it ([0012](0012-blog-in-the-terminal-and-on-static-pages.md), [0013](0013-markdown-bodies-compiled-by-a-pre-hook.md)).
- Anything that needs a server, such as a contact form that stores messages, needs a new decision first.
