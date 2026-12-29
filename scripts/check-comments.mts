import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

export type Source = { path: string; text: string; changed: ReadonlySet<number> };
export type Comment = { path: string; line: number; text: string };
export type KeepList = { software: string[]; decisions: string[] };

const SOURCE_FILE = /\.[cm]?[jt]sx?$/;
const COMMENT = /\/\*[\s\S]*?\*\/|\/\/.*/g;
const COMMENT_MARKS = /^\s*(\/\*+|\*+(?!\/)|\/\/+)|\*+\/\s*$/g;
const SENTENCE_END = /(?<=[.:;!?])\s+/;
const LINE_WITHOUT_WORDS = /^\s*(\/\/+|\*+)?\s*$/;

const TOOL_DIRECTIVE = /^(@ts-|@vitest-|@jsx|eslint-|<reference)/;
const LICENSE = /copyright|SPDX-License-Identifier/i;
const LINK = /https?:\/\/\S/;
const DECISION = /\bdecisions?[ /](\d{4})\b/i;
const PLATFORMS = [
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
];
const HUNK = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm;

const HELP = ` Delete each one, or move what it says to where it is enforced:
  a limit or a "must"      a type, a lint rule in eslint.config.mjs, or a test
  what the code does       a better name, or a smaller function
  a unit or a range        the name (delayMs) or the type

A comment may stay when it
  starts with the outside software that forces the code ("iOS: ...", "jsdom: ...")
  links to a page (https://...) or cites a record in decisions/ ("decision 0007" or its path)
  is a license header or a tool directive (eslint-disable, @ts-expect-error)

See decisions/0022-no-new-comments.md.`;

function plainText(comment: string): string {
  return comment
    .split("\n")
    .map((line) => line.replace(COMMENT_MARKS, "").trim())
    .filter(Boolean)
    .join(" ");
}

function lineRange(first: number, count: number): number[] {
  return Array.from({ length: count }, (_, i) => first + i);
}

function opensWithSoftware(text: string, software: string[]): boolean {
  return software.some((name) => text.startsWith(`${name}: `));
}

function commentsIn({ path, text }: Source, software: string[]) {
  const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
  const lineOf = (position: number) => text.slice(0, position).split("\n").length;
  const comments: { line: number; end: number; text: string }[] = [];

  const readTrivia = (start: number, end: number) => {
    let runEndsAt = -1;
    for (const match of text.slice(start, end).matchAll(COMMENT)) {
      const position = start + match.index;
      const line = lineOf(position);
      const content = plainText(match[0]);
      const isLineComment = match[0].startsWith("//");
      const isDirective = TOOL_DIRECTIVE.test(content);
      const ownsLine = text.slice(text.lastIndexOf("\n", position) + 1, position).trim() === "";
      if (isLineComment && line === runEndsAt + 1 && !isDirective && !opensWithSoftware(content, software)) {
        const run = comments[comments.length - 1];
        run.text = `${run.text} ${content}`.trim();
        run.end = line;
      } else {
        comments.push({ line, end: lineOf(position + match[0].length), text: content });
      }
      runEndsAt = isLineComment && ownsLine && !isDirective ? line : -1;
    }
  };

  const visit = (node: ts.Node) => {
    const children = node.getChildren(file).filter((child) => !ts.isJSDoc(child));
    if (children.length > 0) children.forEach(visit);
    else readTrivia(node.getFullStart(), node.getStart(file));
  };
  visit(file);
  return comments;
}

function touchedComments(source: Source, software: string[]): Comment[] {
  const lines = source.text.split("\n");
  const saysSomething = (n: number) => !LINE_WITHOUT_WORDS.test(lines[n - 1]);
  return commentsIn(source, software)
    .filter(({ line, end, text }) =>
      lineRange(line, end - line + 1).some((n) => source.changed.has(n) && (text === "" || saysSomething(n))),
    )
    .map(({ line, text }) => ({ path: source.path, line, text }));
}

function mayStay(text: string, keep: KeepList): boolean {
  if (TOOL_DIRECTIVE.test(text) || LICENSE.test(text) || LINK.test(text)) return true;
  const decision = DECISION.exec(text);
  if (decision && keep.decisions.includes(decision[1])) return true;
  return opensWithSoftware(text, keep.software);
}

export function newComments(base: Source[], head: Source[], keep: KeepList): Comment[] {
  const touched = (sources: Source[]) => sources.flatMap((source) => touchedComments(source, keep.software));
  const known = new Map<string, number>();
  for (const comment of touched(base)) {
    for (const sentence of comment.text.split(SENTENCE_END)) {
      known.set(sentence, (known.get(sentence) ?? 0) + 1);
    }
  }
  const wasThere = (sentence: string) => {
    const left = known.get(sentence) ?? 0;
    known.set(sentence, left - 1);
    return left > 0;
  };
  return touched(head)
    .filter((comment) => !comment.text.split(SENTENCE_END).map(wasThere).every(Boolean))
    .filter((comment) => !mayStay(comment.text, keep));
}

export function git(repo: string, ...args: string[]): string {
  const env = { ...process.env };
  Object.keys(env)
    .filter((name) => name.startsWith("GIT_"))
    .forEach((name) => delete env[name]);
  return execFileSync("git", ["--literal-pathspecs", ...args], {
    cwd: repo,
    env,
    encoding: "utf8",
    maxBuffer: 1 << 28,
  });
}

function changedLines(repo: string, base: string, path: string) {
  const diff = git(
    repo,
    "diff",
    "-U0",
    "--inter-hunk-context=0",
    "--indent-heuristic",
    "--no-renames",
    "--no-ext-diff",
    "--no-color",
    "--text",
    base,
    "--",
    path,
  );
  const hunks = [...diff.matchAll(HUNK)];
  const side = (start: number) =>
    new Set(hunks.flatMap((hunk) => lineRange(Number(hunk[start]), Number(hunk[start + 1] ?? 1))));
  return { removed: side(1), added: side(3) };
}

export function changedSources(repo: string, base: string): { before: Source[]; after: Source[] } {
  const list = (...args: string[]) =>
    git(repo, ...args)
      .split("\0")
      .filter((path) => SOURCE_FILE.test(path));
  const untracked = new Set(list("ls-files", "--others", "--exclude-standard", "-z"));
  const paths = [...new Set([...list("diff", "--name-only", "--no-renames", "-z", base), ...untracked])];
  const inBase = paths.length > 0 ? list("ls-tree", "--name-only", "-z", base, "--", ...paths) : [];
  const before: Source[] = [];
  const after: Source[] = [];
  for (const path of paths) {
    const { removed, added } = changedLines(repo, base, path);
    if (inBase.includes(path)) before.push({ path, text: git(repo, "show", `${base}:${path}`), changed: removed });
    const file = join(repo, path);
    if (!existsSync(file)) continue;
    const text = readFileSync(file, "utf8");
    const everyLine = () => new Set(lineRange(1, text.split("\n").length));
    after.push({ path, text, changed: untracked.has(path) ? everyLine() : added });
  }
  return { before, after };
}

function main(): number {
  const base = process.env.GITHUB_ACTIONS
    ? git(".", "rev-parse", "HEAD^1").trim()
    : git(".", "merge-base", "origin/main", "HEAD").trim();
  const { before, after } = changedSources(".", base);
  const { dependencies, devDependencies } = JSON.parse(readFileSync("package.json", "utf8"));
  const found = newComments(before, after, {
    software: [...PLATFORMS, ...Object.keys(dependencies), ...Object.keys(devDependencies)],
    decisions: readdirSync("decisions").map((name) => name.slice(0, 4)),
  });
  if (found.length === 0) return 0;

  for (const { path, line, text } of found) {
    process.stderr.write(`${path}:${line}: new comment: ${text.slice(0, 100)}\n`);
  }
  process.stderr.write(`\n${found.length} new since ${base.slice(0, 7)}.${HELP}\n`);
  return 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(main());
}
