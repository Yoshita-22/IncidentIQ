import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useParams } from "react-router-dom";

const auth = vi.hoisted(() => ({ current: null }));

vi.mock("../auth/AuthContext", () => ({
  useAuth: () => auth.current,
}));
vi.mock("../api/incidents", () => ({ createIncident: vi.fn() }));
vi.mock("../api/users", () => ({ fetchEngineers: vi.fn() }));

import { createIncident } from "../api/incidents";
import { fetchEngineers } from "../api/users";
import { ToastProvider } from "../components/ui/Toast.jsx";
import NewIncidentPage from "./NewIncidentPage.jsx";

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

function DetailProbe() {
  const { id } = useParams();
  return <div>Detail for {id}</div>;
}

function renderPage() {
  return render(
    <ToastProvider>
      <MemoryRouter initialEntries={["/incidents/new"]}>
        <Routes>
          <Route path="/incidents/new" element={<NewIncidentPage />} />
          <Route path="/incidents/:id" element={<DetailProbe />} />
          <Route path="/incidents" element={<div>Incidents list</div>} />
        </Routes>
      </MemoryRouter>
    </ToastProvider>
  );
}

async function fillRequired() {
  await userEvent.type(
    screen.getByLabelText("Title"),
    "Checkout page times out on mobile"
  );
  await userEvent.type(
    screen.getByLabelText("Description"),
    "Times out after 30s"
  );
  await userEvent.type(
    screen.getByLabelText("Affected service"),
    "Web Checkout"
  );
}

beforeEach(() => {
  setUser(engineer);
  createIncident.mockReset();
  fetchEngineers.mockReset();
  fetchEngineers.mockResolvedValue([]);
});

describe("NewIncidentPage", () => {
  it("validates required fields before calling the API", async () => {
    renderPage();
    await userEvent.click(
      screen.getByRole("button", { name: "Report incident" })
    );
    expect(createIncident).not.toHaveBeenCalled();
    expect(screen.getByText("Title is required")).toBeInTheDocument();
    expect(screen.getByText("Description is required")).toBeInTheDocument();
    expect(screen.getByText("Affected service is required")).toBeInTheDocument();
  });

  it("Admin sees the assignee selector, Engineer does not", async () => {
    fetchEngineers.mockResolvedValue([
      { id: "e1", name: "Rahul Mehta", email: "rahul@x.dev" },
    ]);
    setUser(admin);
    const first = renderPage();
    expect(await screen.findByLabelText("Assignee")).toBeInTheDocument();
    first.unmount();

    setUser(engineer);
    renderPage();
    await waitFor(() => expect(fetchEngineers).toHaveBeenCalled());
    expect(screen.queryByLabelText("Assignee")).toBeNull();
  });

  it("submits the form, creates the incident, toasts, and navigates to the detail page", async () => {
    createIncident.mockResolvedValue({ id: "inc1" });
    renderPage();

    await fillRequired();
    await userEvent.click(
      screen.getByRole("button", { name: "Report incident" })
    );

    expect(createIncident).toHaveBeenCalledWith({
      title: "Checkout page times out on mobile",
      description: "Times out after 30s",
      severity: "Medium",
      service: "Web Checkout",
    });
    expect(createIncident.mock.calls[0][0]).not.toHaveProperty("assigneeId");
    expect(await screen.findByText("Detail for inc1")).toBeInTheDocument();
    expect(await screen.findByText("Incident reported")).toBeInTheDocument();
  });

  it("shows an error toast when the API rejects", async () => {
    createIncident.mockRejectedValue({
      response: { data: { message: "Title is too long" } },
    });
    renderPage();

    await fillRequired();
    await userEvent.click(
      screen.getByRole("button", { name: "Report incident" })
    );

    expect(await screen.findByText("Title is too long")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Report incident" })
    ).toBeInTheDocument();
  });
});
