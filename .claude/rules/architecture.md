# Architecture Rules

## Project Overview

This is a static-export Next.js 16 application with React 19 that renders a terminal-style personal portfolio on its home page, plus static blog pages.

## Static Export

- `next.config.ts` sets `output: "export"`, producing fully static HTML/CSS/JS. See [decision 0001](../../decisions/0001-static-export-with-no-server-runtime.md).
- `next build` outputs to the `out/` directory. No Node.js server is needed at runtime.
- **No API routes.** Do not create files under `app/api/`.
- **No server-side data fetching.** Do not use `getServerSideProps`, `getStaticProps`, or server actions.
- **Build-time static generation is fine** (and is how the blog works): `generateStaticParams` enumerates post slugs and `generateMetadata` emits per-page `<head>` tags at `next build`. This runs once during export and bakes the result into static HTML — it is not runtime data fetching.
- **Markdown bodies are compiled by a pre-hook**, not loaded by a bundler rule. `scripts/generate-blog-content.mjs` turns every `content/blog/*.md` into the gitignored `lib/generated/blog-content.ts` (the `POST_BODIES` map). The `predev`, `prebuild`, `pretypecheck`, `pretest` and `pretest:run` npm hooks run it, and `lib/blog.ts` imports the result. Nothing reads `.md` files at request time, and `next.config.ts` has no `.md` loader rule. See [decision 0013](../../decisions/0013-markdown-bodies-compiled-by-a-pre-hook.md).
- `next/image` requires `unoptimized: true` (already configured) because the image optimization API is unavailable in static export.
- `trailingSlash: false` is set in `next.config.ts`.
- **Cloudflare serves the export.** `wrangler.toml` points the static assets `directory` at `./out`, and Cloudflare Workers Builds builds every push to `main`, so merging to `main` publishes the site. See [decision 0005](../../decisions/0005-cloudflare-serves-the-static-export.md).
- **GitHub Actions checks every pull request** (`.github/workflows/checks.yml`). CI and Cloudflare both take the Node version from `.nvmrc`. See [decision 0021](../../decisions/0021-github-actions-gates-main.md).

## Page Structure

- **Home**: `app/page.tsx` renders `<Terminal />`, the site's front door. See [decision 0002](../../decisions/0002-the-site-is-a-terminal-with-a-command-registry.md).
- **Layout**: `app/layout.tsx` loads JetBrains Mono font, applies global CSS, and sets site-wide metadata (`metadataBase`, default Open Graph).
- **Blog routes** (added so posts have shareable, search-indexable URLs):
  - `app/blog/page.tsx` — the blog index at `/blog`.
  - `app/blog/[slug]/page.tsx` — one statically pre-rendered article per post, via `generateStaticParams` + `generateMetadata`. These are the canonical, crawlable URLs a post is shared by.
  - `app/sitemap.ts` and `app/robots.ts` emit a static `sitemap.xml` / `robots.txt` covering the home and blog URLs.
- Beyond the home terminal and the blog routes above, do not add further routes without cause. The blog pages are the intentional exception to the original terminal-only single-page design. See [decision 0012](../../decisions/0012-blog-in-the-terminal-and-on-static-pages.md).

## Component Architecture

### Terminal Components (`components/terminal/`)

| Component          | Client? | Purpose                                          |
|--------------------|---------|--------------------------------------------------|
| `Terminal`         | Yes     | Root component. Manages history state, command processing, and input focus. |
| `TerminalInput`    | Yes     | Controlled input with ZSH-style autocomplete (inline ghost text + Tab-triggered menu), arrow-key command-history navigation, Right Arrow to accept ghost, Escape to dismiss menu, and Ctrl+L / Ctrl+C. |
| `TerminalHistory`  | No      | Renders the list of `HistoryEntry` objects.       |
| `TerminalOutput`   | No      | Renders a single history entry (prompt + output). |
| `PromptPrefix`     | No      | Renders the `michael@sipes.dev:~$` prompt string. |

### Output Components (`components/output/`)

| Component          | Client? | Purpose                                          |
|--------------------|---------|--------------------------------------------------|
| `WelcomeBanner`    | Yes     | ASCII art banner with suggestion buttons. Uses `onCommand` callback. |
| `AboutOutput`      | No      | Bio, profile image, and links.                   |
| `HelpOutput`       | No      | Lists all registered commands from the registry. |
| `ProjectsOutput`   | No      | Displays project cards from constants.            |
| `SkillsOutput`     | No      | Displays categorized skill badges.                |
| `ContactOutput`    | No      | Shows contact links (email, GitHub, LinkedIn).    |
| `BlogOutput`       | No      | Lists all posts (`blog`).                         |
| `BlogPostOutput`   | No      | Renders one post inline (`blog <slug>`).          |
| `PostBody`         | No      | Shared react-markdown renderer used by `BlogPostOutput` and the `/blog/<slug>` page. |

### Blog Components (`components/blog/`)

| Component          | Client? | Purpose                                          |
|--------------------|---------|--------------------------------------------------|
| `CopyLinkButton`   | Yes     | Copies a post URL to the clipboard.               |

## `"use client"` Directive

- Only add `"use client"` to components that use React hooks (`useState`, `useEffect`, `useRef`, `useCallback`, etc.) or browser-only APIs.
- Components that only receive props and render JSX do **not** need `"use client"`.
- Currently client components: `Terminal`, `TerminalInput`, `WelcomeBanner`, `CopyLinkButton`.

## Module Organization

| Path               | Purpose                                         |
|--------------------|-------------------------------------------------|
| `app/`             | Next.js App Router pages and layout.            |
| `components/terminal/` | Core terminal UI components.               |
| `components/output/`   | Command output display components.          |
| `components/blog/` | Blog-page-only client components (`CopyLinkButton`). |
| `lib/commands.ts`  | Command registry (register, execute, query).     |
| `lib/registerCommands.tsx` | Registers all commands (side-effect import). |
| `lib/constants.ts` | Static data: USER, LINKS, PROJECTS, SKILLS, etc. |
| `lib/blog.ts`      | `POSTS` metadata array, `getPost()` and `formatDate()`. |
| `lib/generated/`   | Gitignored output of `scripts/generate-blog-content.mjs`. Never edit it. |
| `lib/types.ts`     | TypeScript interfaces: Command, HistoryEntry, Project, Post. |
| `content/blog/`    | Post bodies as `<slug>.md` files, the source of truth. |
| `public/blog/<slug>/` | Post images, referenced as `/blog/<slug>/*.jpg`. |
| `scripts/`         | Build-time scripts (`generate-blog-content.mjs`). |
| `lint/`            | `no-comments.mjs`, the `local/no-comments` ESLint rule. `eslint.config.mjs` registers it and lists the software names. |
| `app/fonts/`       | Self-hosted JetBrains Mono and its license.      |
| `e2e/`             | Playwright mobile-viewport specs.                |
| `decisions/`       | Numbered decision records, linked from the rules. |
| `__tests__/`       | Test files mirroring source structure.           |
| `.github/`         | The `Checks` workflow and the pull request template. |
| `.nvmrc`           | The Node version.                                |

## Path Alias

- `@/*` maps to the project root directory (configured in `tsconfig.json`).
- Use `@/components/...`, `@/lib/...`, etc. in all imports. Do not use relative paths that traverse above the current directory.

## TypeScript Configuration

- **Strict mode** is enabled.
- **JSX transform**: `react-jsx` (no need to import React in every file).
- **Module resolution**: `bundler`.
- **Target**: ES2017.

## Export Conventions

- **Pages and layouts** use `export default function`.
- **All other components** use named exports: `export function ComponentName`.
- **Do not use default exports** for components outside of `app/` pages/layouts.
- **Types and interfaces** use named exports from `lib/types.ts`.
- **Constants** use named `export const` from `lib/constants.ts`.
