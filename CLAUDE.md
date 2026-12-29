# sipesdev-frontend

A terminal-style portfolio site with a blog, built with Next.js 16 and React 19 as a static export.
The GitHub repository is public, so nothing private goes into a commit, a doc or a post.

## Commands

```bash
npm run dev            # Start the dev server
npm run lint           # ESLint, which also fails on comments
npm run typecheck      # Route types, then tsc --noEmit
npm run test:run       # Run all Vitest tests once
npm run build          # Static export to out/
npm run test:e2e       # Playwright mobile-viewport specs
npm run generate:blog  # Compile content/blog/*.md into lib/generated/
```

`dev`, `build`, `typecheck`, `test` and `test:run` run `generate:blog` first. Never edit the generated file.

## Landing a change

- Work on a branch and open a pull request.
- `main` requires three jobs to pass: `Lint, typecheck and test`, `Static export` and `Mobile viewport`.
- The owner merges. Merging to `main` publishes https://sipes.dev.
- Never run `wrangler` without the owner's go-ahead.

## Where things are

- `.claude/rules/`: the rules. `README.md`, `workflow.md` and `architecture.md` always load; the others load with matching files.
- `decisions/README.md`: the decision records and how to add one.
- `README.md`: setup, project structure and adding a post.
- `e2e/README.md`: the Playwright scope and real-device debugging.
