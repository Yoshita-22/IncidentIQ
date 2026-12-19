import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app.js";
import ActivityLog from "../models/ActivityLog.js";
import { makeUser, makeIncident, authHeader } from "./factories.js";

describe("incident detail and management", () => {
  it("returns incident with chronological activity and enforces view scope", async () => {
    const admin = await makeUser({ role: "Admin" });
    const eng1 = await makeUser({ role: "Engineer" });
    const eng2 = await makeUser({ role: "Engineer" });
    const inc = await makeIncident({ reporter: admin._id, assignee: eng1._id });
    await ActivityLog.create({ incident: inc._id, actor: admin._id, type: "created", message: "reported this incident" });
    await ActivityLog.create({ incident: inc._id, actor: eng1._id, type: "note", message: "Looking into it" });
    const res = await request(app).get(`/api/incidents/${inc._id}`).set(authHeader(admin));
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(inc._id.toString());
    expect(res.body.activity.map((l) => l.type)).toEqual(["created", "note"]);
    expect(res.body.activity[1].actor).toEqual({ id: eng1._id.toString(), name: eng1.name, role: "Engineer" });
    expect((await request(app).get(`/api/incidents/${inc._id}`).set(authHeader(eng1))).status).toBe(200);
    expect((await request(app).get(`/api/incidents/${inc._id}`).set(authHeader(eng2))).status).toBe(403);
    expect((await request(app).get("/api/incidents/000000000000000000000000").set(authHeader(admin))).status).toBe(404);
    expect((await request(app).get("/api/incidents/not-an-id").set(authHeader(admin))).status).toBe(404);
  });
  it("updates details for Admin/Team Lead only and logs updated", async () => {
    const lead = await makeUser({ role: "Team Lead" });
    const eng = await makeUser({ role: "Engineer" });
    const inc = await makeIncident({ reporter: lead._id, assignee: eng._id });
    const res = await request(app).patch(`/api/incidents/${inc._id}`).set(authHeader(lead)).send({ title: "New title", service: "Search API" });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe("New title");
    expect(res.body.service).toBe("Search API");
    expect(await ActivityLog.countDocuments({ incident: inc._id, type: "updated" })).toBe(1);
    expect((await request(app).patch(`/api/incidents/${inc._id}`).set(authHeader(eng)).send({ title: "X" })).status).toBe(403);
    expect((await request(app).patch(`/api/incidents/${inc._id}`).set(authHeader(lead)).send({})).status).toBe(400);
  });
  it("changes severity for Admin/Team Lead only", async () => {
    const admin = await makeUser({ role: "Admin" });
    const eng = await makeUser({ role: "Engineer" });
    const inc = await makeIncident({ reporter: admin._id, assignee: eng._id });
    const res = await request(app).patch(`/api/incidents/${inc._id}/severity`).set(authHeader(admin)).send({ severity: "Critical" });
    expect(res.status).toBe(200);
    expect(res.body.severity).toBe("Critical");
    expect((await ActivityLog.find({ incident: inc._id, type: "severity_changed" }))[0].message).toBe("changed severity to Critical");
    expect((await request(app).patch(`/api/incidents/${inc._id}/severity`).set(authHeader(eng)).send({ severity: "Low" })).status).toBe(403);
    expect((await request(app).patch(`/api/incidents/${inc._id}/severity`).set(authHeader(admin)).send({ severity: "Urgent" })).status).toBe(400);
  });
  it("assigns and reassigns to an engineer", async () => {
    const lead = await makeUser({ role: "Team Lead" });
    const eng1 = await makeUser({ role: "Engineer", name: "Rahul" });
    const eng2 = await makeUser({ role: "Engineer", name: "Priya" });
    const inc = await makeIncident({ reporter: lead._id, assignee: null });
    const res = await request(app).patch(`/api/incidents/${inc._id}/assign`).set(authHeader(lead)).send({ assigneeId: eng1._id.toString() });
    expect(res.status).toBe(200);
    expect(res.body.assignee.id).toBe(eng1._id.toString());
    const res2 = await request(app).patch(`/api/incidents/${inc._id}/assign`).set(authHeader(lead)).send({ assigneeId: eng2._id.toString() });
    expect(res2.body.assignee.id).toBe(eng2._id.toString());
    const logs = await ActivityLog.find({ incident: inc._id, type: "assigned" }).sort({ createdAt: 1, _id: 1 });
    expect(logs.map((l) => l.message)).toEqual(["assigned this incident to Rahul", "assigned this incident to Priya"]);
    expect((await request(app).patch(`/api/incidents/${inc._id}/assign`).set(authHeader(lead)).send({ assigneeId: lead._id.toString() })).status).toBe(400);
    expect((await request(app).patch(`/api/incidents/${inc._id}/assign`).set(authHeader(eng1)).send({ assigneeId: eng2._id.toString() })).status).toBe(403);
  });
});
