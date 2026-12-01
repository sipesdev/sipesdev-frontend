# Local editor and Claude settings stay out of git

## Status

Accepted on 8 April 2026.

## Context

The first real commit (`2465ea5`) committed `.vscode/settings.json` and `.claude/settings.local.json`. Two commits removed them. `e255f1f` (7 April 2026) is titled "Remove local VSCode cache" and `047856d` (8 April 2026) is titled "Add CloudFlare wrangler file and remove local Claude settings". Both files are per-machine settings, and the subjects call them local. No other reason was recorded in the commits or the code.

## Alternatives

**Keep the files tracked.** The state after `2465ea5`. The commit subjects remove them for being local, so this was undone within a day.

## Decision

`.gitignore` has two sections for them:

- `# VS Code` ignores `.vscode/*`.
- `# Claude` ignores `.claude/settings.local.json`.

Neither file is tracked. Each commit above deleted its file from the index in the same commit that added the ignore entry.

## Consequences

- `.claude/rules/` and `.claude/` files other than `settings.local.json` stay tracked. The rule files are shared project documentation.
- Permission and tool settings that Claude Code writes locally never reach the public repository.
- Shared Claude settings would go in `.claude/settings.json`, which is not ignored. Shared VS Code settings would need a `!.vscode/<file>` exception, because `.vscode/*` ignores every file in that folder whatever its name. Either needs a new decision.
