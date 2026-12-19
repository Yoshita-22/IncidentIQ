import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app.js";
import ActivityLog from "../models/ActivityLog.js";
import { makeUser, makeIncident, authHeader } from "./factories.js";

describe("incidents scope and creation", () => {
  it("creates an incident with reporter and logs creation + assignment", async () => {
    const admin = await makeUser({ role: "Admin", name: "Asha" });
    const eng = await makeUser({ role: "Engineer", name: "Rahul" });
    const res = await request(app).post("/api/incidents").set(authHeader(admin)).send({
      title: "Payment API returning HTTP 500 errors", description: "Card payments fail", severity: "High", service: "Payments API", assigneeId: eng._id.toString(),
    });
    expect(res.status).toBe(201);
    expect(res.body.assignee.id).toBe(eng._id.toString());
    expect(res.body.reporter.id).toBe(admin._id.toString());
    expect(res.body.status).toBe("Open");
    const logs = await ActivityLog.find({ incident: res.body.id }).sort({ createdAt: 1, _id: 1 });
    expect(logs.map((l) => l.type)).toEqual(["created", "assigned"]);
  });
  it("forces Engineer-created incidents unassigned with reporter self", async () => {
    const eng1 = await makeUser({ role: "Engineer", name: "Rahul" });
    const eng2 = await makeUser({ role: "Engineer", name: "Priya" });
    const res = await request(app).post("/api/incidents").set(authHeader(eng1)).send({
      title: "T", description: "D", severity: "Low", service: "S", assigneeId: eng2._id.toString(),
    });
    expect(res.status).toBe(201);
    expect(res.body.assignee).toBeNull();
    expect(res.body.reporter.id).toBe(eng1._id.toString());
    expect((await ActivityLog.find({ incident: res.body.id })).map((l) => l.type)).toEqual(["created"]);
  });
  it("rejects invalid severity with 400", async () => {
    const admin = await makeUser({ role: "Admin" });
    const res = await request(app).post("/api/incidents").set(authHeader(admin)).send({ title: "T", description: "D", severity: "Urgent", service: "S" });
    expect(res.status).toBe(400);
  });
  it("scopes the incident list by role", async () => {
    const admin = await makeUser({ role: "Admin" });
    const lead = await makeUser({ role: "Team Lead" });
    const eng1 = await makeUser({ role: "Engineer" });
    const eng2 = await makeUser({ role: "Engineer" });
    const a = await makeIncident({ reporter: lead._id, assignee: eng1._id });
    const b = await makeIncident({ reporter: eng1._id, assignee: null });
    const c = await makeIncident({ reporter: lead._id, assignee: eng2._id });
    const ids = (res) => res.body.map((i) => i.id).sort();
    expect(ids(await request(app).get("/api/incidents").set(authHeader(admin)))).toEqual([a, b, c].map((i) => i._id.toString()).sort());
    expect(ids(await request(app).get("/api/incidents").set(authHeader(lead)))).toEqual([a, b, c].map((i) => i._id.toString()).sort());
    expect(ids(await request(app).get("/api/incidents").set(authHeader(eng1)))).toEqual([a, b].map((i) => i._id.toString()).sort());
    expect(ids(await request(app).get("/api/incidents").set(authHeader(eng2)))).toEqual([c._id.toString()]);
  });
  it("lists only engineers, forbidden to Engineers", async () => {
    const admin = await makeUser({ role: "Admin" });
    const lead = await makeUser({ role: "Team Lead" });
    const eng = await makeUser({ role: "Engineer", name: "Rahul" });
    const res = await request(app).get("/api/users/engineers").set(authHeader(lead));
    expect(res.status).toBe(200);
    expect(res.body).toEqual([{ id: eng._id.toString(), name: "Rahul", email: eng.email }]);
    expect((await request(app).get("/api/users/engineers").set(authHeader(admin))).status).toBe(200);
    expect((await request(app).get("/api/users/engineers").set(authHeader(eng))).status).toBe(403);
  });
});
