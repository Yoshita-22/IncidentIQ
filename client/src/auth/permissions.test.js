import { describe, it, expect } from "vitest";
import {
  isAdmin,
  isAdminOrLead,
  canViewAnalytics,
  canViewIncident,
  canEditDetails,
  canChangeSeverity,
  canAssign,
  canDeleteIncident,
  canAssignOnCreate,
  canChangeStatus,
  canAddNote,
  canResolve,
  homePathFor,
} from "./permissions.js";

const incident = (overrides = {}) => ({
  id: "i1",
  status: "Open",
  assignee: { id: "e1", name: "Rahul Mehta" },
  reporter: { id: "r1", name: "Priya Nair" },
  ...overrides,
});

describe("permissions", () => {
  it("Admin can view, edit, assign, change status, resolve, delete and see analytics", () => {
    const admin = { id: "a1", role: "Admin" };
    const inc = incident();
    expect(isAdmin(admin)).toBe(true);
    expect(isAdminOrLead(admin)).toBe(true);
    expect(canViewAnalytics(admin)).toBe(true);
    expect(canViewIncident(admin, inc)).toBe(true);
    expect(canEditDetails(admin)).toBe(true);
    expect(canChangeSeverity(admin)).toBe(true);
    expect(canAssign(admin)).toBe(true);
    expect(canDeleteIncident(admin)).toBe(true);
    expect(canAssignOnCreate(admin)).toBe(true);
    expect(canChangeStatus(admin, inc)).toBe(true);
    expect(canAddNote(admin, inc)).toBe(true);
    expect(canResolve(admin, inc)).toBe(true);
  });

  it("Team Lead can view any incident, manage status, no delete, no analytics", () => {
    const lead = { id: "l1", role: "Team Lead" };
    const inc = incident({ assignee: null });
    expect(isAdminOrLead(lead)).toBe(true);
    expect(canViewIncident(lead, inc)).toBe(true);
    expect(canChangeStatus(lead, inc)).toBe(true);
    expect(canAddNote(lead, inc)).toBe(true);
    expect(canResolve(lead, inc)).toBe(true);
    expect(canEditDetails(lead)).toBe(true);
    expect(canChangeSeverity(lead)).toBe(true);
    expect(canAssign(lead)).toBe(true);
    expect(canAssignOnCreate(lead)).toBe(true);
    expect(canDeleteIncident(lead)).toBe(false);
    expect(canViewAnalytics(lead)).toBe(false);
  });

  it("assigned Engineer can view and act on the incident but cannot manage details", () => {
    const eng = { id: "e1", role: "Engineer" };
    const inc = incident();
    expect(canViewIncident(eng, inc)).toBe(true);
    expect(canChangeStatus(eng, inc)).toBe(true);
    expect(canAddNote(eng, inc)).toBe(true);
    expect(canResolve(eng, inc)).toBe(true);
    expect(canEditDetails(eng)).toBe(false);
    expect(canChangeSeverity(eng)).toBe(false);
    expect(canAssign(eng)).toBe(false);
    expect(canDeleteIncident(eng)).toBe(false);
    expect(canViewAnalytics(eng)).toBe(false);
    expect(canAssignOnCreate(eng)).toBe(false);
  });

  it("reporting Engineer can view an unassigned incident but cannot act on it", () => {
    const eng = { id: "r1", role: "Engineer" };
    const inc = incident({ assignee: null, reporter: { id: "r1", name: "Rahul" } });
    expect(canViewIncident(eng, inc)).toBe(true);
    expect(canChangeStatus(eng, inc)).toBe(false);
    expect(canAddNote(eng, inc)).toBe(false);
    expect(canResolve(eng, inc)).toBe(false);
  });

  it("unrelated Engineer cannot view the incident", () => {
    const eng = { id: "e9", role: "Engineer" };
    expect(canViewIncident(eng, incident())).toBe(false);
    expect(canViewIncident(null, incident())).toBe(false);
  });

  it("resolved incidents cannot be resolved again", () => {
    const admin = { id: "a1", role: "Admin" };
    expect(canResolve(admin, incident({ status: "Resolved" }))).toBe(false);
  });

  it("homePathFor sends Admin to the dashboard and everyone else to incidents", () => {
    expect(homePathFor({ role: "Admin" })).toBe("/dashboard");
    expect(homePathFor({ role: "Team Lead" })).toBe("/incidents");
    expect(homePathFor({ role: "Engineer" })).toBe("/incidents");
  });
});
