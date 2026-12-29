# Agents push branches and open pull requests without asking

## Status

Accepted on 28 December 2026.
Supersedes part of [0015](0015-changes-land-through-branches-and-pull-requests.md).
Amended by [0021](0021-github-actions-gates-main.md): a pull request gets automated checks.

## Context

Under [0015](0015-changes-land-through-branches-and-pull-requests.md), an agent asked the owner before pushing a branch or opening a pull request unless the task asked for it. Finished work could therefore sit on a local branch until the owner answered.

The owner wants agents to spend less time waiting for an answer.

## Alternatives

**No change.** Agents keep asking before a push or a pull request that the task did not ask for. It lost because every such question holds the work until the owner answers.

## Decision

- Agents push branches and open pull requests without asking. The exception is a branch that carries a draft post.
- These still need the owner's go: merging, pushing to `main`, force-pushing, changing repository settings, running `wrangler` and publishing a post.
- Publishing a post includes pushing a branch that carries a draft. The repository is public, so the push would make the draft readable before the owner has approved publishing it.

This replaces one sentence of 0015: "Also ask before pushing a branch or opening a pull request, unless the task asked for it." The rest of 0015 stands. Work still happens on a branch off `main` and lands through a pull request the owner merges.

The rule is in [workflow.md](../.claude/rules/workflow.md), under "Before acting".

## Consequences

- The repository is public, so a pushed branch and its pull request can be read by anyone before the owner has looked at them. Nothing private goes into either.
- A draft post on a pushed branch would be readable the same way, ahead of the owner's approval to publish it, so an agent asks before pushing a branch that carries one, such as a `blog/<topic>` branch.
- A pull request gets no automated check ([0005](0005-cloudflare-serves-the-static-export.md)), so `npm run lint`, `npm run test:run` and `npm run build` still run before one is opened or updated.
- Merging to `main` publishes the site, so the owner's merge remains the step that puts a change live.
