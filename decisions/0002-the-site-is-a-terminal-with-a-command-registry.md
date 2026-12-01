# The site is one terminal with a command registry

## Status

Accepted on 7 April 2026.

## Context

The first real commit (`2465ea5`) replaced the scaffold home page with a terminal emulator. No reason for the terminal format was recorded in the commit or the code. The architecture and command rules describe what it is ([architecture.md](../.claude/rules/architecture.md), [commands.md](../.claude/rules/commands.md)).

## Alternatives

**Keep the create-next-app starter page.** The state before `2465ea5`: the scaffold's default Next.js welcome page, which `2465ea5` replaced with `<Terminal />`. No other layout is documented as considered.

## Decision

`app/page.tsx` renders a single `<Terminal />` (`components/terminal/Terminal.tsx`). Commands live in a registry:

- `lib/commands.ts` holds a map and exports `registerCommand`, `executeCommand`, `getCommandNames`, `getMatchingCommands` and `getCommands`.
- `lib/registerCommands.tsx` calls `registerCommand` for every command. Importing it is the side effect that fills the registry.
- Commands with complex output return a component from `components/output/`.

`clear` and `history` are the exception. `Terminal.tsx` intercepts them before the registry, because they need the component's state. They are registered only so `help` lists them, and their `execute` returns `null`.

## Consequences

- A new command is one `registerCommand` call, plus an output component if the output is more than text.
- Do not put logic in the `execute` of `clear` or `history`. It is never called.
- Tests that run commands must import `@/lib/registerCommands`, or the registry is empty ([0003](0003-vitest-and-testing-library-on-jsdom.md)).
- Autocomplete reads the same registry through `getMatchingCommands` ([0010](0010-zsh-style-autocomplete.md)).
- Beyond home, only the blog routes exist ([0012](0012-blog-in-the-terminal-and-on-static-pages.md)). Other routes need a reason.
