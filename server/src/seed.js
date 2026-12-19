import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Incident from "./models/Incident.js";
import ActivityLog from "./models/ActivityLog.js";

const h = 3600_000;

async function seedLog(incident, actor, type, message, at) {
  const log = await ActivityLog.create({
    incident: incident._id,
    actor: actor._id,
    type,
    message,
  });
  await ActivityLog.collection.updateOne(
    { _id: log._id },
    { $set: { createdAt: at, updatedAt: at } }
  );
  return log;
}

async function seedIncident({
  title,
  description,
  service,
  severity,
  status,
  assignee = null,
  reporter,
  createdHoursAgo,
  resolutionNotes = null,
  resolvedHoursAgo = null,
  now,
}) {
  const resolvedAt =
    resolvedHoursAgo !== null ? new Date(now - resolvedHoursAgo * h) : null;
  const incident = await Incident.create({
    title,
    description,
    service,
    severity,
    status,
    assignee: assignee ? assignee._id : null,
    reporter: reporter._id,
    resolutionNotes,
    resolvedAt,
  });
  const createdAt = new Date(now - createdHoursAgo * h);
  await Incident.collection.updateOne(
    { _id: incident._id },
    { $set: { createdAt, updatedAt: createdAt } }
  );
  return incident;
}

export async function seedDatabase() {
  await Promise.all([
    ActivityLog.deleteMany({}),
    Incident.deleteMany({}),
    User.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash("password123", 10);
  const [asha, vikram, rahul, priya] = await User.create([
    {
      name: "Asha Rao",
      email: "admin@incidentiq.dev",
      passwordHash,
      role: "Admin",
    },
    {
      name: "Vikram Shah",
      email: "lead@incidentiq.dev",
      passwordHash,
      role: "Team Lead",
    },
    {
      name: "Rahul Mehta",
      email: "engineer@incidentiq.dev",
      passwordHash,
      role: "Engineer",
    },
    {
      name: "Priya Nair",
      email: "engineer2@incidentiq.dev",
      passwordHash,
      role: "Engineer",
    },
  ]);

  const now = Date.now();
  const at = (hoursAgo) => new Date(now - hoursAgo * h);

  const incidents = [];

  // 1. Payment API returning HTTP 500 errors — High, Investigating, Rahul
  const payment = await seedIncident({
    title: "Payment API returning HTTP 500 errors",
    description:
      "Card payments fail at the gateway with HTTP 500 errors. Affects roughly one in four checkout attempts.",
    service: "Payments API",
    severity: "High",
    status: "Investigating",
    assignee: rahul,
    reporter: priya,
    createdHoursAgo: 5,
    now,
  });
  await seedLog(payment, priya, "created", "reported this incident", at(5));
  await seedLog(payment, vikram, "assigned", "assigned this incident to Rahul Mehta", at(4.8));
  await seedLog(payment, rahul, "status_changed", "changed status to Investigating", at(4));
  await seedLog(
    payment,
    rahul,
    "note",
    "Reproduced with a sandbox card payment; gateway timeouts visible in logs.",
    at(3.5)
  );
  incidents.push(payment);

  // 2. Checkout page times out on mobile — Medium, Open, unassigned
  const checkout = await seedIncident({
    title: "Checkout page times out on mobile",
    description:
      "The checkout page hangs for over 30 seconds on mobile networks and then fails to load.",
    service: "Web Checkout",
    severity: "Medium",
    status: "Open",
    assignee: null,
    reporter: priya,
    createdHoursAgo: 2,
    now,
  });
  await seedLog(checkout, priya, "created", "reported this incident", at(2));
  incidents.push(checkout);

  // 3. Login OTP emails delayed by 15 minutes — High, Open, Priya
  const otp = await seedIncident({
    title: "Login OTP emails delayed by 15 minutes",
    description:
      "One-time password emails arrive around 15 minutes after they are requested, causing login timeouts.",
    service: "Notifications",
    severity: "High",
    status: "Open",
    assignee: priya,
    reporter: vikram,
    createdHoursAgo: 1,
    now,
  });
  await seedLog(otp, vikram, "created", "reported this incident", at(1));
  await seedLog(otp, vikram, "assigned", "assigned this incident to Priya Nair", at(0.9));
  incidents.push(otp);

  // 4. Order history endpoint returns 404 — Low, Resolved, Rahul
  const orders = await seedIncident({
    title: "Order history endpoint returns 404",
    description:
      "Customers cannot view their order history; the endpoint returns 404 for all accounts.",
    service: "Orders API",
    severity: "Low",
    status: "Resolved",
    assignee: rahul,
    reporter: priya,
    createdHoursAgo: 26,
    resolvedHoursAgo: 24,
    resolutionNotes:
      "Fixed the route collision in the Orders service and deployed a patch.",
    now,
  });
  await seedLog(orders, priya, "created", "reported this incident", at(26));
  await seedLog(orders, vikram, "assigned", "assigned this incident to Rahul Mehta", at(25.5));
  await seedLog(orders, rahul, "resolved", "marked the incident as resolved", at(24));
  incidents.push(orders);

  // 5. Search service returning stale inventory — Medium, Investigating, Priya
  const search = await seedIncident({
    title: "Search service returning stale inventory",
    description:
      "Product search shows stock counts from several hours ago, so items appear available when they are sold out.",
    service: "Search",
    severity: "Medium",
    status: "Investigating",
    assignee: priya,
    reporter: asha,
    createdHoursAgo: 8,
    now,
  });
  await seedLog(search, asha, "created", "reported this incident", at(8));
  await seedLog(search, asha, "assigned", "assigned this incident to Priya Nair", at(7.8));
  await seedLog(search, priya, "status_changed", "changed status to Investigating", at(7));
  incidents.push(search);

  // 6. Database connection pool exhausted — Critical, Resolved, Rahul
  const pool = await seedIncident({
    title: "Database connection pool exhausted",
    description:
      "The API stopped accepting requests because all database connections were in use.",
    service: "Core DB",
    severity: "Critical",
    status: "Resolved",
    assignee: rahul,
    reporter: asha,
    createdHoursAgo: 12,
    resolvedHoursAgo: 8,
    resolutionNotes: "Raised pool limit and restarted the connection pool.",
    now,
  });
  await seedLog(pool, asha, "created", "reported this incident", at(12));
  await seedLog(pool, asha, "assigned", "assigned this incident to Rahul Mehta", at(11.9));
  await seedLog(pool, rahul, "status_changed", "changed status to Investigating", at(11));
  await seedLog(pool, rahul, "resolved", "marked the incident as resolved", at(8));
  incidents.push(pool);

  return { users: 4, incidents: incidents.length };
}
