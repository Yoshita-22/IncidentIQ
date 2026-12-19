import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("../api/incidents", () => ({ fetchIncidents: vi.fn() }));

import { fetchIncidents } from "../api/incidents";
import { renderWithProviders } from "../test/render.jsx";
import DashboardPage from "./DashboardPage.jsx";
import AnalyticsPage from "./AnalyticsPage.jsx";

function makeIncident(id, index, overrides = {}) {
  const hour = String(index).padStart(2, "0");
  return {
    id,
    title: `Incident ${id}`,
    description: "Something went wrong",
    service: "Core API",
    severity: "Medium",
    status: "Open",
    assignee: { id: "e1", name: "Rahul Mehta", email: "r@x.dev" },
    reporter: { id: "e2", name: "Priya Nair", email: "p@x.dev" },
    resolutionNotes: null,
    resolvedAt: null,
    createdAt: `2026-12-19T${hour}:00:00.000Z`,
    updatedAt: `2026-12-19T${hour}:00:00.000Z`,
    ...overrides,
  };
}

const kpi = (label) => within(screen.getByRole("group", { name: label }));

beforeEach(() => {
  fetchIncidents.mockReset();
});

describe("DashboardPage", () => {
  const titles = [
    "Alpha outage",
    "Bravo latency",
    "Charlie crash",
    "Delta data loss",
    "Echo errors",
    "Foxtrot failure",
    "Golf glitch",
  ];

  const dashboardFixture = () => [
    makeIncident("i4", 4, {
      title: titles[3],
      status: "Resolved",
      severity: "Medium",
      resolvedAt: "2026-12-19T06:00:00.000Z",
    }),
    makeIncident("i1", 1, { title: titles[0], status: "Open", severity: "Low" }),
    makeIncident("i7", 7, {
      title: titles[6],
      status: "Open",
      severity: "Low",
      assignee: null,
    }),
    makeIncident("i2", 2, {
      title: titles[1],
      status: "Open",
      severity: "Medium",
    }),
    makeIncident("i6", 6, {
      title: titles[5],
      status: "Investigating",
      severity: "Critical",
    }),
    makeIncident("i3", 3, {
      title: titles[2],
      status: "Investigating",
      severity: "High",
    }),
    makeIncident("i5", 5, { title: titles[4], status: "Open", severity: "High" }),
  ];

  it("Dashboard shows KPI counts, severity breakdown, and the five most recent incidents", async () => {
    fetchIncidents.mockResolvedValue(dashboardFixture());
    renderWithProviders(<DashboardPage />, {
      route: "/dashboard",
      path: "/dashboard",
    });

    expect(
      await screen.findByRole("heading", { name: "Dashboard" })
    ).toBeInTheDocument();

    await screen.findByRole("group", { name: "Total" });
    expect(kpi("Total").getByText("7")).toBeInTheDocument();
    expect(kpi("Open").getByText("4")).toBeInTheDocument();
    expect(kpi("Investigating").getByText("2")).toBeInTheDocument();
    expect(kpi("Resolved").getByText("1")).toBeInTheDocument();

    const rows = within(
      screen.getByRole("list", { name: "Severity breakdown" })
    )
      .getAllByRole("listitem")
      .map((row) => row.textContent);
    expect(rows[0]).toMatch(/Critical\s*1 · 14%/);
    expect(rows[1]).toMatch(/High\s*2 · 29%/);
    expect(rows[2]).toMatch(/Medium\s*2 · 29%/);
    expect(rows[3]).toMatch(/Low\s*2 · 29%/);

    const links = screen.getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/incidents/i7",
      "/incidents/i6",
      "/incidents/i5",
      "/incidents/i4",
      "/incidents/i3",
    ]);
    expect(screen.getByText("Golf glitch")).toBeInTheDocument();
    expect(screen.getByText("Charlie crash")).toBeInTheDocument();
    expect(screen.queryByText("Alpha outage")).toBeNull();
    expect(screen.queryByText("Bravo latency")).toBeNull();
    expect(screen.getByText("Unassigned")).toBeInTheDocument();
  });

  it("Dashboard shows an error state with working Retry", async () => {
    fetchIncidents
      .mockRejectedValueOnce(new Error("network down"))
      .mockResolvedValueOnce([]);
    renderWithProviders(<DashboardPage />, {
      route: "/dashboard",
      path: "/dashboard",
    });

    expect(
      await screen.findByText("Could not load incidents")
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("No incidents yet")).toBeInTheDocument();
    expect(fetchIncidents).toHaveBeenCalledTimes(2);
    expect(kpi("Total").getByText("0")).toBeInTheDocument();
  });
});

describe("AnalyticsPage", () => {
  const analyticsFixture = () => [
    makeIncident("i1", 1, {
      status: "Open",
      severity: "Critical",
      createdAt: "2026-12-19T00:00:00.000Z",
    }),
    makeIncident("i2", 2, {
      status: "Investigating",
      severity: "High",
      createdAt: "2026-12-19T00:00:00.000Z",
    }),
    makeIncident("i3", 3, {
      status: "Resolved",
      severity: "Medium",
      createdAt: "2026-12-19T00:00:00.000Z",
      resolvedAt: "2026-12-19T02:00:00.000Z",
      resolutionNotes: "Fixed",
    }),
    makeIncident("i4", 4, {
      status: "Resolved",
      severity: "Low",
      createdAt: "2026-12-19T00:00:00.000Z",
      resolvedAt: "2026-12-19T04:00:00.000Z",
      resolutionNotes: "Fixed",
    }),
  ];

  it("Analytics shows MTTR, resolution share, and severity distribution", async () => {
    fetchIncidents.mockResolvedValue(analyticsFixture());
    renderWithProviders(<AnalyticsPage />, {
      route: "/analytics",
      path: "/analytics",
    });

    expect(
      await screen.findByRole("heading", { name: "Analytics" })
    ).toBeInTheDocument();
    expect(await screen.findByText("3h")).toBeInTheDocument();
    expect(screen.getByText("MTTR")).toBeInTheDocument();
    expect(screen.getByText("50%")).toBeInTheDocument();
    expect(screen.getByText("Resolved 2")).toBeInTheDocument();
    expect(screen.getByText("Unresolved 2")).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "Severity distribution" })
    ).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "Severity breakdown" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(4);
    expect(within(list).getAllByText("1 · 25%")).toHaveLength(4);
  });

  it("Analytics renders safely with zero incidents", async () => {
    fetchIncidents.mockResolvedValue([]);
    const { container } = renderWithProviders(<AnalyticsPage />, {
      route: "/analytics",
      path: "/analytics",
    });

    expect(
      await screen.findByRole("heading", { name: "Analytics" })
    ).toBeInTheDocument();
    expect(await screen.findByText("—")).toBeInTheDocument();
    expect(
      screen.getByText("No resolved incidents yet")
    ).toBeInTheDocument();
    expect(screen.getByText("0%")).toBeInTheDocument();
    expect(screen.getByText("Resolved 0")).toBeInTheDocument();
    expect(screen.getByText("Unresolved 0")).toBeInTheDocument();
    expect(screen.getByText("No incidents yet")).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/NaN|undefined/);
  });
});
