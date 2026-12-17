# Playwright runs only mobile-viewport regression checks

## Status

Accepted on 13 April 2026.

## Context

The mobile URL-bar bug in [0007](0007-dynamic-viewport-heights.md) cannot be reproduced under jsdom, which has no layout engine. The `dae7489` commit added Playwright to catch layout bugs that need a real browser engine. Vitest with Testing Library stayed the primary runner (see [0003](0003-vitest-and-testing-library-on-jsdom.md)).

## Alternatives

**Move the unit and component tests to Playwright.** Not chosen. `e2e/README.md` says: "Do not migrate existing Vitest tests to Playwright". Vitest stays the home for logic and component behavior.

**Add desktop projects.** Not chosen. [testing.md](../.claude/rules/testing.md) says regressions at desktop sizes belong in Vitest.

No other option is recorded in the commit or the code.

## Decision

`playwright.config.ts` defines two projects and no others: `Pixel 7` (Chromium) and `iPhone 13` (WebKit). Specs live in `e2e/*.spec.ts`, and the Vitest `exclude` pattern in `vitest.config.mts` keeps them out of the Vitest run. The `webServer` entry runs `npm run dev` and reuses a running server outside CI (`reuseExistingServer: !process.env.CI`). `npm run test:e2e` runs it headless.

Emulation catches most viewport issues but not real URL-bar chrome, touch behavior or iOS quirks. `e2e/README.md` therefore documents a real-device workflow: run `npm run dev` on the desktop, pair an Android phone over wireless `adb`, run `adb reverse tcp:3000 tcp:3000`, open `http://localhost:3000` on the phone, and attach DevTools through `brave://inspect/#devices`.

On 30 November 2026 the only spec is `e2e/banner-visibility.spec.ts`. It checks that the banner's top edge is inside the viewport, that the terminal root uses `h-dvh` and not `h-screen`, and that the banner does not need horizontal scroll at mobile widths.

## Consequences

- CSS class assertions are allowed in Playwright specs when the behavior cannot be captured another way. Vitest keeps the opposite rule: CSS is off there, so tests assert behavior and DOM structure (see [testing.md](../.claude/rules/testing.md)).
- Browsers must be installed once with `npx playwright install chromium webkit`.
- A new Playwright spec needs a layout bug that jsdom cannot show. Anything else goes in Vitest.
- No reason was recorded in the commit or the code for choosing these two devices.
