# Changes land through branches and pull requests

## Status

Accepted on 30 November 2026.
Amended by [0019](0019-agents-open-pull-requests-without-asking.md): pushing a branch and opening a pull request no longer need the owner's approval, except for a branch that carries a draft post.
Amended by [0021](0021-github-actions-gates-main.md): a pull request gets automated checks that must pass, and pushes go over SSH.

## Context

Until PR #1 every commit went straight to `main`. For the OCuLink rewrite Claude pushed a branch, and the owner said "Go ahead and rename it and open the PR." PR #1 was opened from `blog/oculink-rewrite`. Minutes after it merged, the owner asked for another change to land the same way: "Check to make sure these changes are still there. If they are, commit and push these to a new branch and open a PR."

The repo is public. The remote `origin` is `https://github.com/sipesdev/sipesdev-frontend.git` and the default branch is `main`.

## Alternatives

**Commit straight to `main`.** The history before PR #1. No reason to stop was recorded. The owner asked for a branch and a pull request.

## Decision

- Work happens on a branch off `main` and lands through a pull request the owner merges. Do not commit straight to `main`. Posts use a `blog/<topic>` branch, the pattern of PR #1's `blog/oculink-rewrite`, a name Claude proposed and the owner approved.
- PR #1 was squash-merged by the owner on 30 November 2026; whether in the web UI or from the CLI is not recorded. The merge commit `720601d` has one parent, `2ceb766`.
- `gh` runs as `sipesdev`: `GH_TOKEN=$(gh auth token --user sipesdev) gh ...`. A push over HTTPS gets the same token through a one-off credential helper, so no global git or `gh` setting changes.
- Commit messages and pull request bodies carry no AI attribution trailers and no session links. Other people's repos are cited as code spans such as `owner/repo#N`, never as a link, so no mention lands on their timeline.
- Ask the owner before merging, pushing to `main`, force-pushing and changing repository settings. Also ask before pushing a branch or opening a pull request, unless the task asked for it.

The commands are in [workflow.md](../.claude/rules/workflow.md), under "Commits, branches and GitHub".

## Consequences

- The repository has no GitHub Actions workflow. Cloudflare builds only `main`, after the merge, so a pull request gets no automated check. Run the local checks (`npm run lint`, `npm run test:run`, `npm run build`) before opening or updating a pull request.
- Merging to `main` publishes the site ([0005](0005-cloudflare-serves-the-static-export.md)): the merge commit of PR #1 was built about two minutes after it merged. That is one more reason merging is the owner's step.
- No issues exist and the owner set no merge rule. If they set one, update this record and the workflow rule.
- The repo is public, so anything committed is public. See [0016](0016-plans-live-in-the-repo-root-and-are-never-committed.md) for how plans are kept out.
