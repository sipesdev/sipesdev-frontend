# New tests carry no comments

## Status

Accepted on 28 December 2026.

## Context

`.claude/rules/testing.md` asked for a JSDoc block at the top of every test file and `// ---` dividers between groups. 211 of the 229 comments in this repository are in test files. Nothing checks them, and some confuse more than they explain: in `TerminalInteraction.test.tsx`, five lines inside a `history` test argue with themselves ("Wait, actually ...") before a single clear assertion.

On 28 December 2026 the owner agreed to a rule for all their projects: add no new comments, and put what they would say in a type, a test or a name. They asked for this repository's testing rule to match.

## Alternatives

**No change.** The testing rule would keep asking for comments, and it wins over the owner's general rule in this repository.

**Delete the existing comments now.** A large change to test files that alters no test. They go when their tests change.

**A lint check.** This repository has no GitHub Actions workflow, so nothing would run it on a pull request.

## Decision

- The two rules that asked for header blocks and dividers are gone.
- New tests carry no comments. The file path names the module under test, `describe` blocks separate the groups, and test names say what is expected.
- A comment is only for a quirk of outside software, such as jsdom or Next.js, or a tool directive such as `eslint-disable`.

The rule is in [testing.md](../.claude/rules/testing.md), under "Test Structure & Style".

## Consequences

- Test files look mixed until the old ones are changed.
- Only the reviewer notices a new comment here, because no check looks for one.
