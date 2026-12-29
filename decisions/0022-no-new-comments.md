# Source files get no new comments

## Status

Accepted on 28 December 2026.
Superseded by [0025](0025-no-comments-in-the-source.md).
Supersedes part of [0020](0020-tests-carry-no-comments.md).

## Context

[0020](0020-tests-carry-no-comments.md) stopped new comments in tests only, and nothing checked it. On 28 December 2026 the owner asked for this repository to be set up "with our current session standards", meaning "the decision framework and comment rules". The comment rule covers every source file.

0020 turned down a lint check because one was being tried in another of the owner's projects first and this repository had no CI. That trial is now in use, and CI exists ([0021](0021-github-actions-gates-main.md)).

## Alternatives

**Delete the existing comments now.** A large change that alters no behavior. They go when the code they describe changes.

**An ESLint rule with a suppressions file.** The suppressions file holds a count per file and rule, not the comments themselves. A rewritten comment would pass, and a comment moved to another file would be reported as new.

**Leave it to the reviewer.** The state under 0020. Nothing but the reviewer would notice a new comment.

## Decision

Add no new comments in any source file, tests included. Say it with a type, a lint rule, a test or a name. Leave old comments until the code they describe changes.

A comment may stay when it:

- starts with the name of the outside software that forces the code, then a colon (`jsdom: ...`). The names are `PLATFORMS` in `scripts/check-comments.mts` and the dependencies and development dependencies in `package.json`. A name is matched with its letter case.
- links to a page.
- cites a record that exists in `decisions/`, as `decision 0007` or by its path.
- is a license header, which holds `copyright` or `SPDX-License-Identifier`.
- is a tool directive, such as `eslint-disable` or `@ts-expect-error`.

`npm run lint` runs `scripts/check-comments.mts` before ESLint. The check reads the TypeScript and JavaScript files that differ from a base. Locally the base is the merge base with `origin/main`, and uncommitted and untracked files count. On GitHub Actions the base is `HEAD^1`.

It takes the comments on changed lines, before and after, treats a run of `//` lines as one comment and splits each into sentences. A comment is new when it has a sentence that the old side does not, counting each copy. A comment that moves, is wrapped again or loses a sentence passes. An added sentence, a reworded one or a copy is reported.

The check does not read CSS, YAML or any other kind of file. The written rule covers those too.

## Consequences

- `npm run lint` needs Node 22.18 or later, the oldest version that runs the check's `.mts` file.
- Rewording an old comment makes it new. Delete it, or put what it says in a name or a test.
- Outside TypeScript and JavaScript, only review catches a new comment.
- Files keep a mix of old comments and none until their code changes.
