import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app.js";
import Incident from "../models/Incident.js";
import ActivityLog from "../models/ActivityLog.js";
import { makeUser, makeIncident, authHeader } from "./factories.js";

describe("incident lifecycle", () => {
  it("moves Open to Investigating for assigned Engineer only and logs it", async () => {
    const lead = await makeUser({ role: "Team Lead" });
    const eng1 = await makeUser({ role: "Engineer", name: "Rahul" });
    const eng2 = await makeUser({ role: "Engineer", name: "Priya" });
    const inc = await makeIncident({ reporter: lead._id, assignee: eng1._id });
    expect((await request(app).patch(`/api/incidents/${inc._id}/status`).set(authHeader(eng2)).send({ status: "Investigating" })).status).toBe(403);
    expect((await request(app).patch(`/api/incidents/${inc._id}/status`).set(authHeader(eng1)).send({ status: "Resolved" })).status).toBe(400);
    const res = await request(app).patch(`/api/incidents/${inc._id}/status`).set(authHeader(eng1)).send({ status: "Investigating" });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("Investigating");
    const log = await ActivityLog.findOne({ incident: inc._id, type: "status_changed" });
    expect(log.message).toBe("changed status to Investigating");
    expect((await request(app).patch(`/api/incidents/${inc._id}/status`).set(authHeader(eng1)).send({ status: "Investigating" })).status).toBe(400);
  });
  it("adds notes for assigned Engineer, Team Lead, Admin; rejects empty or unassigned", async () => {
    const lead = await makeUser({ role: "Team Lead" });
    const eng1 = await makeUser({ role: "Engineer", name: "Rahul" });
    const eng2 = await makeUser({ role: "Engineer", name: "Priya" });
    const inc = await makeIncident({ reporter: lead._id, assignee: eng1._id });
    const res = await request(app).post(`/api/incidents/${inc._id}/notes`).set(authHeader(eng1)).send({ message: "Checked gateway logs" });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ type: "note", message: "Checked gateway logs", actor: { id: eng1._id.toString(), name: "Rahul", role: "Engineer" } });
    expect((await request(app).post(`/api/incidents/${inc._id}/notes`).set(authHeader(lead)).send({ message: "Escalated to vendor" })).status).toBe(201);
    expect((await request(app).post(`/api/incidents/${inc._id}/notes`).set(authHeader(eng1)).send({ message: "   " })).status).toBe(400);
    expect((await request(app).post(`/api/incidents/${inc._id}/notes`).set(authHeader(eng2)).send({ message: "Nope" })).status).toBe(403);
  });
  it("resolves with required notes, sets resolvedAt, and logs resolved", async () => {
    const lead = await makeUser({ role: "Team Lead" });
    const eng1 = await makeUser({ role: "Engineer", name: "Rahul" });
    const eng2 = await makeUser({ role: "Engineer", name: "Priya" });
    const inc = await makeIncident({ reporter: lead._id, assignee: eng1._id });
    expect((await request(app).post(`/api/incidents/${inc._id}/resolve`).set(authHeader(eng1)).send({ resolutionNotes: "" })).status).toBe(400);
    expect((await request(app).post(`/api/incidents/${inc._id}/resolve`).set(authHeader(eng2)).send({ resolutionNotes: "Done" })).status).toBe(403);
    const res = await request(app).post(`/api/incidents/${inc._id}/resolve`).set(authHeader(eng1)).send({ resolutionNotes: "Restarted pool and raised limit" });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("Resolved");
    expect(res.body.resolutionNotes).toBe("Restarted pool and raised limit");
    expect(res.body.resolvedAt).toBeTruthy();
    expect(await ActivityLog.countDocuments({ incident: inc._id, type: "resolved" })).toBe(1);
    expect((await request(app).post(`/api/incidents/${inc._id}/resolve`).set(authHeader(eng1)).send({ resolutionNotes: "Again" })).status).toBe(400);
    const unassigned = await makeIncident({ reporter: lead._id, assignee: null });
    expect((await request(app).post(`/api/incidents/${unassigned._id}/resolve`).set(authHeader(lead)).send({ resolutionNotes: "Resolved by lead" })).status).toBe(200);
  });
  it("deletes incidents for Admin only and removes logs", async () => {
    const admin = await makeUser({ role: "Admin" });
    const lead = await makeUser({ role: "Team Lead" });
    const inc = await makeIncident({ reporter: admin._id, assignee: null });
    await ActivityLog.create({ incident: inc._id, actor: admin._id, type: "created", message: "reported this incident" });
    expect((await request(app).delete(`/api/incidents/${inc._id}`).set(authHeader(lead))).status).toBe(403);
    const res = await request(app).delete(`/api/incidents/${inc._id}`).set(authHeader(admin));
    expect(res.status).toBe(200);
    expect(await Incident.findById(inc._id)).toBeNull();
    expect(await ActivityLog.countDocuments({ incident: inc._id })).toBe(0);
    expect((await request(app).delete(`/api/incidents/${inc._id}`).set(authHeader(admin))).status).toBe(404);
  });
});
