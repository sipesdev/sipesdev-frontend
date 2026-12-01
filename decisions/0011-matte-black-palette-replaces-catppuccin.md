# One matte-black palette replaces Catppuccin Mocha

## Status

Accepted on 6 July 2026.

## Context

The site used the full Catppuccin Mocha palette as `--color-ctp-*` tokens in `app/globals.css`. The `2ceb766` commit ("Added blog and changed theme to matte-black") replaced it. No reason was recorded in the commit or the code.

## Alternatives

**Keep Catppuccin Mocha.** The prior state: 26 `--color-ctp-*` tokens (for example `ctp-mauve` on the banner, `ctp-green` on the prompt and `ctp-lavender` on link hover). It was removed in full.

No other option is recorded in the commit or the code.

## Decision

All colors are semantic `--color-mb-*` tokens in the `@theme inline` block of `app/globals.css`, one grey ramp plus a few accents. Pinned values:

| Token | Value | Role |
|---|---|---|
| `mb-bg` | `#121212` | page background |
| `mb-text` | `#bebebe` | body text |
| `mb-bright` | `#eaeaea` | emphasized text |
| `mb-accent` | `#e68e0d` | orange: headings, prompt, success |
| `mb-accent2` | `#f59e0b` | lighter orange: labels, highlights |
| `mb-blue` | `#7aa2f7` | links |
| `mb-blue-bright` | `#a9c1ff` | link hover |
| `mb-danger` | `#b91c1c` | errors |

`mb-bar`, the surface, overlay and subtext greys and `mb-magenta` complete the set in the same file. `mb-accent` took over the roles of `ctp-mauve` and `ctp-green`, which is why the prompt user and host and the `help` hint are orange.

Components use Tailwind classes with the `mb-` prefix and never hex values. [styling.md](../.claude/rules/styling.md) holds the full role table.

## Consequences

- No component or style sets a hex color outside `app/globals.css`; `git grep` over `app`, `components` and `lib` found none on 30 November 2026. Post text may quote hex values as prose.
- A new color is a new token in the `@theme inline` block, kept on the grey ramp or among the established accents. Colors from other palettes are not added.
- `e2e/banner-visibility.spec.ts` selects the terminal root by `bg-mb-bg`, so renaming that token breaks the spec.
