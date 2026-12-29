// @vitest-environment node
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { KeepList, Source } from "@/scripts/check-comments.mts";
import { changedSources, git, newComments } from "@/scripts/check-comments.mts";

const KEEP: KeepList = { software: ["iOS", "jsdom", "next"], decisions: ["0007"] };

function file(
  text: string,
  path = "src/a.tsx",
  changed = text.split("\n").map((_, i) => i + 1),
): Source {
  return { path, text, changed: new Set(changed) };
}

function found(before: string, after: string): string[] {
  return newComments([file(before)], [file(after)], KEEP).map((c) => c.text);
}

describe("what counts as new", () => {
  it("reports the path, the line and the text of an added comment", () => {
    const head = file("const a = 1;\n\n// At most 3.\nconst b = 2;\n");

    expect(newComments([file("const a = 1;\n")], [head], KEEP)).toEqual([
      { path: "src/a.tsx", line: 3, text: "At most 3." },
    ]);
  });

  it("reports a comment in a new file", () => {
    expect(newComments([], [file("// The width.\nconst a = 1;\n")], KEEP)).toHaveLength(1);
  });

  it("leaves the comments that were there alone", () => {
    expect(found("// The width.\nconst a = 1;\n", "// The width.\nconst a = 2;\n")).toEqual([]);
  });

  it("follows a comment that moves to another file", () => {
    const base = [file("// The width.\nconst a = 1;\n"), file("", "src/b.ts")];
    const head = [file(""), file("  // The width.\n  const a = 1;\n", "src/b.ts")];

    expect(newComments(base, head, KEEP)).toEqual([]);
  });

  it("allows a comment to be wrapped again or to lose a sentence", () => {
    const before = "// The width of the line. It is in dp and\n// never changes.\nconst a = 1;\n";

    expect(found(before, "// The width of the\n// line. It is in dp and never changes.\nconst a = 1;\n")).toEqual([]);
    expect(found(before, "// The width of the line.\nconst a = 1;\n")).toEqual([]);
  });

  it("keeps a trailing comment whose line of code changed", () => {
    expect(found("const a = 1; // in dp\n", "const a = 2; // in dp\n")).toEqual([]);
  });

  it("reports a sentence added to an old comment", () => {
    expect(found("// The width.\nconst a = 1;\n", "// The width. At most 3.\nconst a = 1;\n")).toEqual([
      "The width. At most 3.",
    ]);
  });

  it("reports a copy of an old comment", () => {
    const before = "// The width.\nconst a = 1;\n";

    expect(found(before, `${before}// The width.\nconst b = 1;\n`)).toEqual(["The width."]);
  });
});

describe("only what the change touched", () => {
  function added(before: string, after: string, lines: number[]) {
    return newComments([file(before, "src/a.tsx", [])], [file(after, "src/a.tsx", lines)], KEEP);
  }

  it("keeps a directive added under an old comment", () => {
    const after = "// The width.\n// eslint-disable-next-line no-console\nconst a = 1;\n";

    expect(added("// The width.\nconst a = 1;\n", after, [2])).toEqual([]);
  });

  it("keeps outside software, and the lines that continue it, added under an old comment", () => {
    const after = "// The width.\n// iOS: canAskAgain is false right after\n// the first refusal.\nconst a = 1;\n";

    expect(added("// The width.\nconst a = 1;\n", after, [2, 3])).toEqual([]);
  });

  it("reports what follows a directive", () => {
    const after = "// eslint-disable-next-line no-console\n// The width must be at most 3.\nconst a = 1;\n";

    expect(added("", after, [1, 2, 3])).toEqual([
      { path: "src/a.tsx", line: 2, text: "The width must be at most 3." },
    ]);
  });

  it("reports a copy at its own line, not the original below it", () => {
    const before = "// The width.\nconst b = 1;\n";

    expect(added(before, `// The width.\nconst a = 1;\n${before}`, [1, 2])).toEqual([
      { path: "src/a.tsx", line: 1, text: "The width." },
    ]);
  });

  it("does not let a new comment use up the words of an old one", () => {
    const before = "// Precondition: the bank is open.\nbet();\n";
    const after = `// Precondition: the round is open.\nsell();\n${before}`;

    expect(added(before, after, [1, 2])).toEqual([
      { path: "src/a.tsx", line: 1, text: "Precondition: the round is open." },
    ]);
  });

  it.each([
    ["line comment", "// The width.\n//\n// At most 3.\nconst a = 1;\n", 2],
    ["JSDoc comment", "/**\n * The width.\n *\n * At most 3.\n */\nconst a = 1;\n", 3],
  ])("allows an empty line added inside an old %s", (_, after, line) => {
    const before = after
      .split("\n")
      .filter((_text, i) => i !== line - 1)
      .join("\n");

    expect(added(before, after, [line])).toEqual([]);
  });

  it("reports code that a change turned into a comment", () => {
    expect(added("bet();\nsell();\n", "/*\nbet();\n*/\nsell();\n", [1, 3])).toEqual([
      { path: "src/a.tsx", line: 1, text: "bet();" },
    ]);
  });

  it("reports a comment with no words", () => {
    expect(added("const a = 1;\n", "//\nconst a = 1;\n", [1])).toEqual([{ path: "src/a.tsx", line: 1, text: "" }]);
  });

  it("reports a line added to an old comment at the line where the comment starts", () => {
    expect(added("// The width.\nconst a = 1;\n", "// The width.\n// At most 3.\nconst a = 1;\n", [2])).toEqual([
      { path: "src/a.tsx", line: 1, text: "The width. At most 3." },
    ]);
  });
});

describe("reading a change from git", () => {
  let repo: string;
  const made: string[] = [];
  const write = (path: string, text: string) => writeFileSync(join(repo, path), text);
  const commit = () => {
    git(repo, "add", ".");
    git(repo, "commit", "-q", "-m", "change");
  };
  const makeRepo = () => {
    const dir = mkdtempSync(join(tmpdir(), "comments-"));
    made.push(dir);
    git(dir, "init", "-q");
    git(dir, "config", "user.name", "Test");
    git(dir, "config", "user.email", "test@example.com");
    git(dir, "config", "commit.gpgsign", "false");
    git(dir, "config", "core.hooksPath", "/dev/null");
    git(dir, "config", "diff.interHunkContext", "9");
    git(dir, "config", "diff.indentHeuristic", "false");
    return dir;
  };

  beforeEach(() => {
    repo = makeRepo();
  });

  afterEach(() => made.splice(0).forEach((dir) => rmSync(dir, { recursive: true, force: true })));

  it("covers committed, uncommitted and untracked changes and leaves the rest", () => {
    write("a.ts", "// The height.\nconst a = 1;\n// The depth.\nconst b = 2;\nconst e = 5;\n");
    write("b.ts", "const c = 3;\n");
    write("[d].ts", "/**\n * The end.\n */\nconst g = 7;\n");
    commit();
    const base = git(repo, "rev-parse", "HEAD").trim();
    write("a.ts", "// The depth.\nconst a = 10;\n// The depth.\nconst b = 2;\nconst e = 50;\n");
    write("[d].ts", "/**\n * New.\n */\nconst f = 6;\n\n/**\n * The end.\n */\nconst g = 7;\n");
    commit();
    write("b.ts", "// The height.\nconst c = 3;\n// Uncommitted.\n");
    write("c.ts", "// Untracked.\n");

    const { before, after } = changedSources(repo, base);

    expect(newComments(before, after, KEEP)).toEqual([
      { path: "[d].ts", line: 1, text: "New." },
      { path: "a.ts", line: 1, text: "The depth." },
      { path: "b.ts", line: 3, text: "Uncommitted." },
      { path: "c.ts", line: 1, text: "Untracked." },
    ]);
  });

  it("reads the changed lines of a path with brackets from that file only", () => {
    write("[d].ts", "const a = 1;\nconst b = 2;\nconst c = 3;\n");
    write("d.ts", "const a = 1;\nconst b = 2;\nconst c = 3;\n");
    commit();
    write("[d].ts", "const a = 1;\nconst b = 2;\nconst c = 30;\n");
    write("d.ts", "const a = 10;\nconst b = 2;\nconst c = 3;\n");

    const { after } = changedSources(repo, "HEAD");

    expect(after.map(({ path, changed }) => [path, [...changed]])).toEqual([
      ["[d].ts", [3]],
      ["d.ts", [1]],
    ]);
  });

  it.each([
    ["a line separator", "\u2028"],
    ["a NUL byte", "\0"],
  ])("finds a new comment after %s in a string", (_, character) => {
    write("a.ts", `const s = '${character}';\nconst a = 1;\n`);
    commit();
    write("a.ts", `const s = '${character}';\n// New.\nconst a = 1;\n`);

    const { before, after } = changedSources(repo, "HEAD");

    expect(newComments(before, after, KEEP)).toEqual([{ path: "a.ts", line: 2, text: "New." }]);
  });

  it("stays in its own repository when the environment names another", () => {
    const other = makeRepo();
    git(other, "commit", "-q", "--allow-empty", "-m", "theirs");
    writeFileSync(join(other, "theirs.ts"), "const theirs = 1;\n");
    const state = () => ({
      head: git(other, "rev-parse", "HEAD"),
      config: readFileSync(join(other, ".git", "config"), "utf8"),
    });
    const untouched = state();
    const outer = process.env;
    let after: Source[];

    process.env = { ...outer, GIT_DIR: join(other, ".git"), GIT_WORK_TREE: other, PASSED_ON: "yes" };
    try {
      expect(git(repo, "-c", "alias.passed=!echo $PASSED_ON", "passed").trim()).toBe("yes");
      git(repo, "config", "user.name", "Mine");
      write("a.ts", "const a = 1;\n");
      commit();
      write("a.ts", "// The width.\nconst a = 1;\n");
      ({ after } = changedSources(repo, "HEAD"));
    } finally {
      process.env = outer;
    }

    expect(state()).toEqual(untouched);
    expect(after).toEqual([file("// The width.\nconst a = 1;\n", "a.ts", [1])]);
  });
});

describe("what counts as a comment", () => {
  it("joins a run of line comments and starts afresh after a trailing one", () => {
    expect(found("", "const a = 1; // one\n// two\n// three\nconst b = 2;\n")).toEqual(["one", "two three"]);
  });

  it("finds block, JSDoc and JSX comments, also in an empty body and at the end of a file", () => {
    const after = [
      "/* block */",
      "function f() { /* body */ }",
      "const v = <View>{/* jsx */}</View>;",
      "/**",
      " * The end.",
      " */",
      "",
    ].join("\n");

    expect(found("", after)).toEqual(["block", "body", "jsx", "The end."]);
  });

  it("ignores comment marks inside strings, templates, patterns and JSX text", () => {
    const after = [
      "const url = '// a';",
      "const t = `/* b */ ${url} // c`;",
      "const r = /\\/\\/ d/;",
      "const v = <Text>// e</Text>;",
      "",
    ].join("\n");

    expect(found("", after)).toEqual([]);
  });

  it("reports a divider", () => {
    expect(found("", "// ----------\nconst a = 1;\n")).toEqual(["----------"]);
  });
});

describe("what may stay", () => {
  it.each([
    "// eslint-disable-next-line no-console -- the tool prints",
    "// @ts-expect-error the mock has no types",
    "// @vitest-environment node",
    '/// <reference types="node" />',
    "/* Copyright 2026 Michael Sipes */",
    "// The formula is from https://en.wikipedia.org/wiki/Black_model",
    "// The game makes its own click sound (decision 0007).",
    "// The game makes its own click sound (decisions/0007-dynamic-viewport-heights.md).",
    "// iOS: canAskAgain is false right after the first refusal.",
    "// jsdom: play() throws once the player is released.",
  ])("keeps %s", (comment) => {
    expect(found("", `${comment}\nconst a = 1;\n`)).toEqual([]);
  });

  it.each([
    "// The game makes its own click sound (decision 9999).",
    "// The game makes its own click sound (decisions/9999-tap-on-presses.md).",
    "// Wait a frame, because iOS is slow.",
    "// iOS",
    "// IMPORTANT: do not remove.",
    "// Next: update the history list.",
  ])("reports %s", (comment) => {
    expect(found("", `${comment}\nconst a = 1;\n`)).toHaveLength(1);
  });
});
