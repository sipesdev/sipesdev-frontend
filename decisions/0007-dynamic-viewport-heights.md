# Full-height containers use dynamic viewport height

## Status

Accepted on 13 April 2026.

## Context

The terminal root was `h-screen`. On mobile browsers `100vh` is the large viewport, the one with the URL bar collapsed, so the container is taller than the visible area while the URL bar shows. The browser compensates by scrolling the document body, which pushes content at the top of the page above the viewport. `app/globals.css` sets `overflow: hidden` on `body`, so the user cannot scroll back up and the ASCII banner is cut off. The `dae7489` commit ("Fixed banner overflow and added Playwright tests") fixed this and wrote the rationale into [styling.md](../.claude/rules/styling.md) under "Viewport Heights".

## Alternatives

**Keep `h-screen` / `100vh`.** The state before the change. It produced the clipped banner on real phones.

No other option is recorded in the commit or the code.

## Decision

Full-viewport containers use `h-dvh` or `min-h-dvh`. `h-screen` and `min-h-screen` are not used. `dvh` follows the visible viewport as browser chrome expands and collapses, and the rule states it is Baseline Widely Available, so no fallback is written.

`body` already had `overflow: hidden` in `app/globals.css` and keeps it. No reason for that setting was recorded in the commit or the code. As a result, any page whose content must scroll provides its own scroll container, an `h-dvh overflow-y-auto` wrapper. On 30 November 2026 three places do this:

- `components/terminal/Terminal.tsx`, the terminal root.
- `app/blog/page.tsx`, the blog index.
- `app/blog/[slug]/page.tsx`, the article page.

The same commit shrank the banner on narrow screens (`text-[0.6rem] sm:text-sm`, later `text-[0.375rem]`, see [0009](0009-self-hosted-jetbrains-mono.md)). The `<pre>` in `components/output/WelcomeBanner.tsx` already had `overflow-x-auto` and keeps it.

The guard is `e2e/banner-visibility.spec.ts`, which asserts the terminal root has the `h-dvh` class and not `h-screen` (see [0008](0008-playwright-only-for-mobile-viewport-regressions.md)).

## Consequences

- A new full-height page needs its own `h-dvh overflow-y-auto` wrapper, or its content will be unreachable.
- Chromium emulation flattens `100vh` to the window height, so the real bug cannot be reproduced in CI. The class assertion is the only automated guard. The spec points to a real-device workflow for the rest.
- [styling.md](../.claude/rules/styling.md) is the working rule. This record holds the reason.
