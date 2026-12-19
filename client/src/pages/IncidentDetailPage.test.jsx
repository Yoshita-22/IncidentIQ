import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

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
}));
vi.mock("../api/users", () => ({ fetchEngineers: vi.fn() }));

import {
  fetchIncident,
  updateIncident,
  updateSeverity,
  assignIncident,
  startInvestigation,
} from "../api/incidents";
import { fetchEngineers } from "../api/users";
import { renderWithProviders } from "../test/render.jsx";
import IncidentDetailPage from "./IncidentDetailPage.jsx";

const admin = { id: "a1", name: "Asha Rao", role: "Admin" };
const lead = { id: "l1", name: "Vikram Shah", role: "Team Lead" };
const engineer = { id: "e1", name: "Rahul Mehta", role: "Engineer" };
const reporter = { id: "e2", name: "Priya Nair", role: "Engineer" };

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
  return renderWithProviders(<IncidentDetailPage />, {
    route: "/incidents/i1",
    path: "/incidents/:id",
  });
}

const heading = (name) => screen.findByRole("heading", { name });

beforeEach(() => {
  setUser(engineer);
  fetchIncident.mockReset();
  updateIncident.mockReset();
  updateSeverity.mockReset();
  assignIncident.mockReset();
  startInvestigation.mockReset();
  fetchEngineers.mockReset();
  fetchEngineers.mockResolvedValue([]);
});

describe("IncidentDetailPage", () => {
  it("assigned Engineer sees Start Investigating and Mark Resolved, but no Admin/Lead actions", async () => {
    fetchIncident.mockResolvedValue(fixture());
    renderDetail();

    await heading("Payment API returning HTTP 500 errors");

    expect(
      screen.getByRole("button", { name: "Start Investigating" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Mark Resolved" })
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit details" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
    expect(screen.queryByRole("combobox", { name: "Severity" })).toBeNull();
    expect(screen.queryByRole("combobox", { name: "Assignee" })).toBeNull();

    const logItem = screen.getByText("reported this incident").closest("li");
    expect(logItem).toHaveTextContent("Priya Nair");
    expect(screen.getByText("Payments API")).toBeInTheDocument();
    expect(screen.getByText("Rahul Mehta")).toBeInTheDocument();
    expect(screen.getByText("High")).toBeInTheDocument();
    expect(screen.getByText("Open")).toBeInTheDocument();
  });

  it("Engineer who only reported an unassigned incident sees read-only detail", async () => {
    setUser(reporter);
    fetchIncident.mockResolvedValue(fixture({ assignee: null }));
    renderDetail();

    await heading("Payment API returning HTTP 500 errors");

    expect(
      screen.queryByRole("button", { name: "Start Investigating" })
    ).toBeNull();
    expect(screen.queryByRole("button", { name: "Mark Resolved" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Edit details" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
    expect(screen.getByText("Unassigned")).toBeInTheDocument();
    expect(screen.getByText("reported this incident")).toBeInTheDocument();
  });

  it("Admin sees all actions; Team Lead does not see Delete", async () => {
    fetchEngineers.mockResolvedValue([
      { id: "e1", name: "Rahul Mehta", email: "r@x.dev" },
    ]);

    setUser(admin);
    fetchIncident.mockResolvedValue(fixture());
    const first = renderDetail();
    await heading("Payment API returning HTTP 500 errors");

    expect(
      screen.getByRole("button", { name: "Edit details" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Mark Resolved" })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: "Severity" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: "Assignee" })
    ).toBeInTheDocument();
    first.unmount();

    setUser(lead);
    renderDetail();
    await heading("Payment API returning HTTP 500 errors");

    expect(
      screen.getByRole("button", { name: "Edit details" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Mark Resolved" })
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
    expect(
      screen.getByRole("combobox", { name: "Severity" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: "Assignee" })
    ).toBeInTheDocument();
  });

  it("Start Investigating calls the API, refreshes the incident and timeline, and toasts", async () => {
    const created = fixture();
    const updated = fixture({
      status: "Investigating",
      activity: [
        ...created.activity,
        {
          id: "l2",
          type: "status_changed",
          actor: { id: "e1", name: "Rahul Mehta", role: "Engineer" },
          message: "changed status to Investigating",
          createdAt: "2026-12-19T09:00:00.000Z",
        },
      ],
    });
    fetchIncident
      .mockResolvedValueOnce(created)
      .mockResolvedValueOnce(updated);
    startInvestigation.mockResolvedValue(updated);
    renderDetail();

    await heading("Payment API returning HTTP 500 errors");
    await userEvent.click(
      screen.getByRole("button", { name: "Start Investigating" })
    );

    expect(startInvestigation).toHaveBeenCalledWith("i1");
    expect(
      await screen.findByText("changed status to Investigating")
    ).toBeInTheDocument();
    expect(screen.getByText("Investigating")).toBeInTheDocument();
    expect(
      await screen.findByText("Incident moved to Investigating")
    ).toBeInTheDocument();
    expect(fetchIncident).toHaveBeenCalledTimes(2);
  });

  it("Edit details opens the dialog, saves, refreshes, and toasts", async () => {
    setUser(lead);
    const created = fixture();
    const updated = fixture({ title: "Payment API returning 502 errors" });
    fetchIncident
      .mockResolvedValueOnce(created)
      .mockResolvedValueOnce(updated);
    updateIncident.mockResolvedValue(updated);
    renderDetail();

    await heading("Payment API returning HTTP 500 errors");
    await userEvent.click(
      screen.getByRole("button", { name: "Edit details" })
    );

    const dialog = await screen.findByRole("dialog", {
      name: "Edit incident details",
    });
    const titleInput = within(dialog).getByLabelText("Title");
    await userEvent.clear(titleInput);
    await userEvent.type(titleInput, "Payment API returning 502 errors");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Save changes" })
    );

    expect(updateIncident).toHaveBeenCalledWith("i1", {
      title: "Payment API returning 502 errors",
      description: "Card payments fail",
      service: "Payments API",
    });
    expect(
      await heading("Payment API returning 502 errors")
    ).toBeInTheDocument();
    expect(await screen.findByText("Incident updated")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("resolved detail shows resolution notes and hides lifecycle actions", async () => {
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
    expect(screen.queryByLabelText("Add a note")).toBeNull();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  });
});
