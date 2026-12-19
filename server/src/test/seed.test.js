import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app.js";
import Incident from "../models/Incident.js";
import User from "../models/User.js";
import { seedDatabase } from "../seed.js";

describe("seed", () => {
  it("creates four demo users, six incidents with logs, and admin can log in", async () => {
    const { incidents } = await seedDatabase();
    expect(await User.countDocuments()).toBe(4);
    expect(incidents).toBe(6);
    expect(await Incident.countDocuments({ status: "Resolved" })).toBe(2);
    const res = await request(app).post("/api/auth/login").send({ email: "admin@incidentiq.dev", password: "password123" });
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe("Admin");
    expect(res.body.user.name).toBe("Asha Rao");
  });
});
