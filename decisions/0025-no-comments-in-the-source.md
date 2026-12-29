# Source files carry no comments

## Status

Accepted on 28 December 2026.
Supersedes [0020](0020-tests-carry-no-comments.md) and [0022](0022-no-new-comments.md).

## Context

[0022](0022-no-new-comments.md) stopped new comments and left old ones until the code they described changed. Files held a mix, and the check had to compare the changed files with a base commit to tell a new comment from an old one.

Before this change, the rule below reported 241 comments in 26 files, 220 of them in unit tests. On 28 December 2026 the owner approved the switch.

## Alternatives

**Keep the old comments, as in 0022.** Nothing has to be deleted. It lost when the owner approved the switch. Under it the mix stays until the code changes, the check needs a base commit, and rewording an old comment makes it new.

**An ESLint rule with a suppressions file.** The old comments stay and the file holds a count of them per file and rule, not the comments themselves. A rewritten comment would pass, and a comment moved to another file would be reported as new.

## Decision

Source files carry no comments, tests included. Say it with a type, a lint rule, a test or a name. The old comments are deleted. The section headings in `.gitignore` stay, by the owner's approval.

A comment may stay when it:

- is a tool directive: `eslint-`, `@ts-`, `@vitest-`, `prettier-ignore` or a triple-slash reference.
- opens with `copyright` or `SPDX-License-Identifier`.
- holds a link.
- cites a record that exists, as `decision 0007` or `decisions/0007-...`.
- opens with the name of the outside software that forces the code, in that name's own letter case, then a colon and a space (`jsdom: ...`). The names are the software listed in `eslint.config.mjs`, such as iOS, Android and Safari, and every dependency in `package.json`.

`npm run lint` is `eslint`. The rule is `local/no-comments`, written in `lint/no-comments.mjs` and registered in `eslint.config.mjs`. It covers JavaScript and TypeScript files. It reads the whole tree, so it needs no base commit, and it skips `lib/generated/`. A run of whole-line `//` comments counts as one comment.

## Consequences

- Lint does not read CSS, YAML, TOML or Markdown. The decision still covers them, and only review catches a comment there.
- Lint cannot stop an `eslint-disable` of `local/no-comments` itself. Only review catches that.
- Outside software that is neither listed nor a dependency has to be added to `eslint.config.mjs` before a comment can open with its name.
