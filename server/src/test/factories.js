import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Incident from "../models/Incident.js";

let seq = 0;

export async function makeUser({
  name = "Test User",
  email,
  role = "Engineer",
  password = "password123",
} = {}) {
  seq += 1;
  const passwordHash = await bcrypt.hash(password, 4);
  return User.create({
    name,
    email: email ?? `user-${Date.now()}-${seq}@test.dev`,
    passwordHash,
    role,
  });
}

export function authHeader(user) {
  const token = jwt.sign(
    { sub: user._id.toString() },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
  return { Authorization: `Bearer ${token}` };
}

export async function makeIncident({
  reporter,
  assignee = null,
  ...fields
} = {}) {
  if (!reporter) {
    reporter = await makeUser({ role: "Admin", name: "Reporter" });
  }
  const reporterId = reporter._id ?? reporter;
  const assigneeId = assignee?._id ?? assignee;
  return Incident.create({
    title: "Test incident",
    description: "Test description",
    service: "Test Service",
    severity: "Medium",
    status: "Open",
    reporter: reporterId,
    assignee: assigneeId,
    ...fields,
  });
}
