# JetBrains Mono is self-hosted

## Status

Accepted on 24 April 2026.

## Context

The site used `JetBrains_Mono` from `next/font/google` with the `latin` subset. The SIPESDEV ASCII banner is drawn with Unicode block and box-drawing characters. The comment in `app/layout.tsx` gives the reason for the change: "The Google Fonts subset ships only Latin glyphs, causing those box chars to fall back to a different font with mismatched widths and breaking the banner alignment." The `4e39294` commit ("Added ZSH style autocomplete and self hosting fonts") replaced the Google font.

## Alternatives

**`next/font/google` with the Latin subset.** The prior state. It lacks the block elements (U+2580 to U+259F) and box-drawing characters (U+2500 to U+257F), so the banner falls back to another font.

No other option is recorded in the commit or the code.

## Decision

`app/layout.tsx` loads the font with `next/font/local`:

- Source `app/fonts/JetBrainsMono-Regular.woff2`.
- `variable: "--font-jetbrains"`, applied as a class on `<html>` so the variable resolves at `:root`, where `--font-mono` in the `@theme inline` block of `app/globals.css` references it.
- `display: "swap"`.

The font is under the SIL Open Font License 1.1. The license text is `app/fonts/OFL.txt`, and the README credits JetBrains. The rule [styling.md](../.claude/rules/styling.md) says the whole site uses this font and never a sans-serif or serif one.

## Consequences

- Only the regular weight is shipped.
- The same commit set the banner's mobile size to `text-[0.375rem]` in `components/output/WelcomeBanner.tsx`. No reason for the change from `text-[0.6rem]` was recorded in the commit or the code. A comment added to `e2e/banner-visibility.spec.ts` in the same commit puts the banner at about 352px against a 358px budget on an iPhone 13, but its figures (0.6em per glyph, 5.77px per character) fit a 9.6px (`0.6rem`) font, not the 6px of `text-[0.375rem]`, so it does not explain the new size.
- The autocomplete ghost text in [0010](0010-zsh-style-autocomplete.md) relies on `1ch` equalling one glyph. That holds only while this monospace font is loaded.
- Replacing the font file means rechecking the banner and the ghost text.
