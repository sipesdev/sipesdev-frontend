import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Terminal } from "@/components/terminal/Terminal";
import { USER } from "@/lib/constants";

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

describe("Terminal interaction - suggestion buttons", () => {
  it("clicking 'projects' suggestion button executes the command and shows Projects heading", async () => {
    const { user } = renderTerminal();

    const projectsButton = screen.getByRole("button", { name: "projects" });
    await user.click(projectsButton);

    expect(screen.getByText("Projects")).toBeInTheDocument();
  });

  it("clicking 'about' suggestion button shows the AboutOutput content", async () => {
    const { user } = renderTerminal();

    const aboutButton = screen.getByRole("button", { name: "about" });
    await user.click(aboutButton);

    expect(screen.getByText(USER.name)).toBeInTheDocument();
  });
});

describe("Terminal interaction - multiple commands", () => {
  it("multiple commands show their outputs in correct order in history", async () => {
    const { user } = renderTerminal();
    const input = getInput();

    await user.click(input);
    await user.type(input, "whoami");
    await user.keyboard("{Enter}");

    await user.type(input, "echo test");
    await user.keyboard("{Enter}");

    expect(screen.getByText("whoami")).toBeInTheDocument();
    expect(screen.getByText("echo test")).toBeInTheDocument();
    expect(screen.getByText("test")).toBeInTheDocument();
  });

  it("unknown command followed by valid command both appear in history", async () => {
    const { user } = renderTerminal();
    const input = getInput();

    await user.click(input);
    await user.type(input, "badcmd");
    await user.keyboard("{Enter}");

    await user.type(input, "whoami");
    await user.keyboard("{Enter}");

    expect(screen.getByText(/command not found: badcmd/)).toBeInTheDocument();
    const michaelElements = screen.getAllByText("michael");
    expect(michaelElements.length).toBeGreaterThanOrEqual(2);
  });
});

describe("Terminal interaction - ArrowUp history navigation", () => {
  it("ArrowUp after a command populates input with the last command", async () => {
    const { user } = renderTerminal();
    const input = getInput();

    await user.click(input);
    await user.type(input, "whoami");
    await user.keyboard("{Enter}");

    expect(input.value).toBe("");

    await user.keyboard("{ArrowUp}");

    expect(input.value).toBe("whoami");
  });

  it("ArrowUp cycles through multiple previous commands", async () => {
    const { user } = renderTerminal();
    const input = getInput();

    await user.click(input);
    await user.type(input, "help");
    await user.keyboard("{Enter}");

    await user.type(input, "about");
    await user.keyboard("{Enter}");

    await user.keyboard("{ArrowUp}");
    expect(input.value).toBe("about");

    await user.keyboard("{ArrowUp}");
    expect(input.value).toBe("help");
  });
});

describe("Terminal interaction - Ctrl+L clear", () => {
  it("Ctrl+L clears the terminal history", async () => {
    const { user } = renderTerminal();
    const input = getInput();

    expect(screen.getByText(/Welcome!/)).toBeInTheDocument();

    await user.click(input);
    await user.keyboard("{Control>}l{/Control}");

    expect(screen.queryByText(/Welcome!/)).not.toBeInTheDocument();

    expect(getInput()).toBeInTheDocument();
  });
});

describe("Terminal interaction - banner after clear", () => {
  it("running 'banner' after 'clear' re-shows the welcome banner", async () => {
    const { user } = renderTerminal();
    const input = getInput();

    await user.click(input);
    await user.type(input, "clear");
    await user.keyboard("{Enter}");

    expect(screen.queryByText(/Welcome!/)).not.toBeInTheDocument();

    await user.type(input, "banner");
    await user.keyboard("{Enter}");

    expect(screen.getByText(/Welcome!/)).toBeInTheDocument();
  });
});

describe("Terminal interaction - history command", () => {
  it("'history' command shows previously typed commands", async () => {
    const { user } = renderTerminal();
    const input = getInput();

    await user.click(input);
    await user.type(input, "whoami");
    await user.keyboard("{Enter}");

    await user.type(input, "echo test");
    await user.keyboard("{Enter}");

    await user.type(input, "history");
    await user.keyboard("{Enter}");

    const whoamiMatches = screen.getAllByText(/whoami/);
    expect(whoamiMatches.length).toBeGreaterThanOrEqual(2);
    const echoTestMatches = screen.getAllByText(/echo test/);
    expect(echoTestMatches.length).toBeGreaterThanOrEqual(2);
  });

  it("'history' with no prior commands shows 'No commands in history.'", async () => {
    const { user } = renderTerminal();
    const input = getInput();

    await user.click(input);
    await user.type(input, "history");
    await user.keyboard("{Enter}");

    expect(screen.getByText("No commands in history.")).toBeInTheDocument();
  });
});
