# Cloudflare serves the static export

## Status

Accepted on 8 April 2026.
Amended by [0021](0021-github-actions-gates-main.md): pull requests get automated checks from a GitHub Actions workflow, and `main` requires them.

## Context

`047856d` (8 April 2026) added `wrangler.toml` for Cloudflare. No reason was recorded in the commit or the code. The site is a static export ([0001](0001-static-export-with-no-server-runtime.md)), so hosting only has to serve files. The `.gitignore` still carries the create-next-app template's `# vercel` block, but no Vercel config exists in the repository.

## Alternatives

None are documented.

## Decision

`wrangler.toml` holds:

- `name = "sipesdev-frontend"`.
- `compatibility_date = "2025-04-08"`.
- An `[assets]` table with `directory = "./out"`, which tells Cloudflare to serve `./out` as static assets.

Cloudflare Workers Builds is connected to the GitHub repository. Every commit on `main` from `4a89324` (8 April 2026) on carries a "Workers Builds: sipesdev-frontend" production build check from Cloudflare's GitHub app. `047856d`, which added `wrangler.toml`, has none, and commits on other branches get none. The build and deploy commands are set in the Cloudflare dashboard, not in the repository, so they are not visible from it.

The repository has no deploy script, no `wrangler` dependency and no GitHub Actions workflow.

## Consequences

- Merging to `main` publishes the site. PR #1 merged at 17:07 Pacific on 30 November 2026, its merge commit `720601d` was built about two minutes later, and the live site then served the rewritten post.
- Cloudflare builds from the repository, not from a local `out/`. A local `npm run build` only proves the build passes. It is not what gets served.
- Other branches get no Cloudflare build, and pull requests get no automated check. Cloudflare builds only `main`, after the merge, so `npm run lint`, `npm run test:run` and `npm run build` locally are the gate before a PR.
- Merging to `main` and any `wrangler` command are the owner's steps. Claude asks first ([0015](0015-changes-land-through-branches-and-pull-requests.md)).
