import mongoose from "mongoose";
import Incident from "../models/Incident.js";
import ActivityLog from "../models/ActivityLog.js";
import User from "../models/User.js";
import { serializeIncident, serializeLog } from "../utils/serialize.js";
import { canViewIncident, canManageIncident } from "../utils/permissions.js";

export { canViewIncident, canManageIncident };

const isAdminOrLead = (user) =>
  user?.role === "Admin" || user?.role === "Team Lead";

export async function populateIncident(id) {
  return Incident.findById(id)
    .populate("assignee", "name email")
    .populate("reporter", "name email");
}

export async function addLog(incident, actor, type, message) {
  return ActivityLog.create({
    incident: incident._id ?? incident,
    actor: actor._id ?? actor,
    type,
    message,
  });
}

export async function listIncidents(req, res) {
  const filter = isAdminOrLead(req.user)
    ? {}
    : { $or: [{ assignee: req.user._id }, { reporter: req.user._id }] };

  const incidents = await Incident.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .populate("assignee", "name email")
    .populate("reporter", "name email");

  res.json(incidents.map(serializeIncident));
}

export async function createIncident(req, res) {
  const { title, description, severity, service, assigneeId } = req.body ?? {};
  let assignee = null;

  if (isAdminOrLead(req.user) && assigneeId) {
    try {
      assignee = await User.findOne({ _id: assigneeId, role: "Engineer" });
    } catch {
      assignee = null;
    }
    if (!assignee) {
      return res.status(400).json({ message: "Assignee must be an Engineer" });
    }
  }

  const incident = await Incident.create({
    title,
    description,
    severity,
    service,
    reporter: req.user._id,
    assignee: assignee ? assignee._id : null,
  });

  await addLog(incident, req.user, "created", "reported this incident");
  if (assignee) {
    await addLog(
      incident,
      req.user,
      "assigned",
      `assigned this incident to ${assignee.name}`
    );
  }

  const populated = await populateIncident(incident._id);
  res.status(201).json(serializeIncident(populated));
}

async function findIncidentOr404(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ message: "Incident not found" });
    return null;
  }
  const incident = await Incident.findById(req.params.id);
  if (!incident) {
    res.status(404).json({ message: "Incident not found" });
    return null;
  }
  return incident;
}

export async function getIncident(req, res) {
  const found = await findIncidentOr404(req, res);
  if (!found) return;

  const incident = await populateIncident(found._id);
  if (!canViewIncident(req.user, incident)) {
    return res
      .status(403)
      .json({ message: "You do not have permission to view this incident" });
  }

  const logs = await ActivityLog.find({ incident: incident._id })
    .sort({ createdAt: 1, _id: 1 })
    .populate("actor", "name role");

  res.json({
    ...serializeIncident(incident),
    activity: logs.map(serializeLog),
  });
}

export async function updateIncident(req, res) {
  const incident = await findIncidentOr404(req, res);
  if (!incident) return;

  const body = req.body ?? {};
  const allowed = ["title", "description", "service"];
  const provided = allowed.filter((key) => body[key] !== undefined);
  if (provided.length === 0) {
    return res.status(400).json({ message: "No fields to update" });
  }
  for (const key of provided) {
    incident[key] = body[key];
  }
  await incident.save();
  await addLog(incident, req.user, "updated", "updated the incident details");

  const populated = await populateIncident(incident._id);
  res.json(serializeIncident(populated));
}

export async function updateSeverity(req, res) {
  const incident = await findIncidentOr404(req, res);
  if (!incident) return;

  incident.severity = req.body?.severity;
  await incident.save();
  await addLog(
    incident,
    req.user,
    "severity_changed",
    `changed severity to ${incident.severity}`
  );

  const populated = await populateIncident(incident._id);
  res.json(serializeIncident(populated));
}

export async function assignIncident(req, res) {
  const incident = await findIncidentOr404(req, res);
  if (!incident) return;

  const { assigneeId } = req.body ?? {};
  let assignee = null;
  if (assigneeId && mongoose.isValidObjectId(assigneeId)) {
    assignee = await User.findOne({ _id: assigneeId, role: "Engineer" });
  }
  if (!assignee) {
    return res.status(400).json({ message: "Assignee must be an Engineer" });
  }

  incident.assignee = assignee._id;
  await incident.save();
  await addLog(
    incident,
    req.user,
    "assigned",
    `assigned this incident to ${assignee.name}`
  );

  const populated = await populateIncident(incident._id);
  res.json(serializeIncident(populated));
}
