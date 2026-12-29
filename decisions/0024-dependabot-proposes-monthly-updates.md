# Dependabot proposes dependency updates every month

## Status

Accepted on 28 December 2026.

## Context

On 28 December 2026 `npm audit` reported 25 known vulnerabilities, 3 of them critical (`next`, `vite` and `cross-spawn`), and every one had a fix. Nothing in the repository watched for them.

The site is a static export ([0001](0001-static-export-with-no-server-runtime.md)), so the server code in `next` does not run in production. The build, the dev server and the test tools do run on developer machines and in CI.

## Alternatives

**Fix once.** Clears what is known that day. The next advisory goes unnoticed until somebody runs `npm audit` by hand.

**Leave the dependencies alone.** The published site runs no server, but developer machines and CI would keep running the vulnerable code.

## Decision

On 28 December 2026 the owner chose to fix now and add Dependabot.

- `npm audit fix`, without `--force`, updated `package-lock.json` and left the ranges in `package.json` as they were. It ran with npm 11, the version CI uses, because `npm audit fix` in npm 10.9.8 crashed on the lock file as it was before the fix.
- `.github/dependabot.yml` checks `npm` and `github-actions` monthly and puts the updates of each in one group.
- For `npm` it ignores `version-update:semver-major`, so one major release cannot break the grouped pull request. This does not hold back security updates: Dependabot's [options reference](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference) says that `update-types` under `allow` affects only version updates, and Dependabot's source skips `update-types` under `ignore` too when it makes a security update.
- Dependabot alerts and security updates are repository settings on GitHub, not part of the file. They are turned on after this change lands.
- `next.config.ts` sets `agentRules: false` and `experimental.agentUpgrade: false`. `next dev` writes two blocks to `AGENTS.md`: `agentRules: false` stops the agent instructions, and `experimental.agentUpgrade: false` stops the upgrade instructions. The second also turns off the upgrade reminders of `next dev` and `next build`, which can stop a run by a coding agent. The repository's instructions live in `CLAUDE.md`, and Dependabot is what reports updates here.
- Merging Dependabot's pull requests is the owner's step.

## Consequences

- Version updates do not propose a new major of an npm package. Taking one is a change made by hand.
- Version updates cover the packages named in `package.json`. A package that only the lock file names moves when an update of another one needs it, or through a security update.
- The groups apply to version updates, so security updates are not grouped by them.
- One update that fails a check holds back the whole group until it is taken out or fixed.
