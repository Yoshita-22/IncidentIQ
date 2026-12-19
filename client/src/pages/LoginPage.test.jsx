import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";

vi.mock("../api/auth", () => ({
  loginRequest: vi.fn(),
  fetchMe: vi.fn(),
}));

import { loginRequest } from "../api/auth";
import { AuthProvider } from "../auth/AuthContext.jsx";
import LoginPage from "./LoginPage.jsx";

const engineer = {
  id: "u1",
  name: "Rahul Mehta",
  email: "engineer@incidentiq.dev",
  role: "Engineer",
};

function renderLogin(entry = "/login") {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/incidents" element={<div>Incidents home</div>} />
          <Route path="/incidents/:id" element={<div>Incident page</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  localStorage.clear();
  loginRequest.mockReset();
});

describe("LoginPage", () => {
  it("submitting credentials signs in and navigates to the role home", async () => {
    loginRequest.mockResolvedValue({ token: "t", user: engineer });
    renderLogin();

    await userEvent.type(
      screen.getByLabelText("Email"),
      "engineer@incidentiq.dev"
    );
    await userEvent.type(screen.getByLabelText("Password"), "password123");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(loginRequest).toHaveBeenCalledWith(
      "engineer@incidentiq.dev",
      "password123"
    );
    expect(await screen.findByText("Incidents home")).toBeInTheDocument();
  });

  it("returns to the originally requested page after login", async () => {
    loginRequest.mockResolvedValue({ token: "t", user: engineer });
    renderLogin({
      pathname: "/login",
      state: { from: { pathname: "/incidents/inc1" } },
    });

    await userEvent.type(
      screen.getByLabelText("Email"),
      "engineer@incidentiq.dev"
    );
    await userEvent.type(screen.getByLabelText("Password"), "password123");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Incident page")).toBeInTheDocument();
  });

  it("shows the server error when login fails", async () => {
    loginRequest.mockRejectedValue({
      response: { data: { message: "Invalid email or password" } },
    });
    renderLogin();

    await userEvent.type(screen.getByLabelText("Email"), "x@incidentiq.dev");
    await userEvent.type(screen.getByLabelText("Password"), "wrong");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email or password"
    );
    expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
  });

  it("demo account button fills email and password", async () => {
    renderLogin();

    await userEvent.click(screen.getByRole("button", { name: /Rahul Mehta/ }));

    expect(screen.getByLabelText("Email")).toHaveValue(
      "engineer@incidentiq.dev"
    );
    expect(screen.getByLabelText("Password")).toHaveValue("password123");
  });
});
