# Posts use no em dashes and no stock AI phrasing

## Status

Accepted on 30 November 2026.
Amended by [0021](0021-github-actions-gates-main.md): a test that CI runs checks post bodies for em and en dashes in place of the `grep`. Stock phrasing still needs a read-through.

## Context

After the first post was published, the owner asked for a rewrite of it: "Replace the emdashes with commas and try to remove the AI writing style of 'It's not X or Y it's Z' language." The rewrite shipped as PR #1 (`720601d`, [0015](0015-changes-land-through-branches-and-pull-requests.md)).

The owner's words cover em dashes and the "It's not X or Y it's Z" pattern. The rest of the rule below (en dashes and ranges, the other listed phrases, the callout label form, and applying it to every post) was added by Claude the same day in its project notes, and is recorded here as Claude's decision.

## Alternatives

**Leave the first post as written.** The owner asked for the rewrite. No reason beyond the request was recorded.

## Decision

The rule covers every post, old and new.

- No em dashes. No en dashes used in their place. Ranges are written as words: "16 to 22".
- No stock phrasing: "It's not X, it's Y", "not just X but Y", "X rather than Y" as a dramatic reveal, "Here's the thing", "crucial", "delve", "landscape".
- A callout label in a blockquote is written `**LABEL:**`, with the colon inside the bold.

The method used on `content/blog/oculink-egpu.md`:

- Replace each dash with a comma by default, and with a colon or a sentence break where a comma would run on.
- Rewrite each not-X-but-Y sentence as the plain fact.
- Apply the same treatment to the post's `summary` in `lib/blog.ts`, since the list, the page and the Open Graph description all show it.

Before calling a post done, `grep -nP '[\x{2014}\x{2013}]' content/blog/<slug>.md` must print nothing. The step is in [workflow.md](../.claude/rules/workflow.md), under "Blog posts".

## Consequences

- No lint rule or test enforces this. The grep above is the only check, and it finds dashes but not the stock phrases, so those need a read-through.
- A new post is written to this rule from the start. An older post that breaks it is fixed under this record, not by a new decision.
- The same dash rule applies to new or changed lines in the repo's docs.
