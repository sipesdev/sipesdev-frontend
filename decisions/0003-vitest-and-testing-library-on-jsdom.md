# Unit and component tests run on Vitest and Testing Library with jsdom

## Status

Accepted on 7 April 2026.

## Context

The first real commit (`2465ea5`) added `vitest.config.mts` and the first tests under `__tests__/`. No reason for choosing Vitest was recorded in the commit or the code. The conventions are written down in [testing.md](../.claude/rules/testing.md).

## Alternatives

None are documented. The scaffold had no test runner.

## Decision

`vitest.config.mts` sets:

- `environment: "jsdom"`.
- `globals: true`, so `describe`, `it`, `expect` and `vi` need no imports.
- `setupFiles: ["./__tests__/setup.ts"]`, which loads the `@testing-library/jest-dom` matchers.
- `css: false`, so stylesheets are not processed.
- `include: ["**/*.{test,spec}.{ts,tsx}"]`. `dae7489` (13 April 2026) later added an `exclude` that lists `**/node_modules/**` and `**/e2e/**`, so Playwright specs stay out of Vitest ([0008](0008-playwright-only-for-mobile-viewport-regressions.md)).

Tests live under `__tests__/` and mirror the source tree. They use React Testing Library and `userEvent`, and they run against the real command registry rather than a mock.

## Consequences

- Assert behavior and DOM structure. Never assert class names or computed styles in Vitest, because CSS is off and the result would not mean anything.
- Layout bugs that jsdom cannot reproduce are covered by Playwright, the one place class assertions are acceptable ([0008](0008-playwright-only-for-mobile-viewport-regressions.md)).
- A test that needs commands imports `@/lib/registerCommands` or renders `<Terminal />`, which imports it ([0002](0002-the-site-is-a-terminal-with-a-command-registry.md)).
- jsdom lacks `scrollIntoView` and `next/image` needs a stub, so the terminal tests polyfill and mock them.
