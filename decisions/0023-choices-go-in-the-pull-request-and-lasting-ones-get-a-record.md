# Choices go in the pull request, and lasting ones get a record

## Status

Accepted on 28 December 2026.
Supersedes part of [0017](0017-decisions-are-recorded-as-numbered-records.md).

## Context

Under [0017](0017-decisions-are-recorded-as-numbered-records.md), every decision by the owner or Claude gets a numbered record. The owner's standard is that every choice is listed in the pull request and in the commit body with what, why and evidence, and that a choice someone may reopen later also gets a record. On 28 December 2026 the owner asked for this repository to follow it, naming "the decision framework and comment rules".

## Alternatives

**No change.** A record for every decision. It lost because the owner asked for the current standard here.

## Decision

- List every choice under `## Decisions` in the pull request and in the commit body: what, why and evidence.
- A choice that someone may reopen later also gets a record in `decisions/`, written to the convention in [README.md](README.md) and linked from the rule it shapes.
- `.github/pull_request_template.md` holds the headings `## Why`, `## What changed`, `## Decisions` and `## Verification`.

This replaces the requirement in 0017 that every decision gets a record. The rest of 0017 stands. The rule is in [workflow.md](../.claude/rules/workflow.md), under "Decisions".

## Consequences

- The index no longer lists every choice. The others are in the pull requests and commit bodies.
- Whoever makes a choice judges whether someone may reopen it.
- Pull request and commit bodies are public, so nothing private goes into them.
