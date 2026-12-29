# Project rules

Claude Code loads every `.md` file in this folder as project memory. A file with a `paths:` list in its frontmatter loads only when Claude reads or edits a file that matches one of the globs. A file without `paths:` loads in every session. The commands and the steps to land a change are in [`CLAUDE.md`](../../CLAUDE.md). The reasons behind the rules are in [`decisions/`](../../decisions/README.md), one record per decision.

## Index

| Rule file | Loads | When it applies |
|---|---|---|
| [`workflow.md`](workflow.md) | Always | Planning, committing, branches and pull requests, finishing a task, writing a blog post, deploying, recording a decision. |
| [`architecture.md`](architecture.md) | Always | Adding a route, a component or a module, or anything that touches the static export. |
| [`commands.md`](commands.md) | `lib/commands.ts`, `lib/registerCommands.tsx`, `lib/types.ts`, `components/terminal/**`, `components/output/**` | Adding or changing a terminal command, its output component or the command registry. |
| [`styling.md`](styling.md) | `app/**`, `components/**`, `lib/registerCommands.tsx` | Changing colors, fonts, spacing, links or viewport heights. |
| [`testing.md`](testing.md) | `__tests__/**`, `e2e/**`, `vitest.config.mts`, `playwright.config.ts` | Writing or changing a Vitest test, a Playwright spec or the test config. |

## Constraints that run through every rule

- The code is the ground truth. When a rule, a plan or a record disagrees with the code, the code wins; fix the document ([0017](../../decisions/0017-decisions-are-recorded-as-numbered-records.md)).
- The site is a static export. There are no API routes and no runtime data fetching ([0001](../../decisions/0001-static-export-with-no-server-runtime.md)).
- One palette. Colors come from the `mb-*` tokens in `app/globals.css`, never from hex values in components ([0011](../../decisions/0011-matte-black-palette-replaces-catppuccin.md)).
- Full-height containers use `h-dvh`, never `h-screen` ([0007](../../decisions/0007-dynamic-viewport-heights.md)).
- The `.md` file is the source of a blog post. The generated module is never edited ([0013](../../decisions/0013-markdown-bodies-compiled-by-a-pre-hook.md)).
- No comments in any source file ([0025](../../decisions/0025-no-comments-in-the-source.md)).
- `main` takes a change only through a pull request whose checks pass ([0021](../../decisions/0021-github-actions-gates-main.md)).
- The repo is public. Nothing private goes into a commit, a doc or a post ([0015](../../decisions/0015-changes-land-through-branches-and-pull-requests.md)).

## Reading order for a new task

1. `CLAUDE.md` at the repo root, for the commands and how a change lands.
2. `workflow.md` and `architecture.md`, which load every session, for the process, layout and architecture.
3. The scoped file for the folder you are about to edit. It loads when you open a matching file.
4. The decision record named in that rule, when you need the reason or the alternatives.

## Keeping these files current

- A rule states what is expensive to rediscover: an invariant or an owner decision. It names the file and symbol that hold the behavior.
- If the code changes and a rule no longer matches, change the rule in the same commit.
- A new decision gets a record in `decisions/` (see `workflow.md`). Link it from the rule it affects.
