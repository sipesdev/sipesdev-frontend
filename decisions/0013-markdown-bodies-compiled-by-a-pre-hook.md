# Markdown bodies are compiled to a TypeScript module before dev, build and test

## Status

Accepted on 6 July 2026.
Amended by [0021](0021-github-actions-gates-main.md): a `pretypecheck` hook runs the script too.

## Context

Posts are written as Markdown files in `content/blog/`, and the code needs them as strings ([0012](0012-blog-in-the-terminal-and-on-static-pages.md)). Next.js builds with Turbopack and the tests run in Vitest, so the import has to resolve the same way in both.

## Alternatives

**A Turbopack raw loader for `.md` files.** [architecture.md](../.claude/rules/architecture.md) first said bodies were imported as raw strings through a `turbopack.rules['*.md']` entry. The code never did this: `next.config.ts` has no such entry. A loader would also need a matching setup in the Vitest config, and the two would have to be kept in sync. That text was corrected on 30 November 2026 to describe the script.

## Decision

`scripts/generate-blog-content.mjs` reads every `content/blog/*.md` and writes `lib/generated/blog-content.ts`, which exports the `POST_BODIES` map from slug to body string. `lib/blog.ts` imports it. The reason was in the header comment of the script: "Precompiling to a .ts module keeps content loading bundler-agnostic". The same comment said the module resolves "the same way in the Next build and in Vitest, with no bundler-specific `.md` loader config to keep in sync."

`package.json` has a `generate:blog` script, and these hooks run it first:

- `predev`
- `prebuild`
- `pretest`
- `pretest:run`

The `.md` files stay the source of truth. The generated file is gitignored (`/lib/generated/` in `.gitignore`).

## Consequences

- Never edit `lib/generated/blog-content.ts`. Change the `.md` file and run a script that triggers the hook.
- Running `npx vitest` directly skips the hook. On a clean checkout the generated file does not exist yet, so the tests fail to import it. Use `npm run test:run`, or run `npm run generate:blog` first. The check list is in [workflow.md](../.claude/rules/workflow.md), under "Before claiming done".
- A post is picked up by a rebuild, not by a hot reload of the `.md` file alone.
