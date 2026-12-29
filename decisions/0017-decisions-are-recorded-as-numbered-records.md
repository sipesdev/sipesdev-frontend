# Decisions are recorded as numbered records

## Status

Accepted on 30 November 2026.
Amended by [0023](0023-choices-go-in-the-pull-request-and-lasting-ones-get-a-record.md): every choice is listed in the pull request and the commit body, and one that someone may reopen later also gets a record.

## Context

The repo's rules describe how the code works, but the reasons for the choices were scattered across commit messages, rule files and the owner's remarks. The owner asked: "create a decisions folder that documents all decisions made throughout this project". They also asked to "keep track of all decisions made by myself and you".

## Alternatives

**Keep reasons in commit messages and rule files.** The state before this record. It lost because the owner asked for one folder that keeps track of all decisions made by the owner and Claude.

## Decision

`decisions/` holds one Markdown file per decision, named `NNNN-short-description.md`, with `decisions/README.md` as the convention and the index. The format is the one the owner uses for decision records in their other projects. It has the sections Status, Context, Alternatives, Decision and Consequences. This repo leaves out the formal declaration block that one of those projects carries.

Records 0001 to 0016 were reconstructed on 30 November 2026 from the git history, the code, the rule files and the owner's statements. Where no reason survived, the record says `No reason was recorded in the commit or the code.` and lists no invented alternative.

When the owner or Claude settles a decision, three things happen:

- It gets the next number and a record.
- It gets a row in the index in `decisions/README.md`.
- The rule it shapes links to it. The step is in [workflow.md](../.claude/rules/workflow.md), under "Decisions".

## Consequences

- A later record never rewrites an earlier one. It changes the status of the older record and links both ways.
- If the code and a record disagree, the code is right. Fix the record or write a new one.
- Small housekeeping, such as deleting stale build caches, does not get a record.
- The records are public with the repo, so they follow the same public-repo rules as the rest of it.
