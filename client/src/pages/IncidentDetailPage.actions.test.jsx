import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const auth = vi.hoisted(() => ({ current: null }));

vi.mock("../auth/AuthContext", () => ({
  useAuth: () => auth.current,
}));
vi.mock("../api/incidents", () => ({
  fetchIncident: vi.fn(),
  updateIncident: vi.fn(),
  updateSeverity: vi.fn(),
  assignIncident: vi.fn(),
  startInvestigation: vi.fn(),
  resolveIncident: vi.fn(),
  addNote: vi.fn(),
  deleteIncident: vi.fn(),
}));
vi.mock("../api/users", () => ({ fetchEngineers: vi.fn() }));

import {
  fetchIncident,
  resolveIncident,
  addNote,
  deleteIncident,
} from "../api/incidents";
import { fetchEngineers } from "../api/users";
import { ToastProvider } from "../components/ui/Toast.jsx";
import IncidentDetailPage from "./IncidentDetailPage.jsx";

const admin = { id: "a1", name: "Asha Rao", role: "Admin" };
const engineer = { id: "e1", name: "Rahul Mehta", role: "Engineer" };

function setUser(user) {
  auth.current = {
    user,
    booting: false,
    expired: false,
    login: vi.fn(),
    logout: vi.fn(),
  };
}

function fixture(overrides = {}) {
  return {
    id: "i1",
    title: "Payment API returning HTTP 500 errors",
    description: "Card payments fail",
    service: "Payments API",
    severity: "High",
    status: "Open",
    assignee: { id: "e1", name: "Rahul Mehta", email: "r@x.dev" },
    reporter: { id: "e2", name: "Priya Nair", email: "p@x.dev" },
    resolutionNotes: null,
    resolvedAt: null,
    createdAt: "2026-12-19T08:00:00.000Z",
    updatedAt: "2026-12-19T08:00:00.000Z",
    activity: [
      {
        id: "l1",
        type: "created",
        actor: { id: "e2", name: "Priya Nair", role: "Engineer" },
        message: "reported this incident",
        createdAt: "2026-12-19T08:00:00.000Z",
      },
    ],
    ...overrides,
  };
}

function renderDetail() {
  return render(
    <ToastProvider>
      <MemoryRouter initialEntries={["/incidents/i1"]}>
        <Routes>
          <Route path="/incidents/:id" element={<IncidentDetailPage />} />
          <Route path="/incidents" element={<div>Incidents list page</div>} />
        </Routes>
      </MemoryRouter>
    </ToastProvider>
  );
}

const heading = (name) => screen.findByRole("heading", { name });

beforeEach(() => {
  setUser(engineer);
  fetchIncident.mockReset();
  resolveIncident.mockReset();
  addNote.mockReset();
  deleteIncident.mockReset();
  fetchEngineers.mockReset();
  fetchEngineers.mockResolvedValue([]);
});

describe("IncidentDetailPage actions", () => {
  it("Mark Resolved requires notes and resolves the incident", async () => {
    const created = fixture();
    const resolved = fixture({
      status: "Resolved",
      resolutionNotes: "Restarted the connection pool",
      resolvedAt: "2026-12-19T11:00:00.000Z",
      activity: [
        ...created.activity,
        {
          id: "l2",
          type: "resolved",
          actor: { id: "e1", name: "Rahul Mehta", role: "Engineer" },
          message: "resolved this incident",
          createdAt: "2026-12-19T11:00:00.000Z",
        },
      ],
    });
    fetchIncident
      .mockResolvedValueOnce(created)
      .mockResolvedValueOnce(resolved);
    resolveIncident.mockResolvedValue(resolved);
    renderDetail();

    await heading("Payment API returning HTTP 500 errors");
    await userEvent.click(
      screen.getByRole("button", { name: "Mark Resolved" })
    );

    const dialog = await screen.findByRole("dialog", {
      name: "Resolve incident",
    });
    const notesField = within(dialog).getByLabelText("Resolution notes");

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Confirm resolve" })
    );
    expect(
      within(dialog).getByText("Resolution notes are required")
    ).toBeInTheDocument();
    expect(resolveIncident).not.toHaveBeenCalled();

    await userEvent.type(notesField, "Restarted the connection pool");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Confirm resolve" })
    );

    expect(resolveIncident).toHaveBeenCalledWith(
      "i1",
      "Restarted the connection pool"
    );
    expect(
      await screen.findByText("Restarted the connection pool")
    ).toBeInTheDocument();
    expect(screen.getByText("Resolved")).toBeInTheDocument();
    expect(await screen.findByText("Incident resolved")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("failed resolve keeps the dialog open and shows an error", async () => {
    fetchIncident.mockResolvedValue(fixture());
    resolveIncident.mockRejectedValue({
      response: {
        data: { message: "You do not have permission to perform this action" },
      },
    });
    renderDetail();

    await heading("Payment API returning HTTP 500 errors");
    await userEvent.click(
      screen.getByRole("button", { name: "Mark Resolved" })
    );

    const dialog = await screen.findByRole("dialog", {
      name: "Resolve incident",
    });
    await userEvent.type(
      within(dialog).getByLabelText("Resolution notes"),
      "Tried to resolve"
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Confirm resolve" })
    );

    const alert = await within(dialog).findByRole("alert");
    expect(alert).toHaveTextContent(
      "You do not have permission to perform this action"
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.queryByText("Incident resolved")).toBeNull();
    expect(screen.getByText("Open")).toBeInTheDocument();
  });

  it("assigned Engineer posts a note and the timeline refreshes", async () => {
    const created = fixture({ status: "Investigating" });
    const updated = fixture({
      status: "Investigating",
      activity: [
        ...created.activity,
        {
          id: "l2",
          type: "note",
          actor: { id: "e1", name: "Rahul Mehta", role: "Engineer" },
          message: "Checked gateway logs",
          createdAt: "2026-12-19T09:00:00.000Z",
        },
      ],
    });
    fetchIncident
      .mockResolvedValueOnce(created)
      .mockResolvedValueOnce(updated);
    addNote.mockResolvedValue(updated);
    renderDetail();

    await heading("Payment API returning HTTP 500 errors");
    const postButton = screen.getByRole("button", { name: "Post note" });
    expect(postButton).toBeDisabled();

    const textarea = screen.getByLabelText("Add a note");
    await userEvent.type(textarea, "Checked gateway logs");
    expect(postButton).toBeEnabled();
    await userEvent.click(postButton);

    expect(addNote).toHaveBeenCalledWith("i1", "Checked gateway logs");
    expect(await screen.findByText("Checked gateway logs")).toBeInTheDocument();
    expect(screen.getByLabelText("Add a note")).toHaveValue("");
    expect(await screen.findByText("Note added")).toBeInTheDocument();
  });

  it("Admin deletes after confirming and returns to the incidents list", async () => {
    setUser(admin);
    fetchIncident.mockResolvedValue(fixture());
    deleteIncident.mockResolvedValue({ message: "Incident deleted" });
    renderDetail();

    await heading("Payment API returning HTTP 500 errors");
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));

    const dialog = await screen.findByRole("dialog", {
      name: "Delete incident?",
    });
    expect(
      within(dialog).getByText("Payment API returning HTTP 500 errors")
    ).toBeInTheDocument();
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Delete incident" })
    );

    expect(deleteIncident).toHaveBeenCalledWith("i1");
    expect(
      await screen.findByText("Incidents list page")
    ).toBeInTheDocument();
    expect(await screen.findByText("Incident deleted")).toBeInTheDocument();
  });

  it("resolved incident shows notes without action bar or composer", async () => {
    setUser(admin);
    fetchIncident.mockResolvedValue(
      fixture({
        status: "Resolved",
        resolutionNotes: "Patched gateway timeout",
        resolvedAt: "2026-12-19T11:00:00.000Z",
      })
    );
    renderDetail();

    await heading("Payment API returning HTTP 500 errors");

    expect(screen.getByText("Patched gateway timeout")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Start Investigating" })
    ).toBeNull();
    expect(screen.queryByRole("button", { name: "Mark Resolved" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Post note" })).toBeNull();
    expect(screen.queryByLabelText("Add a note")).toBeNull();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  });
});
