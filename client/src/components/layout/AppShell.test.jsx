import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const auth = vi.hoisted(() => ({ current: null }));

vi.mock("../../auth/AuthContext", () => ({
  useAuth: () => auth.current,
}));

import { ToastProvider } from "../ui/Toast.jsx";
import AppShell from "./AppShell.jsx";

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

function renderShell(entry = "/incidents") {
  return render(
    <ToastProvider>
      <MemoryRouter initialEntries={[entry]}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/incidents" element={<div>Incidents page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </ToastProvider>
  );
}

beforeEach(() => {
  setUser(admin);
});

describe("AppShell", () => {
  it("Admin sees Dashboard, Analytics and Incidents nav links", () => {
    renderShell();
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute(
      "href",
      "/dashboard"
    );
    expect(screen.getByRole("link", { name: "Analytics" })).toHaveAttribute(
      "href",
      "/analytics"
    );
    expect(screen.getByRole("link", { name: "Incidents" })).toHaveAttribute(
      "href",
      "/incidents"
    );
  });

  it("Engineer sees only Incidents in nav", () => {
    setUser(engineer);
    renderShell();
    expect(screen.queryByRole("link", { name: "Dashboard" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Analytics" })).toBeNull();
    expect(screen.getByRole("link", { name: "Incidents" })).toBeInTheDocument();
  });

  it("topbar shows Report Incident link for every role and the user name/role", () => {
    setUser(engineer);
    renderShell();
    expect(
      screen.getByRole("link", { name: /report incident/i })
    ).toHaveAttribute("href", "/incidents/new");
    expect(screen.getByText("Rahul Mehta")).toBeInTheDocument();
    expect(screen.getByText("Engineer")).toBeInTheDocument();
  });

  it("renders nested route content", () => {
    renderShell();
    expect(screen.getByText("Incidents page")).toBeInTheDocument();
  });

  it("shows a toast when redirected away from a forbidden page", async () => {
    setUser(engineer);
    renderShell({ pathname: "/incidents", state: { denied: true } });
    expect(
      await screen.findByText("You do not have access to that page")
    ).toBeInTheDocument();
    expect(screen.getByText("Incidents page")).toBeInTheDocument();
  });
});
