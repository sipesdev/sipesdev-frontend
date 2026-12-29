const DIRECTIVE_OPENER = /^(eslint-|@ts-|@vitest-|prettier-ignore|\/ <reference)/;
const LICENSE_OPENER = /^(copyright|SPDX-License-Identifier)/i;
const LINK = /https?:\/\//;
const RECORD_CITATION = /\bdecision(?: |s\/)(\d{4})\b/gi;
const LINE_LEAD = /^[\s*]+/gm;

const textOf = (comment) => comment.value.replace(LINE_LEAD, "").trim();

const isDirective = (comment) => DIRECTIVE_OPENER.test(textOf(comment));

function opensWithSoftware(text, software) {
  return software.some((name) => text.startsWith(`${name}: `));
}

function citesListedRecord(text, decisions) {
  return Array.from(text.matchAll(RECORD_CITATION)).some(([, number]) => decisions.includes(number));
}

function mayStay(text, { software, decisions }) {
  return (
    DIRECTIVE_OPENER.test(text) ||
    LICENSE_OPENER.test(text) ||
    LINK.test(text) ||
    citesListedRecord(text, decisions) ||
    opensWithSoftware(text, software)
  );
}

const noComments = {
  meta: {
    type: "suggestion",
    schema: [
      {
        type: "object",
        properties: {
          software: { type: "array", items: { type: "string" } },
          decisions: { type: "array", items: { type: "string" } },
        },
        additionalProperties: false,
      },
    ],
    defaultOptions: [{ software: [], decisions: [] }],
    messages: {
      comment:
        'Delete this comment, or move what it says to a type, a lint rule, a test or a name. Allowed: a quirk that opens with the outside software behind it ("jsdom: ..."), a link, a record ("decision 0007"), a license header or a tool directive. See decisions/0025-no-comments-in-the-source.md.',
    },
  },
  create(context) {
    const { sourceCode } = context;
    const [options] = context.options;

    function isWholeLineComment(comment) {
      const { line, column } = comment.loc.start;
      return comment.type === "Line" && sourceCode.lines[line - 1].slice(0, column).trim() === "";
    }

    function continuesRun(previous, next) {
      return (
        isWholeLineComment(previous) &&
        isWholeLineComment(next) &&
        next.loc.start.line === previous.loc.end.line + 1 &&
        !isDirective(previous) &&
        !isDirective(next) &&
        !opensWithSoftware(textOf(next), options.software)
      );
    }

    return {
      Program() {
        const runs = [];
        for (const comment of sourceCode.getAllComments()) {
          if (comment.type === "Shebang") continue;
          const run = runs.at(-1);
          if (run && continuesRun(run.at(-1), comment)) run.push(comment);
          else runs.push([comment]);
        }
        for (const run of runs) {
          if (mayStay(run.map(textOf).join(" "), options)) continue;
          context.report({ loc: run[0].loc, messageId: "comment" });
        }
      },
    };
  },
};

export default noComments;
