# GitHub Actions gates `main`

## Status

Accepted on 28 December 2026.
Supersedes part of [0005](0005-cloudflare-serves-the-static-export.md), [0013](0013-markdown-bodies-compiled-by-a-pre-hook.md), [0014](0014-blog-writing-style.md), [0015](0015-changes-land-through-branches-and-pull-requests.md) and [0019](0019-agents-open-pull-requests-without-asking.md).

## Context

A pull request got no automated check. Cloudflare builds only `main`, after the merge, and merging publishes the site ([0005](0005-cloudflare-serves-the-static-export.md)), so the only gate was the checks run by hand. On 28 December 2026 the owner asked for "a full CI pipeline setup".

## Alternatives

**Advisory CI.** The workflow reports its result and `main` accepts a change whatever it says. On 28 December 2026 the owner chose a ruleset over this.

**One job per check.** Separate jobs for lint, typecheck and test would each check out the repository and install the dependencies again. The one job runs all three even when an earlier one fails, so a run still reports every failure.

**`npm audit` as a gate.** Its verdict changes with no code change, so a pull request could fail because of an advisory published that day.

## Decision

`.github/workflows/checks.yml` holds the workflow `Checks`. It runs on every pull request and on every push to `main`. Its three jobs run in parallel on `ubuntu-24.04`:

| Job | What it does |
|---|---|
| `Lint, typecheck and test` | `npm run lint`, `npm run typecheck`, `npm run test:run` |
| `Static export` | `npm run build` |
| `Mobile viewport` | installs Chromium and WebKit, runs `npm run test:e2e`, and on failure keeps the Playwright report for 7 days |

- `npm run test:run` includes a test in `__tests__/lib/blog.test.ts` that fails when the body of a post in `POSTS` holds an em or en dash. It does not check for stock phrasing, which still needs a read-through.
- Node is 24, from `.nvmrc`. Cloudflare reads the same file. Its build log of 28 December 2026 shows Node 24.22.1 and the build command `npm run build`, so production already used Node 24.
- Workflows use only GitHub's own `actions/*` actions, pinned to major tags.
- A ruleset on `main` requires a pull request with 0 approvals, the three jobs passing and a branch that is up to date with `main`. It blocks force-pushes and deletion, and nobody can bypass it. The ruleset is a repository setting on GitHub, not a file in the repository.
- Merging is still the owner's step.
- Pushes go over SSH, which authenticates as `sipesdev`: `git push git@github.com:sipesdev/sipesdev-frontend.git <branch>`. The token `gh` holds for `sipesdev` has no `workflow` scope, and GitHub rejects a push over HTTPS that changes `.github/workflows/` without it.

This replaces the statements in 0005, 0015 and 0019 that a pull request gets no automated check, the credential helper that 0015 uses to push, and, for dashes in post bodies, the `grep` in 0014 and its statement that no test enforces the rule. It also adds `pretypecheck` to the hooks in 0013 that run `generate:blog`. The rest of those records stands.

## Consequences

- The ruleset names the jobs. Renaming a job means changing the ruleset too, or pull requests wait for a check that never reports.
- A pull request that falls behind `main` has to be brought up to date before it can merge. Merging `main` into the branch does that without a force-push.
- With no bypass, a broken check stops every merge, the owner's included, until the check is fixed or the ruleset is changed.
- The ruleset gates the merge. Cloudflare's build of `main` is separate and runs after it.
- The local checks still run before a pull request is opened or updated. See [workflow.md](../.claude/rules/workflow.md), under "Before claiming done".
