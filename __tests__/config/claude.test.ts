import { readFileSync } from "node:fs";

describe("project instructions", () => {
  it("CLAUDE.md stays under 40 lines", () => {
    expect(readFileSync("CLAUDE.md", "utf8").trimEnd().split("\n").length).toBeLessThan(40);
  });
});
