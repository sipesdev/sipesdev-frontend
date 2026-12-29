import "@/lib/registerCommands";

import { render, screen } from "@testing-library/react";
import { getCommands } from "@/lib/commands";
import type { ReactNode } from "react";

vi.mock("next/image", () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) => {
    return <img {...props} />;
  },
}));

function getCommandExecute(name: string) {
  const commands = getCommands();
  const command = commands.get(name);
  if (!command) {
    throw new Error(`Command '${name}' not found in registry`);
  }
  return command.execute;
}

function renderCommandOutput(name: string, args: string[] = []) {
  const execute = getCommandExecute(name);
  const output = execute(args);
  return render(<div data-testid="command-output">{output as ReactNode}</div>);
}

describe("echo command", () => {
  it("returns joined args as a string", () => {
    const execute = getCommandExecute("echo");
    const result = execute(["hello", "world"]);
    expect(result).toBe("hello world");
  });

  it("returns empty string when called with no args", () => {
    const execute = getCommandExecute("echo");
    const result = execute([]);
    expect(result).toBe("");
  });

  it("returns a single arg without extra spaces", () => {
    const execute = getCommandExecute("echo");
    const result = execute(["single"]);
    expect(result).toBe("single");
  });
});

describe("whoami command", () => {
  it("returns 'michael'", () => {
    const execute = getCommandExecute("whoami");
    const result = execute([]);
    expect(result).toBe("michael");
  });
});

describe("date command", () => {
  it("returns a string that looks like a date (contains a year number)", () => {
    const execute = getCommandExecute("date");
    const result = execute([]);
    expect(typeof result).toBe("string");

    const currentYear = new Date().getFullYear().toString();
    expect(result as string).toContain(currentYear);
  });
});

describe("ls command", () => {
  it("renders section names: about, projects, contact, skills, github", () => {
    renderCommandOutput("ls");

    const expectedSections = ["about", "projects", "contact", "skills", "github"];
    for (const section of expectedSections) {
      expect(screen.getByText(section)).toBeInTheDocument();
    }
  });
});

describe("sudo command", () => {
  it("renders the red 'Nice try!' easter egg message", () => {
    renderCommandOutput("sudo");

    expect(screen.getByText(/Nice try!/)).toBeInTheDocument();
    expect(screen.getByText(/This incident will be reported/)).toBeInTheDocument();
  });
});

describe("github command", () => {
  it("renders 'GitHub Profile' heading", () => {
    renderCommandOutput("github");

    expect(screen.getByText("GitHub Profile")).toBeInTheDocument();
  });

  it("renders the github link text", () => {
    renderCommandOutput("github");

    const link = screen.getByText("github.com/sipesdev") as HTMLAnchorElement;
    expect(link).toBeInTheDocument();
    expect(link.tagName).toBe("A");
    expect(link.href).toBe("https://github.com/sipesdev");
  });

  it("renders badge names 'Public Sponsor' and 'Pull Shark'", () => {
    renderCommandOutput("github");

    expect(screen.getByText("Public Sponsor")).toBeInTheDocument();
    expect(screen.getByText("Pull Shark")).toBeInTheDocument();
  });

  it("renders the 'Badges:' label", () => {
    renderCommandOutput("github");

    expect(screen.getByText("Badges:")).toBeInTheDocument();
  });
});

describe("banner command", () => {
  it("renders the WelcomeBanner with 'Welcome!' text", () => {
    renderCommandOutput("banner");

    expect(screen.getByText(/Welcome!/)).toBeInTheDocument();
  });
});

describe("clear command", () => {
  it("execute returns null", () => {
    const execute = getCommandExecute("clear");
    const result = execute([]);
    expect(result).toBeNull();
  });
});

describe("history command", () => {
  it("execute returns null", () => {
    const execute = getCommandExecute("history");
    const result = execute([]);
    expect(result).toBeNull();
  });
});
