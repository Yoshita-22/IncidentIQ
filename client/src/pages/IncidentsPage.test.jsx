import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const auth = vi.hoisted(() => ({ current: null }));

vi.mock("../auth/AuthContext", () => ({
  useAuth: () => auth.current,
}));
vi.mock("../api/incidents", () => ({ fetchIncidents: vi.fn() }));
vi.mock("../api/users", () => ({ fetchEngineers: vi.fn() }));

import { fetchIncidents } from "../api/incidents";
import { fetchEngineers } from "../api/users";
import { renderWithProviders } from "../test/render.jsx";
import IncidentsPage from "./IncidentsPage.jsx";

const admin = {
  id: "a1",
  name: "Asha Rao",
  email: "admin@incidentiq.dev",
  role: "Admin",
};
const engineer = {
  id: "e1",
  name: "Rahul Mehta",
  email: "engineer@incidentiq.dev",
  role: "Engineer",
};

function setUser(user) {
  auth.current = {
    user,
    booting: false,
    expired: false,
    login: vi.fn(),
    logout: vi.fn(),
  };
}

const baseIncident = {
  id: "i1",
  title: "Payment API returning HTTP 500 errors",
  description: "Card payments fail",
  service: "Payments API",
  severity: "High",
  status: "Open",
  assignee: { id: "e1", name: "Rahul Mehta", email: "r@x.dev" },
  reporter: { id: "r1", name: "Priya Nair", email: "p@x.dev" },
  resolutionNotes: null,
  resolvedAt: null,
  createdAt: "2026-12-19T08:00:00.000Z",
  updatedAt: "2026-12-19T08:00:00.000Z",
};

const secondIncident = {
  ...baseIncident,
  id: "i2",
  title: "Order history endpoint returns 404",
  service: "Orders API",
  severity: "Low",
  status: "Resolved",
  createdAt: "2026-12-18T08:00:00.000Z",
  resolvedAt: "2026-12-18T10:00:00.000Z",
};

function makeIncidents(count) {
  return Array.from({ length: count }, (_, index) => {
    const n = index + 1;
    const label = String(n).padStart(2, "0");
    return {
      ...baseIncident,
      id: `m${n}`,
      title: `Incident ${label}`,
      service: `Service ${label}`,
      createdAt: `2026-12-19T00:${label}:00.000Z`,
      updatedAt: `2026-12-19T00:${label}:00.000Z`,
    };
  });
}

beforeEach(() => {
  setUser(admin);
  fetchIncidents.mockReset();
  fetchEngineers.mockReset();
  fetchEngineers.mockResolvedValue([]);
});

describe("IncidentsPage", () => {
  it("renders fetched incidents filtered by the URL and updates when a chip is removed", async () => {
    fetchIncidents.mockResolvedValue([baseIncident, secondIncident]);
    renderWithProviders(<IncidentsPage />, {
      route: "/incidents?status=Open",
      path: "/incidents",
    });

    expect(
      await screen.findByText("Payment API returning HTTP 500 errors")
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Order history endpoint returns 404")
    ).toBeNull();
    expect(screen.getByText("Status: Open")).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: "Remove filter status" })
    );

    expect(
      await screen.findByText("Order history endpoint returns 404")
    ).toBeInTheDocument();
  });

  it("keeps spaces in the search box and searches service names", async () => {
    fetchIncidents.mockResolvedValue([baseIncident, secondIncident]);
    renderWithProviders(<IncidentsPage />, {
      route: "/incidents",
      path: "/incidents",
    });

    await screen.findByText("Payment API returning HTTP 500 errors");
    const search = screen.getByLabelText("Search incidents");
    await userEvent.type(search, "orders api");

    expect(search).toHaveValue("orders api");
    expect(
      await screen.findByText("Order history endpoint returns 404")
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Payment API returning HTTP 500 errors")
    ).toBeNull();
  });

  it("paginates incidents ten per page and navigates between pages", async () => {
    fetchIncidents.mockResolvedValue(makeIncidents(11));
    renderWithProviders(<IncidentsPage />, {
      route: "/incidents",
      path: "/incidents",
    });

    expect(await screen.findByText("Incident 11")).toBeInTheDocument();
    expect(screen.getByText("Incident 02")).toBeInTheDocument();
    expect(screen.queryByText("Incident 01")).toBeNull();
    expect(screen.getByText("Showing 1–10 of 11")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(await screen.findByText("Incident 01")).toBeInTheDocument();
    expect(screen.queryByText("Incident 11")).toBeNull();
    expect(screen.getByText("Showing 11–11 of 11")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Previous" }));
    expect(await screen.findByText("Incident 11")).toBeInTheDocument();
  });

  it("resets to the first page when filters change", async () => {
    fetchIncidents.mockResolvedValue(makeIncidents(11));
    renderWithProviders(<IncidentsPage />, {
      route: "/incidents?page=2",
      path: "/incidents",
    });

    expect(await screen.findByText("Incident 01")).toBeInTheDocument();
    expect(screen.queryByText("Incident 11")).toBeNull();

    await userEvent.type(screen.getByLabelText("Search incidents"), "incident");

    expect(await screen.findByText("Incident 11")).toBeInTheDocument();
    expect(screen.queryByText("Incident 01")).toBeNull();
    expect(screen.getByRole("button", { name: "1" })).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  it("shows the assignee filter to Admin but not to Engineer", async () => {
    setUser(engineer);
    fetchIncidents.mockResolvedValue([baseIncident]);
    const first = renderWithProviders(<IncidentsPage />, {
      route: "/incidents",
      path: "/incidents",
    });
    await screen.findByText("Payment API returning HTTP 500 errors");
    expect(screen.queryByLabelText("Assignee")).toBeNull();
    first.unmount();

    setUser(admin);
    fetchEngineers.mockResolvedValue([
      { id: "e1", name: "Rahul Mehta", email: "r@x.dev" },
    ]);
    renderWithProviders(<IncidentsPage />, {
      route: "/incidents",
      path: "/incidents",
    });
    await screen.findByText("Payment API returning HTTP 500 errors");
    expect(await screen.findByLabelText("Assignee")).toBeInTheDocument();
  });

  it("shows empty states for no incidents and for no matches", async () => {
    setUser(engineer);
    fetchIncidents.mockResolvedValue([]);
    const first = renderWithProviders(<IncidentsPage />, {
      route: "/incidents",
      path: "/incidents",
    });
    expect(await screen.findByText("No incidents yet")).toBeInTheDocument();
    first.unmount();

    setUser(admin);
    fetchIncidents.mockResolvedValue([
      { ...baseIncident, severity: "Medium", status: "Open" },
    ]);
    renderWithProviders(<IncidentsPage />, {
      route: "/incidents?severity=Critical",
      path: "/incidents",
    });
    expect(
      await screen.findByText("No incidents match these filters")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Clear filters" })
    ).toBeInTheDocument();
  });
});
