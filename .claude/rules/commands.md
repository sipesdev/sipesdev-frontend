---
paths:
  - "lib/commands.ts"
  - "lib/registerCommands.tsx"
  - "lib/types.ts"
  - "components/terminal/**"
  - "components/output/**"
---

# Command System Rules

## Architecture Overview

The terminal command system consists of three parts:

1. **Registry** (`lib/commands.ts`) -- A `Map<string, Command>` with functions to register, execute, and query commands.
2. **Registration** (`lib/registerCommands.tsx`) -- Side-effect module that calls `registerCommand()` for every available command.
3. **Output components** (`components/output/`) -- Dedicated React components for commands with complex JSX output.

The home page is one `<Terminal />` driven by this registry. See [decision 0002](../../decisions/0002-the-site-is-a-terminal-with-a-command-registry.md).

## Registered Commands

`lib/registerCommands.tsx` registers 15 commands:

| Command    | Output                                                      |
|------------|-------------------------------------------------------------|
| `help`     | `HelpOutput`, listing every registered command              |
| `about`    | `AboutOutput`                                               |
| `projects` | `ProjectsOutput`                                            |
| `blog`     | `BlogOutput` with no argument, `BlogPostOutput` with one    |
| `contact`  | `ContactOutput`                                             |
| `skills`   | `SkillsOutput`                                              |
| `github`   | Short inline JSX: profile link and badges                   |
| `banner`   | `WelcomeBanner`                                             |
| `echo`     | The arguments joined by spaces                              |
| `whoami`   | `michael`                                                   |
| `date`     | `new Date().toString()`                                     |
| `ls`       | Short inline JSX: the section names                         |
| `sudo`     | Short inline JSX: an error-colored joke line               |
| `clear`    | Special-cased in `Terminal.tsx` (see below)                 |
| `history`  | Special-cased in `Terminal.tsx` (see below)                 |

`blog` declares `usage: "blog [slug]"`. `blog` lists the posts, and `blog <slug>` renders that post inline through `BlogPostOutput`, which shows an error line for an unknown slug. The same posts are also served as static `/blog/<slug>` pages. See [decision 0012](../../decisions/0012-blog-in-the-terminal-and-on-static-pages.md).

Autocomplete in `TerminalInput` reads command names from the registry through `getMatchingCommands`. See [decision 0010](../../decisions/0010-zsh-style-autocomplete.md).

## Command Interface

Defined in `lib/types.ts`:

```ts
interface Command {
  name: string;          // Lowercase command name (used as the registry key)
  description: string;   // Short description shown in help output
  usage?: string;        // Optional usage string (e.g., "echo <text>")
  execute: (args: string[]) => ReactNode;  // Returns JSX or a string
}
```

## Adding a New Command

1. **Register the command** in `lib/registerCommands.tsx` by calling `registerCommand()` with a `Command` object.
2. **For simple output** (plain text), return a string directly from `execute`:
   ```tsx
   registerCommand({
     name: "whoami",
     description: "Print current user",
     execute: () => "michael",
   });
   ```
3. **For complex output** (multi-line, styled, interactive), create a dedicated component in `components/output/` and return it from `execute`:
   ```tsx
   registerCommand({
     name: "about",
     description: "Learn about me",
     execute: () => <AboutOutput />,
   });
   ```
4. **Use named exports** for output components, not default exports.
5. **If the command accepts arguments**, declare `usage` and use the `args` parameter:
   ```tsx
   registerCommand({
     name: "echo",
     description: "Echo text back",
     usage: "echo <text>",
     execute: (args) => args.join(" ") || "",
   });
   ```

## Registry API

- `registerCommand(command: Command)` -- Adds a command. Name is lowercased as the key.
- `executeCommand(input: string)` -- Parses input, looks up command, calls `execute(args)`. Returns `"command not found: ..."` for unknown commands. Returns `null` for empty input.
- `getCommandNames()` -- Returns sorted array of all registered command names.
- `getMatchingCommands(partial: string)` -- Returns command names that start with the given prefix (used for tab completion).
- `getCommands()` -- Returns the full `Map<string, Command>` (used by `HelpOutput`).

## Special-Cased Commands

The following commands are **registered** in `lib/registerCommands.tsx` (so they appear in help output) but their `execute` functions are **never called**. Their behavior is handled directly in `Terminal.tsx`:

- **`clear`** -- Calls `setHistory([])` to wipe all terminal history.
- **`history`** -- Reads `commandHistoryRef.current` (a ref kept in sync with the `commandHistory` state) and formats it as numbered lines, or prints `No commands in history.` when empty.

Ctrl+L in `TerminalInput` does not go through `processCommand` or the registry. It calls the `onClear` prop, which `Terminal.tsx` wires to `handleClear`, and that also calls `setHistory([])`. Typing `clear` takes the `clear` branch in `processCommand`, which makes the same call inline.

Do not put meaningful logic in the `execute` function of these commands. Their registered `execute` returns `null` as a placeholder.

## Data & Constants

- Static data (user info, links, projects, skills, badges, ASCII banner) lives in `lib/constants.ts`.
- Output components import from `lib/constants.ts` for display data.
- When adding new commands that display static data, add the data to `lib/constants.ts` and import it in the component or registration.

## Naming Conventions

- Command names are lowercase, single words (e.g., `help`, `about`, `whoami`).
- Output component names follow the pattern `{CommandName}Output` (e.g., `HelpOutput`, `AboutOutput`, `ProjectsOutput`).
- Output component files match the component name (e.g., `components/output/HelpOutput.tsx`).
- The pattern is not universal. `github`, `ls` and `sudo` return short inline JSX from `lib/registerCommands.tsx` instead of a component, and `banner` returns `WelcomeBanner`, the same component `Terminal.tsx` renders on load. `BlogOutput` and `BlogPostOutput` follow the pattern for the `blog` command. New commands with complex output should use `{CommandName}Output`.
