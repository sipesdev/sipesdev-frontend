# New tests carry no comments

## Status

Accepted on 28 December 2026.
Superseded by [0025](0025-no-comments-in-the-source.md).
Amended by [0022](0022-no-new-comments.md): the rule covers every source file, a license header may also stay, a comment about outside software starts with its name, and `npm run lint` checks TypeScript and JavaScript.

## Context

`.claude/rules/testing.md` asked for a JSDoc block at the top of every test file and `// ---` dividers between groups. In this repository's TypeScript and JavaScript files, counting a run of adjacent `//` lines as one comment, 211 of the 229 comments are in test files. `app/globals.css` has comments too, outside that count. Nothing checks the comments, and some confuse more than they explain: in `TerminalInteraction.test.tsx`, five lines inside a `history` test argue with themselves ("Wait, actually ...") before a single clear assertion.

On 28 December 2026 the owner agreed to a rule for all their projects: add no new comments, and put what they would say in a type, a test or a name. They were offered a change to this repository's testing rule so that it matches, and accepted it.

## Alternatives

**No change.** The testing rule would keep asking for comments, and it wins over the owner's general rule in this repository.

**Delete the existing comments now.** A large change to test files that alters no test. They go when their tests change.

**A lint check.** The `npm run lint` that [workflow.md](../.claude/rules/workflow.md) requires before a pull request would run it. It lost because the owner agreed to the rule here, not to a check, and such a check is being tried in another of their projects first. With no CI workflow, it would also run only when somebody runs lint locally.

## Decision

- The two rules that asked for header blocks and dividers are gone.
- New tests carry no comments. The file path names the module under test, `describe` blocks separate the groups, and test names say what is expected.
- A comment is only for a quirk of outside software, such as jsdom or Next.js, for a link or a decision record that explains a constraint, or for a tool directive such as `eslint-disable`.

The rule is in [testing.md](../.claude/rules/testing.md), under "Test Structure & Style".

## Consequences

- Test files look mixed until the old ones are changed.
- Only the reviewer notices a new comment here, because no check looks for one.
