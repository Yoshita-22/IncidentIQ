import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";

vi.mock("../api/auth", () => ({
  loginRequest: vi.fn(),
  fetchMe: vi.fn(),
}));

import { loginRequest, fetchMe } from "../api/auth";
import { AuthProvider, useAuth } from "./AuthContext.jsx";
import { ProtectedRoute } from "./ProtectedRoute.jsx";

const engineer = {
  id: "u1",
  name: "Rahul Mehta",
  email: "engineer@incidentiq.dev",
  role: "Engineer",
};

function Probe() {
  const { user, booting, expired, login, logout } = useAuth();
  if (booting) return <div>booting</div>;
  return (
    <div>
      <div>{user ? user.name : "signed out"}</div>
      {expired && <div>expired</div>}
      <button
        type="button"
        onClick={() => login("engineer@incidentiq.dev", "password123")}
      >
        Do login
      </button>
      <button type="button" onClick={() => logout()}>
        Do logout
      </button>
    </div>
  );
}

function renderAuth(ui) {
  return render(<AuthProvider>{ui}</AuthProvider>);
}

beforeEach(() => {
  localStorage.clear();
  loginRequest.mockReset();
  fetchMe.mockReset();
});

describe("AuthContext", () => {
  it("logs in, stores token and user, and shows the signed-in user", async () => {
    loginRequest.mockResolvedValue({ token: "tok-1", user: engineer });
    renderAuth(<Probe />);
    expect(screen.getByText("signed out")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Do login" }));

    expect(await screen.findByText("Rahul Mehta")).toBeInTheDocument();
    expect(loginRequest).toHaveBeenCalledWith(
      "engineer@incidentiq.dev",
      "password123"
    );
    expect(localStorage.getItem("iq_token")).toBe("tok-1");
    expect(JSON.parse(localStorage.getItem("iq_user")).email).toBe(
      "engineer@incidentiq.dev"
    );
  });

  it("logs out and clears the stored session", async () => {
    loginRequest.mockResolvedValue({ token: "tok-1", user: engineer });
    renderAuth(<Probe />);
    await userEvent.click(screen.getByRole("button", { name: "Do login" }));
    await screen.findByText("Rahul Mehta");

    await userEvent.click(screen.getByRole("button", { name: "Do logout" }));

    expect(await screen.findByText("signed out")).toBeInTheDocument();
    expect(localStorage.getItem("iq_token")).toBeNull();
    expect(localStorage.getItem("iq_user")).toBeNull();
  });

  it("clears the session and marks expired when iq:unauthorized fires", async () => {
    loginRequest.mockResolvedValue({ token: "tok-1", user: engineer });
    renderAuth(<Probe />);
    await userEvent.click(screen.getByRole("button", { name: "Do login" }));
    await screen.findByText("Rahul Mehta");

    window.dispatchEvent(new Event("iq:unauthorized"));

    expect(await screen.findByText("signed out")).toBeInTheDocument();
    expect(screen.getByText("expired")).toBeInTheDocument();
    expect(localStorage.getItem("iq_token")).toBeNull();
    expect(localStorage.getItem("iq_user")).toBeNull();
  });
});

describe("ProtectedRoute", () => {
  it("redirects unauthenticated visitors to the login route", async () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={["/incidents"]}>
          <Routes>
            <Route path="/login" element={<div>Login page</div>} />
            <Route
              path="/incidents"
              element={
                <ProtectedRoute>
                  <div>Private page</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );
    expect(await screen.findByText("Login page")).toBeInTheDocument();
    expect(screen.queryByText("Private page")).toBeNull();
  });

  it("redirects non-Admin users away from admin-only routes", async () => {
    localStorage.setItem("iq_token", "tok-1");
    localStorage.setItem("iq_user", JSON.stringify(engineer));
    fetchMe.mockResolvedValue(engineer);

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={["/dashboard"]}>
          <Routes>
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={["Admin"]}>
                  <div>Dashboard page</div>
                </ProtectedRoute>
              }
            />
            <Route path="/incidents" element={<div>Incidents home</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(await screen.findByText("Incidents home")).toBeInTheDocument();
    expect(screen.queryByText("Dashboard page")).toBeNull();
    await waitFor(() =>
      expect(fetchMe).toHaveBeenCalledTimes(1)
    );
  });
});
