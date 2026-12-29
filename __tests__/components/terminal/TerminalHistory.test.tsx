import { render, screen } from "@testing-library/react";
import { TerminalHistory } from "@/components/terminal/TerminalHistory";
import type { HistoryEntry } from "@/lib/types";

describe("TerminalHistory - empty history", () => {
  it("renders nothing visible when history is empty", () => {
    const { container } = render(<TerminalHistory history={[]} />);

    const logElement = screen.getByRole("log");
    expect(logElement).toBeInTheDocument();
    expect(logElement.children).toHaveLength(0);
  });
});

describe("TerminalHistory - entries with empty input", () => {
  it("renders output for entries with empty input", () => {
    const entries: HistoryEntry[] = [
      { id: 1, input: "", output: "Welcome to the terminal!" },
    ];

    render(<TerminalHistory history={entries} />);

    expect(screen.getByText("Welcome to the terminal!")).toBeInTheDocument();
  });

  it("does NOT render prompt prefix for entries with empty input", () => {
    const entries: HistoryEntry[] = [
      { id: 1, input: "", output: "System message" },
    ];

    const { container } = render(<TerminalHistory history={entries} />);

    const promptPrefixes = container.querySelectorAll("[aria-hidden='true']");
    expect(promptPrefixes).toHaveLength(0);
  });
});

describe("TerminalHistory - entries with non-empty input", () => {
  it("renders the prompt prefix for entries with non-empty input", () => {
    const entries: HistoryEntry[] = [
      { id: 1, input: "whoami", output: "michael" },
    ];

    const { container } = render(<TerminalHistory history={entries} />);

    expect(screen.getAllByText("michael").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText("sipes.dev")).toBeInTheDocument();

    const promptPrefix = container.querySelector("[aria-hidden='true']");
    expect(promptPrefix).not.toBeNull();
  });

  it("renders the user input text alongside the prompt prefix", () => {
    const entries: HistoryEntry[] = [
      { id: 1, input: "echo hello", output: "hello" },
    ];

    render(<TerminalHistory history={entries} />);

    expect(screen.getByText("echo hello")).toBeInTheDocument();
  });

  it("renders the output below the input line", () => {
    const entries: HistoryEntry[] = [
      { id: 1, input: "echo test output", output: "test output" },
    ];

    const { container } = render(<TerminalHistory history={entries} />);

    const entryDiv = container.querySelector("[role='log']")!.firstChild as HTMLElement;
    const children = entryDiv.children;

    expect(children.length).toBe(2);
    expect(children[1]).toHaveAttribute("aria-live", "polite");
    expect(children[1].textContent).toBe("test output");
  });
});

describe("TerminalHistory - multiple entries", () => {
  it("renders multiple history entries in order", () => {
    const entries: HistoryEntry[] = [
      { id: 1, input: "", output: "Welcome banner" },
      { id: 2, input: "help", output: "Available commands" },
      { id: 3, input: "whoami", output: "michael" },
    ];

    const { container } = render(<TerminalHistory history={entries} />);

    const logElement = screen.getByRole("log");
    const entryDivs = logElement.children;
    expect(entryDivs).toHaveLength(3);

    expect(entryDivs[0].textContent).toContain("Welcome banner");
    expect(entryDivs[1].textContent).toContain("help");
    expect(entryDivs[1].textContent).toContain("Available commands");
    expect(entryDivs[2].textContent).toContain("whoami");
  });
});

describe("TerminalHistory - accessibility", () => {
  it("has role='log' on the container", () => {
    render(<TerminalHistory history={[]} />);

    expect(screen.getByRole("log")).toBeInTheDocument();
  });

  it("has aria-label='Terminal output' on the container", () => {
    render(<TerminalHistory history={[]} />);

    const logElement = screen.getByRole("log");
    expect(logElement).toHaveAttribute("aria-label", "Terminal output");
  });
});
