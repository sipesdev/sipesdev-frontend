import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import noComments from "./lint/no-comments.mjs";

const { dependencies, devDependencies } = JSON.parse(
  readFileSync(join(import.meta.dirname, "package.json"), "utf8"),
);

const software = [
  "iOS",
  "Android",
  "Safari",
  "Chrome",
  "Chromium",
  "WebKit",
  "Firefox",
  "Next.js",
  "Node",
  "Playwright",
  "Testing Library",
  "Cloudflare",
  "GitHub Actions",
  "React",
  "Vitest",
  "ESLint",
  "TypeScript",
  "Tailwind",
  ...Object.keys({ ...dependencies, ...devDependencies }),
];

const decisions = readdirSync(join(import.meta.dirname, "decisions")).flatMap(
  (file) => file.match(/^\d{4}/) ?? [],
);

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    plugins: { local: { rules: { "no-comments": noComments } } },
    rules: { "local/no-comments": ["error", { software, decisions }] },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "test-results/**",
    "playwright-report/**",
    "lib/generated/**",
  ]),
]);

export default eslintConfig;
