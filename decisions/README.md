# Decision records

A decision record states one choice that shapes the project, the problem behind it, the alternatives that lost and what follows from it. The code says what the site does; a record says why.

## Convention

- Take the next free number and a kebab-case file name: `00NN-short-description.md`. Never reuse or renumber a number.
- Write the record with the template below, then add a row to the table in this file. Aim for 150 to 600 words; a small decision is shorter.
- The title is the decision stated as a short sentence in sentence case.
- The `Status` section has a first line `Accepted on <date>.` Other values are `Proposed`, `Rejected` and `Superseded`.
- Every choice is listed in the pull request and in the commit body. A record is for a choice that someone may reopen later ([0023](0023-choices-go-in-the-pull-request-and-lasting-ones-get-a-record.md)).
- A later record never rewrites an earlier one's decision. It changes the status instead:
  - If the new record changes part of an older one, the older record gets `Amended by [00NN](...): <what changed>.` and the new record gets `Supersedes part of [00NN](...).`
  - If the new record replaces an older one completely, the older record becomes `Superseded by [00NN](...).`
  - Always link both ways, and update the table's status column.
- Cite pinned values with the file that holds them (`next.config.ts`). If the code and a record disagree, the code is right: fix the record or write a new one.

## Template

```markdown
# <Decision stated as a short sentence, sentence case>

## Status

Accepted on <date>.
<When relevant, one more line: "Amended by [00NN](...): ..." or "Supersedes part of [00NN](...).">

## Context

<What forced the choice: the requirement, the problem observed, measured numbers. 1-2 short paragraphs.>

## Alternatives

<One bold-lead paragraph per option that was considered, including the offered options that were not picked, and why each lost. "No change" when it applies.>

## Decision

<The decision exactly, with the pinned values and the files that hold them (`next.config.ts`). Quote the owner's own words briefly when the owner set a requirement in free text.>

## Consequences

<What follows: costs, constraints on future work, what to watch, and when to revisit.>
```

## Index

Records 0001 to 0016 were written on 30 November 2026 from the git history, the code, the rule files and the owner's statements; each gives the date the decision landed in its Status section. Where no reason was recorded at the time, the record says so.

| # | Decision | Status |
|---|---|---|
| [0001](0001-static-export-with-no-server-runtime.md) | Next.js 16 / React 19 App Router built with `output: "export"`: no API routes, no runtime data fetching, unoptimized images. | Accepted |
| [0002](0002-the-site-is-a-terminal-with-a-command-registry.md) | The home page is one `<Terminal />`; commands register in `lib/registerCommands.tsx`, and `clear` and `history` are intercepted in `Terminal.tsx`. | Accepted |
| [0003](0003-vitest-and-testing-library-on-jsdom.md) | Vitest with Testing Library on jsdom is the primary test runner, globals on, CSS off, tests mirrored under `__tests__/`. | Accepted |
| [0004](0004-local-editor-and-claude-settings-stay-out-of-git.md) | `.vscode/*` and `.claude/settings.local.json` are untracked and gitignored. | Accepted |
| [0005](0005-cloudflare-serves-the-static-export.md) | `wrangler.toml` serves `./out` as Cloudflare static assets, and Cloudflare Workers Builds builds and publishes every push to `main`, so merging publishes. | Accepted, amended by [0021](0021-github-actions-gates-main.md) |
| [0006](0006-no-favicon.md) | The default Next.js favicon was removed and not replaced. | Accepted |
| [0007](0007-dynamic-viewport-heights.md) | Full-height containers use `h-dvh`, never `h-screen`; body overflow stays hidden and scrolling pages bring their own scroll container. | Accepted |
| [0008](0008-playwright-only-for-mobile-viewport-regressions.md) | Playwright runs only Pixel 7 and iPhone 13 layout checks that jsdom cannot reproduce; Vitest tests are not migrated. | Accepted |
| [0009](0009-self-hosted-jetbrains-mono.md) | JetBrains Mono is self-hosted with `next/font/local` because the Google Fonts subset lacks the banner's block and box-drawing glyphs. | Accepted |
| [0010](0010-zsh-style-autocomplete.md) | The input autocompletes like zsh: inline ghost text, a Tab menu, Right Arrow to accept, Escape to dismiss. | Accepted |
| [0011](0011-matte-black-palette-replaces-catppuccin.md) | One matte-black `mb-*` palette in `app/globals.css` replaces Catppuccin Mocha; no hex colors in components or styles. | Accepted |
| [0012](0012-blog-in-the-terminal-and-on-static-pages.md) | Posts render inline (`blog`, `blog <slug>`) and on static `/blog/<slug>` pages with metadata, sitemap and robots; the only routes besides home are `/blog`, `/blog/<slug>`, `/sitemap.xml` and `/robots.txt`. | Accepted |
| [0013](0013-markdown-bodies-compiled-by-a-pre-hook.md) | `scripts/generate-blog-content.mjs` compiles `content/blog/*.md` into gitignored `lib/generated/blog-content.ts` before dev, build and test. | Accepted, amended by [0021](0021-github-actions-gates-main.md) |
| [0014](0014-blog-writing-style.md) | Posts use no em or en dashes and no stock AI phrasing; applies to every post. | Accepted, amended by [0021](0021-github-actions-gates-main.md) |
| [0015](0015-changes-land-through-branches-and-pull-requests.md) | Work goes on a branch to the public `sipesdev/sipesdev-frontend` repo and lands through a pull request the owner merges; `gh` runs as `sipesdev`. | Accepted, amended by [0019](0019-agents-open-pull-requests-without-asking.md) and [0021](0021-github-actions-gates-main.md) |
| [0016](0016-plans-live-in-the-repo-root-and-are-never-committed.md) | Plans are written to the repo root (`PLAN.md`, `<TOPIC>-PLAN.md`), task briefs and reports to `.claude-plan/`, all gitignored. | Accepted |
| [0017](0017-decisions-are-recorded-as-numbered-records.md) | Every owner or Claude decision gets a numbered record in `decisions/`, linked from the rule it shapes. | Accepted, amended by [0023](0023-choices-go-in-the-pull-request-and-lasting-ones-get-a-record.md) |
| [0018](0018-cloudflare-serves-security-txt-and-ai-labyrinth-is-on.md) | Cloudflare serves `/.well-known/security.txt` from a dashboard setting (Expires `2027-12-01T00:00:00Z`) and AI Labyrinth is on; neither has a file in the repo, and `public/.well-known/security.txt` must not be added. | Accepted |
| [0019](0019-agents-open-pull-requests-without-asking.md) | Agents push branches and open pull requests without asking; merging, pushing to `main`, force-pushing, repository settings, `wrangler` and publishing a post, which includes pushing a branch that carries a draft, still need the owner's go. | Accepted, amended by [0021](0021-github-actions-gates-main.md) |
| [0020](0020-tests-carry-no-comments.md) | New tests carry no header comment, dividers or narration; `describe` blocks and test names do that work. A quirk of outside software, a link or a decision record that explains a constraint, and tool directives may be commented. Existing comments stay until their tests change. | Superseded by [0025](0025-no-comments-in-the-source.md) |
| [0021](0021-github-actions-gates-main.md) | GitHub Actions runs lint, typecheck, tests, the static export and the mobile-viewport specs on Node 24, a ruleset on `main` requires all three jobs, and pushes go over SSH. | Accepted |
| [0022](0022-no-new-comments.md) | No source file gets a new comment; `npm run lint` checks TypeScript and JavaScript, and old comments stay until their code changes. | Superseded by [0025](0025-no-comments-in-the-source.md) |
| [0023](0023-choices-go-in-the-pull-request-and-lasting-ones-get-a-record.md) | Every choice is listed in the pull request and the commit body; one that someone may reopen later also gets a record. | Accepted |
| [0024](0024-dependabot-proposes-monthly-updates.md) | Dependabot checks npm and GitHub Actions monthly, one group each, without npm majors in version updates, and the owner merges its pull requests. | Accepted |
| [0025](0025-no-comments-in-the-source.md) | Source files carry no comments, old ones included; the `local/no-comments` rule makes `npm run lint` fail on them in JavaScript and TypeScript, apart from tool directives, license headers, links, record citations and comments that open with `name: ` for outside software. | Accepted |
