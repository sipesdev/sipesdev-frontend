// @vitest-environment node

import { RuleTester, type Rule } from "eslint";
import noComments from "@/lint/no-comments.mjs";

const OPTIONS = [{ software: ["iOS", "jsdom"], decisions: ["0011"] }];

function reportedAt(...lines: number[]) {
  return lines.map((line) => ({ messageId: "comment", line }));
}

const ruleTester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

ruleTester.run("no-comments", noComments as Rule.RuleModule, {
  valid: [
    {
      name: "allows an eslint directive",
      code: "// eslint-disable-next-line no-console -- why\nconsole.log(1);",
      options: OPTIONS,
    },
    {
      name: "allows a TypeScript directive",
      code: "// @ts-expect-error why\nconst a = b;",
      options: OPTIONS,
    },
    {
      name: "allows a Vitest directive",
      code: "// @vitest-environment node\nconst a = 1;",
      options: OPTIONS,
    },
    {
      name: "allows a Prettier directive",
      code: "// prettier-ignore\nconst a = [1,0];",
      options: OPTIONS,
    },
    {
      name: "allows a triple-slash reference",
      code: '/// <reference types="node" />\nconst a = 1;',
      options: OPTIONS,
    },
    {
      name: "allows a copyright header",
      code: "/* Copyright 2026 Michael Sipes */\nconst a = 1;",
      options: OPTIONS,
    },
    {
      name: "allows an SPDX license header",
      code: "// SPDX-License-Identifier: MIT\nconst a = 1;",
      options: OPTIONS,
    },
    {
      name: "allows a comment that holds a link",
      code: "// See https://example.com/a\nconst a = 1;",
      options: OPTIONS,
    },
    {
      name: "allows a comment that cites a listed decision by number",
      code: "// Kept on (decision 0011).\nconst a = 1;",
      options: OPTIONS,
    },
    {
      name: "allows a comment that cites a listed decision by path",
      code: "// Kept on (decisions/0011-matte-black-palette-replaces-catppuccin.md).\nconst a = 1;",
      options: OPTIONS,
    },
    {
      name: "allows a quirk that opens with the software behind it",
      code: "// iOS: needs the attribute.\nconst a = 1;",
      options: OPTIONS,
    },
    {
      name: "allows both lines of a quirk whose first line opens with the software",
      code: "// jsdom: does not play video, so play\n// is replaced with a stub.\nconst a = 1;",
      options: OPTIONS,
    },
    {
      name: "ignores comment marks in a string",
      code: 'const a = "// a";',
      options: OPTIONS,
    },
    {
      name: "ignores comment marks in a template literal",
      code: "const a = `// b ${1} /* c */`;",
      options: OPTIONS,
    },
    {
      name: "ignores comment marks in a regular expression",
      code: "const a = /[//] d/;",
      options: OPTIONS,
    },
    {
      name: "ignores comment marks in JSX text",
      code: "const a = <p>// e</p>;",
      options: OPTIONS,
    },
    {
      name: "allows a copyright header in a starred block",
      code: "/**\n * Copyright 2026 Michael Sipes\n */\nconst a = 1;",
      options: OPTIONS,
    },
    {
      name: "allows an SPDX license header in a starred block",
      code: "/*\n * SPDX-License-Identifier: MIT\n */\nconst a = 1;",
      options: OPTIONS,
    },
    {
      name: "allows a quirk in a one-line starred block",
      code: "/** iOS: needs the attribute. */\nconst a = 1;",
      options: OPTIONS,
    },
    {
      name: "allows a quirk that opens a multi-line starred block",
      code: "/**\n * iOS: needs the attribute\n * on inline video.\n */\nconst a = 1;",
      options: OPTIONS,
    },
    {
      name: "allows a decision citation written in another case",
      code: "// Decision 0011 keeps this on.\nconst a = 1;",
      options: OPTIONS,
    },
  ],
  invalid: [
    {
      name: "reports a plain line comment",
      code: "const a = 1;\n// The width.\nconst b = 2;",
      options: OPTIONS,
      errors: reportedAt(2),
    },
    {
      name: "reports a two-line run once, at its first line",
      code: "const a = 1;\n// The width of the card,\n// without its border.\nconst b = 2;",
      options: OPTIONS,
      errors: reportedAt(2),
    },
    {
      name: "reports a JSDoc block once, at its first line",
      code: "const a = 1;\n/**\n * The width of the card.\n */\nconst b = 2;",
      options: OPTIONS,
      errors: reportedAt(2),
    },
    {
      name: "reports a JSX comment",
      code: "const a = (\n  <p>\n    {/* The width. */}\n  </p>\n);",
      options: OPTIONS,
      errors: reportedAt(3),
    },
    {
      name: "reports a divider line",
      code: "const a = 1;\n// ---------------------------------------------------------------------------\nconst b = 2;",
      options: OPTIONS,
      errors: reportedAt(2),
    },
    {
      name: "reports a decision number that has no record",
      code: "// Kept on (decision 9999).\nconst a = 1;",
      options: OPTIONS,
      errors: reportedAt(1),
    },
    {
      name: "reports a decision path that has no record",
      code: "// Kept on (decisions/9999-no-such-record.md).\nconst a = 1;",
      options: OPTIONS,
      errors: reportedAt(1),
    },
    {
      name: "reports a comment that names the software only mid-sentence",
      code: "// Wait, because iOS is slow.\nconst a = 1;",
      options: OPTIONS,
      errors: reportedAt(1),
    },
    {
      name: "reports a comment that opens with the software but no colon",
      code: "// iOS is slow.\nconst a = 1;",
      options: OPTIONS,
      errors: reportedAt(1),
    },
    {
      name: "reports a quirk whose software name is written in another case",
      code: "// JSDOM: has no layout.\nconst a = 1;",
      options: OPTIONS,
      errors: reportedAt(1),
    },
    {
      name: "reports a sentence whose first word is a software name in another case",
      code: "// Next: update the history list.\nconst a = 1;",
      options: [{ software: ["next"], decisions: [] }],
      errors: reportedAt(1),
    },
    {
      name: "reports a comment that says copyright but does not open with it",
      code: "// The footer's copyright line.\nconst a = 1;",
      options: OPTIONS,
      errors: reportedAt(1),
    },
    {
      name: "reports a comment that mentions a directive but does not open with it",
      code: "// Needs no eslint-disable here.\nconst a = 1;",
      options: OPTIONS,
      errors: reportedAt(1),
    },
    {
      name: "reports plain text on the line after a directive, at its own line",
      code: "// @vitest-environment node\n// The width.\nconst a = 1;",
      options: OPTIONS,
      errors: reportedAt(2),
    },
    {
      name: "reports plain text above a quirk, even when the quirk cites a decision",
      code: "// The width.\n// iOS: needs the attribute (decision 0011).\nconst a = 1;",
      options: OPTIONS,
      errors: reportedAt(1),
    },
    {
      name: "reports plain text above a directive, even when the directive holds a link",
      code: "// The width.\n// eslint-disable-next-line no-console -- https://example.com/a\nconsole.log(1);",
      options: OPTIONS,
      errors: reportedAt(1),
    },
    {
      name: "reports plain text that a blank line separates from a quirk",
      code: "// iOS: needs the attribute.\n\n// The width.\nconst a = 1;",
      options: OPTIONS,
      errors: reportedAt(3),
    },
    {
      name: "reports plain text on the line after a quirk that trails code",
      code: "const a = 1; // iOS: needs the attribute.\n// The width.\nconst b = 2;",
      options: OPTIONS,
      errors: reportedAt(2),
    },
    {
      name: "reports trailing comments on adjacent lines one by one",
      code: "const a = 1; // The width.\nconst b = 2; // The height.",
      options: OPTIONS,
      errors: reportedAt(1, 2),
    },
    {
      name: "reports a starred block that mentions copyright only after its opening",
      code: "/**\n * The footer.\n * Copyright stays at the bottom.\n */\nconst a = 1;",
      options: OPTIONS,
      errors: reportedAt(1),
    },
    {
      name: "reports a capitalized citation of a decision that has no record",
      code: "// Decision 9999 keeps this on.\nconst a = 1;",
      options: OPTIONS,
      errors: reportedAt(1),
    },
  ],
});
