import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Reply } from "lucide-react";
import Button from "./Button.jsx";
import Badge from "./Badge.jsx";
import Field from "./Field.jsx";
import Input from "./Input.jsx";
import EmptyState from "./EmptyState.jsx";

describe("ui kit", () => {
  it("Button loading disables and shows spinner", () => {
    render(<Button loading>Save</Button>);
    const button = screen.getByRole("button", { name: /save/i });
    expect(button).toBeDisabled();
    expect(button.querySelector("svg")).not.toBeNull();
  });

  it("Button fires onClick when enabled", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("Badge renders label and classes", () => {
    render(<Badge className="bg-red-50">Critical</Badge>);
    const badge = screen.getByText("Critical");
    expect(badge).toHaveClass("bg-red-50");
  });

  it("EmptyState shows title, description and action", () => {
    render(
      <EmptyState
        icon={Reply}
        title="Nothing here"
        description="Try again later"
        action={<button type="button">Go</button>}
      />
    );
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
    expect(screen.getByText("Try again later")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Go" })).toBeInTheDocument();
  });

  it("Field links label and shows error", () => {
    render(
      <Field label="Email" htmlFor="email" error="Email is required">
        <Input id="email" />
      </Field>
    );
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    const error = screen.getByText("Email is required");
    expect(error).toHaveAttribute("id", "email-error");
  });
});
