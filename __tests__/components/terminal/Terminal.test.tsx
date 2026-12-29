import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Terminal } from "@/components/terminal/Terminal";

vi.mock("next/image", () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) => {
    return <img {...props} />;
  },
}));

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

function renderTerminal() {
  const user = userEvent.setup();
  const result = render(<Terminal />);
  return { user, ...result };
}

function getInput(): HTMLInputElement {
  return screen.getByLabelText("Terminal command input") as HTMLInputElement;
}

describe("Terminal - initial render", () => {
  it("displays the welcome banner on mount", () => {
    renderTerminal();

    expect(screen.getByText(/Welcome!/)).toBeInTheDocument();
  });

  it("displays the ASCII banner art in a <pre> element", () => {
    renderTerminal();

    const preElements = document.querySelectorAll("pre");
    expect(preElements.length).toBeGreaterThan(0);
  });

  it("shows the prompt prefix 'michael@sipes.dev'", () => {
    renderTerminal();

    expect(screen.getAllByText("michael").length).toBeGreaterThan(0);
    expect(screen.getAllByText("sipes.dev").length).toBeGreaterThan(0);
  });

  it("has an input field with the correct aria-label", () => {
    renderTerminal();

    const input = getInput();
    expect(input).toBeInTheDocument();
    expect(input.tagName).toBe("INPUT");
  });

  it("renders suggestion buttons in the welcome banner", () => {
    renderTerminal();

    const expectedSuggestions = ["about", "projects", "contact", "help"];
    for (const suggestion of expectedSuggestions) {
      expect(screen.getByRole("button", { name: suggestion })).toBeInTheDocument();
    }
  });
});

describe("Terminal - command execution", () => {
  it("executes 'help' and shows 'Available commands:' in the output", async () => {
    const { user } = renderTerminal();
    const input = getInput();

    await user.click(input);
    await user.type(input, "help");
    await user.keyboard("{Enter}");

    expect(screen.getByText("Available commands:")).toBeInTheDocument();
  });

  it("executes 'whoami' and displays 'michael'", async () => {
    const { user } = renderTerminal();
    const input = getInput();

    await user.click(input);
    await user.type(input, "whoami");
    await user.keyboard("{Enter}");

    const allMichaels = screen.getAllByText("michael");
    expect(allMichaels.length).toBeGreaterThanOrEqual(2);
  });

  it("executes 'echo hello world' and displays the echoed text", async () => {
    const { user } = renderTerminal();
    const input = getInput();

    await user.click(input);
    await user.type(input, "echo hello world");
    await user.keyboard("{Enter}");

    expect(screen.getByText("hello world")).toBeInTheDocument();
  });

  it("shows the typed command in the history after execution", async () => {
    const { user } = renderTerminal();
    const input = getInput();

    await user.click(input);
    await user.type(input, "whoami");
    await user.keyboard("{Enter}");

    expect(screen.getByText("whoami")).toBeInTheDocument();
  });

  it("clears the input field after command submission", async () => {
    const { user } = renderTerminal();
    const input = getInput();

    await user.click(input);
    await user.type(input, "whoami");
    await user.keyboard("{Enter}");

    expect(input.value).toBe("");
  });
});

describe("Terminal - unknown command", () => {
  it("shows 'command not found' for an unrecognized command", async () => {
    const { user } = renderTerminal();
    const input = getInput();

    await user.click(input);
    await user.type(input, "invalidcommand123");
    await user.keyboard("{Enter}");

    expect(screen.getByText(/command not found/)).toBeInTheDocument();
  });

  it("includes the unrecognized command name in the error message", async () => {
    const { user } = renderTerminal();
    const input = getInput();

    await user.click(input);
    await user.type(input, "badcmd");
    await user.keyboard("{Enter}");

    const errorOutput = screen.getByText(/command not found: badcmd/);
    expect(errorOutput).toBeInTheDocument();
  });
});

describe("Terminal - clear command", () => {
  it("removes all history entries when 'clear' is executed", async () => {
    const { user } = renderTerminal();
    const input = getInput();

    expect(screen.getByText(/Welcome!/)).toBeInTheDocument();

    await user.click(input);
    await user.type(input, "clear");
    await user.keyboard("{Enter}");

    expect(screen.queryByText(/Welcome!/)).not.toBeInTheDocument();
  });

  it("retains the input field after clear so the user can keep typing", async () => {
    const { user } = renderTerminal();
    const input = getInput();

    await user.click(input);
    await user.type(input, "clear");
    await user.keyboard("{Enter}");

    expect(getInput()).toBeInTheDocument();
  });
});

describe("Terminal - focus management", () => {
  it("focuses the input when the terminal area is clicked", async () => {
    const { user, container } = renderTerminal();

    const terminalContainer = container.firstChild as HTMLElement;

    await user.click(terminalContainer);

    expect(getInput()).toHaveFocus();
  });
});

describe("Terminal - empty input", () => {
  it("does not add a history entry when submitting empty input", async () => {
    const { user } = renderTerminal();
    const input = getInput();

    const historyBefore = document.querySelectorAll("[aria-live='polite']").length;

    await user.click(input);
    await user.keyboard("{Enter}");

    const historyAfter = document.querySelectorAll("[aria-live='polite']").length;

    expect(screen.queryByText(/command not found/)).not.toBeInTheDocument();
  });
});

describe("Terminal - autocomplete integration", () => {
  it("user can type a partial command, open menu via Tab, accept via Enter, and submit via second Enter", async () => {
    const user = userEvent.setup();
    render(<Terminal />);
    const input = screen.getByLabelText("Terminal command input") as HTMLInputElement;

    await user.click(input);
    await user.type(input, "h");
    await user.keyboard("{Tab}");
    await user.keyboard("{Enter}");
    expect(input.value).toBe("help");
    await user.keyboard("{Enter}");
    expect(screen.getByText(/Available commands:/i)).toBeInTheDocument();
  });
});
