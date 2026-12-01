# The input autocompletes like zsh

## Status

Accepted on 24 April 2026.

## Context

The `4e39294` commit ("Added ZSH style autocomplete and self hosting fonts") rewrote the autocomplete in `components/terminal/TerminalInput.tsx`. No reason was recorded in the commit or the code.

## Alternatives

**Plain Tab completion.** The prior state. Tab cycled through the matching command names in place, each press replacing the input with the next match. The commit replaced it.

No other option is recorded in the commit or the code.

## Decision

Matches come from `getMatchingCommands` in `lib/commands.ts`. The input behaves as follows:

- **Ghost text.** The rest of the first match shows inline, in `text-mb-overlay1`, after the typed text. It shows only for a lowercase single-word input, while the cursor is at the end and the menu is closed.
- **Tab.** One match completes the input. Several matches open a menu, and further Tab presses move through it (Shift+Tab goes backward).
- **Right Arrow.** Accepts the ghost text when the cursor is at the end of the input.
- **Escape.** Dismisses the menu.
- **Up and Down.** Walk the command history. While the menu is open they move the highlight instead, wrapping at either end.
- **Enter.** While the menu is open, Enter puts the highlighted command in the input and closes the menu without running it.
- **Ctrl+L and Ctrl+C.** Ctrl+L clears the screen through `onClear`, and Ctrl+C clears the input. Both existed before this commit, which made both also close the menu.

Command interception for `clear` and `history` stays in `Terminal.tsx` ([0002](0002-the-site-is-a-terminal-with-a-command-registry.md)). The behavior is covered by `__tests__/components/terminal/TerminalInput.test.tsx`.

## Consequences

- The input is sized in `ch` so the ghost text sits flush after the typed characters, which works only in a monospace font. See [0009](0009-self-hosted-jetbrains-mono.md).
- A new command shows up in autocomplete as soon as it is registered, because matching reads the registry.
- [architecture.md](../.claude/rules/architecture.md) lists the same key behavior for `TerminalInput`. Keep the two in step when a key changes.
