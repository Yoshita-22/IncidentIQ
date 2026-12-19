import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("./api/auth", () => ({
  loginRequest: vi.fn(),
  fetchMe: vi.fn(),
}));
vi.mock("./api/incidents", () => ({
  fetchIncidents: vi.fn(),
  fetchIncident: vi.fn(),
  createIncident: vi.fn(),
  updateIncident: vi.fn(),
  updateSeverity: vi.fn(),
  assignIncident: vi.fn(),
  startInvestigation: vi.fn(),
  resolveIncident: vi.fn(),
  addNote: vi.fn(),
  deleteIncident: vi.fn(),
}));
vi.mock("./api/users", () => ({ fetchEngineers: vi.fn() }));

import { fetchMe } from "./api/auth";
import { fetchIncidents } from "./api/incidents";
import { fetchEngineers } from "./api/users";
import App from "./App.jsx";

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

function signIn(user) {
  localStorage.setItem("iq_token", "t");
  localStorage.setItem("iq_user", JSON.stringify(user));
  fetchMe.mockResolvedValue(user);
}

function renderApp(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
}

beforeEach(() => {
  localStorage.clear();
  fetchMe.mockReset();
  fetchIncidents.mockReset();
  fetchEngineers.mockReset();
  fetchIncidents.mockResolvedValue([]);
  fetchEngineers.mockResolvedValue([]);
});

describe("App", () => {
  it("unauthenticated visitors are redirected to the sign-in page", async () => {
    renderApp("/incidents");
    expect(
      await screen.findByRole("heading", { name: "Sign in" })
    ).toBeInTheDocument();
    expect(fetchMe).not.toHaveBeenCalled();
  });

  it("Admin lands on the dashboard from the root path", async () => {
    signIn(admin);
    renderApp("/");
    expect(
      await screen.findByRole("heading", { name: "Dashboard" })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Analytics" })).toHaveAttribute(
      "href",
      "/analytics"
    );
  });

  it("Engineer lands on incidents and is blocked from analytics with a toast", async () => {
    signIn(engineer);
    const first = renderApp("/");
    expect(
      await screen.findByRole("heading", { name: "Incidents" })
    ).toBeInTheDocument();
    first.unmount();

    renderApp("/analytics");
    expect(
      await screen.findByRole("heading", { name: "Incidents" })
    ).toBeInTheDocument();
    expect(
      await screen.findByText("You do not have access to that page")
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Analytics" })).toBeNull();
  });

  it("unknown routes render the not-found page with a link home", async () => {
    signIn(admin);
    renderApp("/nope");
    expect(await screen.findByText("Page not found")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /go to home/i })).toHaveAttribute(
      "href",
      "/dashboard"
    );
  });
});
