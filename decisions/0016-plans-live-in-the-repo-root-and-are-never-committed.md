# Plans live in the repo root and are never committed

## Status

Accepted on 28 July 2026. The `.gitignore` entries were added on 30 November 2026.

## Context

A plan presented only from the harness plan file under `~/.claude/plans/` was rejected. The owner said: "Output to root repo directory and delete old plans".

The original session is no longer on disk; the words and the date rest on Claude's project notes. The owner's words cover the repo root and deleting old plans. The `PLAN.md` name, the `.claude-plan/` folder and the `.gitignore` entries came with the plan that added these records, which the owner approved on 30 November 2026.

The repo is public ([0015](0015-changes-land-through-branches-and-pull-requests.md)), and a plan can hold working notes that do not belong in it.

## Alternatives

**Plans only under the home directory.** The state that was rejected. The owner wants the plan beside the code.

## Decision

- The plan is written to the repo root as `PLAN.md` or `<TOPIC>-PLAN.md`.
- Task briefs and reports for the tasks in a plan go to `.claude-plan/`.
- `.gitignore` lists `/PLAN.md`, `/*-PLAN.md` and `/.claude-plan/`, so none of it can be committed by accident.

## Consequences

- A plan is a working file. It is not documentation, and nothing links to it. A choice made in a plan that should outlast it gets a record ([0017](0017-decisions-are-recorded-as-numbered-records.md)).
- The `.gitignore` patterns are rooted to the repo root, so they do not ignore a file named like a plan inside a subfolder.
- Because plans are untracked, they do not survive a fresh clone.
