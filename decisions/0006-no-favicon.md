# The site has no favicon

## Status

Accepted on 8 April 2026.

## Context

The create-next-app scaffold shipped `app/favicon.ico`, the default Next.js logo (`526fd9d`). `4a89324` (8 April 2026), titled "Remove default favicon logo", deleted it. No reason was recorded in the commit or the code.

## Alternatives

**Keep the default Next.js favicon.** The state before `4a89324`. The commit subject calls it the default logo and removes it.

## Decision

`app/` has no `favicon.ico` and no `icon` or `apple-icon` file, and `app/layout.tsx` sets no icon metadata. Nothing replaced the default.

## Consequences

- Browsers show their generic icon for the site and request `/favicon.ico` without finding one.
- Adding an icon later is a new decision. Record what it looks like and why before adding the file.
