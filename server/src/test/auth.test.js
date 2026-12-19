import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app.js";
import { makeUser, authHeader } from "./factories.js";

describe("auth", () => {
  it("logs in with valid credentials and returns a public user", async () => {
    const user = await makeUser({ email: "admin@test.dev", role: "Admin", name: "Asha Rao" });
    const res = await request(app).post("/api/auth/login").send({ email: "admin@test.dev", password: "password123" });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({ id: user._id.toString(), name: "Asha Rao", email: "admin@test.dev", role: "Admin" });
  });
  it("rejects a wrong password with 401", async () => {
    await makeUser({ email: "x@test.dev" });
    const res = await request(app).post("/api/auth/login").send({ email: "x@test.dev", password: "wrong" });
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ message: "Invalid email or password" });
  });
  it("returns the signed-in user from /me and rejects missing or invalid tokens", async () => {
    const user = await makeUser({ email: "lead@test.dev", role: "Team Lead" });
    expect((await request(app).get("/api/auth/me").set(authHeader(user))).body.user.email).toBe("lead@test.dev");
    expect((await request(app).get("/api/auth/me")).status).toBe(401);
    expect((await request(app).get("/api/auth/me").set("Authorization", "Bearer nope")).status).toBe(401);
  });
});
