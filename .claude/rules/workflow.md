# Workflow

How work is done in this repo. Some rules come from the owner's words, some from the repo's tooling, and some from conventions set while working with Claude, such as the `blog/<topic>` branch name and the list of stock phrases.

## Dependencies

- Use npm only. `package-lock.json` is the one lockfile.

## Planning

- Substantial work gets a plan first, then the owner's approval, then the code.
- Plans go in the repo root as `PLAN.md` or `<TOPIC>-PLAN.md`; task briefs and reports for a plan go in `.claude-plan/`. All three patterns are listed in `.gitignore`. Never commit them ([0016](../../decisions/0016-plans-live-in-the-repo-root-and-are-never-committed.md)).

## Before claiming done

Run these and read the output:

```
npm run lint
npm run test:run
npm run build
```

Also run `npm run test:e2e` when the change touches layout, viewport height or the banner. Playwright is for mobile-viewport regressions only ([0008](../../decisions/0008-playwright-only-for-mobile-viewport-regressions.md)).

## Commits, branches and GitHub

- The repo is the public GitHub repository `sipesdev/sipesdev-frontend`, default branch `main` ([0015](../../decisions/0015-changes-land-through-branches-and-pull-requests.md)).
- Work happens on a branch off `main` and lands on `main` through a pull request that the owner merges. Do not commit straight to `main`. Posts use a `blog/<topic>` branch, the pattern of PR #1's `blog/oculink-rewrite`.
- Run `gh` as `sipesdev`: `GH_TOKEN=$(gh auth token --user sipesdev) gh ...`. Do not change global `git` or `gh` configuration.
- Push with a one-off credential helper, so no global configuration changes:

  ```
  git -c credential.helper= -c 'credential.helper=!f() { test "$1" = get || exit 0; echo username=sipesdev; echo "password=$(gh auth token --user sipesdev)"; }; f' push -u origin <branch>
  ```

- The repo has no GitHub Actions workflow, and a pull request gets no automated check, because Cloudflare builds only `main`, after the merge. The local checks under "Before claiming done" are the gate. Run them before opening or updating a pull request.
- No AI attribution trailers (no `Co-Authored-By` for an assistant) and no session links in commit messages, pull request bodies or comments.
- Cite another project's issue or pull request as a code span (`` `owner/repo#N` ``), never as a link or a bare reference that GitHub turns into one, so nothing is posted on that project's timeline.
- The repo is public. Never put anything private in a commit, a doc or a post.

## Blog posts

A post follows the steps in `CLAUDE.md` under "Adding a post". Its style rules apply to every post ([0014](../../decisions/0014-blog-writing-style.md)):

- No em dashes and no en dashes in their place. Write a range as "16 to 22". Replace a dash with a comma by default, and with a colon or a sentence break where a comma would run on.
- Avoid stock AI phrasing: "It's not X, it's Y", "not just X but Y", "X rather than Y" reveals, "Here's the thing", "crucial", "delve", "landscape".
- A callout label in a blockquote is written `**LABEL:**`, with the colon inside the bold.
- Before a post is done, this prints nothing:

  ```
  grep -nP '[\x{2014}\x{2013}]' content/blog/<slug>.md
  ```

## Deploying

Merging to `main` publishes the site. Cloudflare Workers Builds is connected to the GitHub repository and builds every push to `main`; there is no separate deploy step ([0005](../../decisions/0005-cloudflare-serves-the-static-export.md)).

- `wrangler.toml` tells Cloudflare to serve `./out` as static assets. The build and deploy commands are set in the Cloudflare dashboard, not in the repository.
- The repo has no deploy script and no `wrangler` dependency. A local `npm run build` only checks that the build passes; it is not what gets served.
- Merging to `main` and any `wrangler` command are the owner's steps. Never run `wrangler` without the owner's go-ahead.
- Two zone settings live only in the Cloudflare dashboard: the security.txt that Cloudflare serves at `/.well-known/security.txt`, whose Expires (1 December 2027) must be renewed before that date, and AI Labyrinth. Do not add `public/.well-known/security.txt`; Cloudflare serves its own file at that path, so a copy would at best be shadowed and at worst disagree with the dashboard ([0018](../../decisions/0018-cloudflare-serves-security-txt-and-ai-labyrinth-is-on.md)).

## Decisions

When the owner or Claude makes a decision, record it. Add the next numbered file to `decisions/` in the format the existing records use, and add a row to the index in `decisions/README.md`. Link the record from the rule it shapes. See [`decisions/README.md`](../../decisions/README.md) and [0017](../../decisions/0017-decisions-are-recorded-as-numbered-records.md).

## Source

- No emojis in source files, comments, tests or docs.

## Before acting

Ask the owner first before any of these:

- merging a pull request (merging to `main` is publishing the site)
- pushing to `main`, or force-pushing
- changing the repository's settings
- running `wrangler`
- publishing a post, which includes pushing a branch that carries a draft

Pushing any other branch and opening a pull request need no approval ([0019](../../decisions/0019-agents-open-pull-requests-without-asking.md)).
