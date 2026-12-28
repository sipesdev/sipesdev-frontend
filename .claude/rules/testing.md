---
paths:
  - "__tests__/**"
  - "e2e/**"
  - "vitest.config.mts"
  - "playwright.config.ts"
---

# Testing Rules

## Framework & Environment

- **Test runner**: Vitest 4 with `jsdom` environment. Why: [0003](../../decisions/0003-vitest-and-testing-library-on-jsdom.md).
- **Globals enabled**: `describe`, `it`, `expect`, `vi`, `beforeAll`, `beforeEach`, `afterAll`, `afterEach` are available without imports.
- **Assertion matchers**: `@testing-library/jest-dom` matchers (e.g., `toBeInTheDocument`, `toHaveTextContent`, `toHaveFocus`) are globally available via the setup file at `__tests__/setup.ts`. Do not import them in individual test files.
- **Component rendering**: Use `@testing-library/react` (`render`, `screen`, `waitFor`, `within`).
- **User interactions**: Use `@testing-library/user-event` (`userEvent.setup()`) for simulating clicks, typing, and keyboard events. Prefer `userEvent` over `fireEvent` for realistic interaction simulation.
- **CSS is disabled**: `css: false` in vitest config. Do not write assertions against computed styles or CSS class presence for visual correctness. Assert behavior and DOM structure instead.

## File Organization

- All tests live in `__tests__/` at the project root, mirroring the source directory structure:
  - `__tests__/components/terminal/Terminal.test.tsx` tests `components/terminal/Terminal.tsx`
  - `__tests__/lib/commands.test.ts` tests `lib/commands.ts`
  - `__tests__/components/output/outputs.test.tsx` tests output components
- `__tests__/lib/blog-command.test.tsx` and `__tests__/components/terminal/TerminalInteraction.test.tsx` are exceptions. The first tests the `blog` command through the real registry, and the second runs multi-step flows on the full `<Terminal />`, so neither mirrors a single source file.
- Test files use the `.test.ts` extension for pure logic and `.test.tsx` for anything rendering JSX.
- The setup file at `__tests__/setup.ts` imports `@testing-library/jest-dom` and is loaded automatically by vitest.

## Running Tests

- Run tests through the npm scripts. The `pretest` and `pretest:run` hooks run `npm run generate:blog`, which compiles `content/blog/*.md` into the gitignored `lib/generated/blog-content.ts` that `lib/blog.ts` imports. Calling `vitest` directly skips the hook and fails on a fresh checkout until the file exists. Why: [0013](../../decisions/0013-markdown-bodies-compiled-by-a-pre-hook.md).
- `npm run test` -- watch mode (`vitest`), after the hook.
- `npm run test:run` -- execute all tests once (`vitest run`), after the hook.

## Command Registry in Tests

- The command registry (`lib/commands.ts`) starts empty. Commands are registered as a side effect of importing `@/lib/registerCommands`.
- **Any test that needs the command registry populated** (e.g., testing `executeCommand`, testing `Terminal` rendering, testing output components via commands) **must** import `@/lib/registerCommands` at the top of the test file or ensure the component under test does so.
- The `Terminal` component imports `@/lib/registerCommands` internally, so integration tests rendering `<Terminal />` get the registry populated automatically.

## Mocking Conventions

- **`next/image`**: Must be mocked in any test that renders components using `<Image>`. Only `AboutOutput.tsx` uses it, so this applies to tests that render `AboutOutput` directly or through `<Terminal />` or the `about` command. Replace with a plain `<img>` forwarding props:
  ```ts
  vi.mock("next/image", () => ({
    __esModule: true,
    default: (props: Record<string, unknown>) => <img {...props} />,
  }));
  ```
- **`next/link`**: Blog tests (`BlogOutput.test.tsx`, `BlogPostOutput.test.tsx`, `blog-command.test.tsx`) mock it as a plain `<a href>` because there is no app-router context in jsdom. Any test that renders `BlogOutput` or `BlogPostOutput`, directly or through the `blog` command, needs the same mock:
  ```tsx
  import type { ReactNode } from "react";

  vi.mock("next/link", () => ({
    __esModule: true,
    default: ({ href, children }: { href: string; children: ReactNode }) => (
      <a href={href}>{children}</a>
    ),
  }));
  ```
- **`scrollIntoView`**: jsdom does not implement this. Polyfill it in `beforeAll` when testing the Terminal component:
  ```ts
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });
  ```
- Do not mock the command registry, `executeCommand`, or `registerCommand` unless explicitly testing in isolation. Prefer integration-style tests that exercise the real registry.

## Test Structure & Style

- Use `describe` blocks to group related tests by feature or scenario (e.g., "Terminal - initial render", "Terminal - command execution").
- Each `it` block tests exactly one behavior or assertion.
- Use descriptive test names that state what is being tested and the expected outcome: `it("executes 'whoami' and displays 'michael'", ...)`.
- Use helper functions (e.g., `renderTerminal()`, `getInput()`) to reduce duplication across tests within a file.
- Add no comments, header blocks or `// ---` dividers. The file path names the module under test, `describe` separates the groups, and the test name says what is expected. A comment is only for a quirk of outside software, such as jsdom or Next.js, for a link or a decision record that explains a constraint, or for a tool directive. Leave the comments in existing tests until you change those tests ([0020](../../decisions/0020-tests-carry-no-comments.md)).

## Path Aliases

- Use `@/*` path aliases in test imports, the same as in source code. The `vite-tsconfig-paths` plugin resolves them in the test environment.

## TypeScript Types in Tests

- `vitest/globals` and `@testing-library/jest-dom` types are declared in `tsconfig.json` under `compilerOptions.types`. No additional type imports needed for test globals.

## Playwright (mobile-viewport regression only)

Playwright lives in `e2e/` and is scoped narrowly: catching layout bugs that jsdom cannot reproduce. Why: [0008](../../decisions/0008-playwright-only-for-mobile-viewport-regressions.md). **Do not migrate existing Vitest tests to Playwright**. Vitest + RTL remains the primary runner for unit and component tests.

- **Config**: `playwright.config.ts` at the project root. `webServer` auto-boots `npm run dev` and reuses an existing dev server locally.
- **Projects**: `Pixel 7` (Chromium mobile) and `iPhone 13` (WebKit mobile). No desktop projects — regressions at desktop sizes belong in Vitest.
- **Specs**: `e2e/*.spec.ts`. The Vitest `exclude` pattern in `vitest.config.mts` keeps `e2e/**` out of the Vitest runner.
- **Running**:
  - `npm run test:e2e` -- headless across all projects.
  - `npm run test:e2e:ui` -- Playwright UI mode for iterating on a failing spec.
  - First-time setup requires browsers: `npx playwright install chromium webkit`.
- **CSS class assertions are acceptable in Playwright** when the behavior cannot be captured another way (e.g., Chromium emulation flattens `100vh === innerHeight`, so the mobile URL-bar viewport bug is only testable via class check). The `css: false` / no-class-assertions rule above applies to Vitest/jsdom only, where computed styles are not resolved.
- **Real-device debugging**: `e2e/README.md` documents the Android + `adb reverse` + `brave://inspect` workflow for bugs that emulation cannot reproduce.
