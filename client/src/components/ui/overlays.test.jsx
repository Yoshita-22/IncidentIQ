import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Dialog from "./Dialog.jsx";
import Select from "./Select.jsx";
import { ToastProvider, useToast } from "./Toast.jsx";

function ToastProbe() {
  const toast = useToast();
  return (
    <div>
      <button type="button" onClick={() => toast.success("Saved")}>
        Fire success
      </button>
      <button type="button" onClick={() => toast.error("Boom")}>
        Fire error
      </button>
    </div>
  );
}

describe("overlays", () => {
  it("Dialog renders title and body when open and reports close", async () => {
    const { rerender } = render(
      <Dialog open onOpenChange={vi.fn()} title="Resolve incident">
        <p>Body copy</p>
      </Dialog>
    );
    expect(
      screen.getByRole("dialog", { name: "Resolve incident" })
    ).toBeInTheDocument();
    expect(screen.getByText("Body copy")).toBeInTheDocument();
  });

  it("Dialog calls onOpenChange(false) when Close is clicked and unmounts when closed", async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Dialog open onOpenChange={onOpenChange} title="Resolve incident">
        <p>Body copy</p>
      </Dialog>
    );
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    rerender(
      <Dialog open={false} onOpenChange={onOpenChange} title="Resolve incident">
        <p>Body copy</p>
      </Dialog>
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("Select shows the selected option label", () => {
    render(
      <Select
        aria-label="Severity"
        value="Medium"
        onValueChange={() => {}}
        options={[
          { value: "High", label: "High" },
          { value: "Medium", label: "Medium" },
        ]}
      />
    );
    expect(screen.getByRole("combobox", { name: "Severity" })).toHaveTextContent(
      "Medium"
    );
  });

  it("ToastProvider shows success and error messages", async () => {
    render(
      <ToastProvider>
        <ToastProbe />
      </ToastProvider>
    );
    await userEvent.click(screen.getByRole("button", { name: "Fire success" }));
    expect(await screen.findByText("Saved")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Fire error" }));
    expect(await screen.findByText("Boom")).toBeInTheDocument();
  });
});
