import Incident from "../models/Incident.js";
import ActivityLog from "../models/ActivityLog.js";
import User from "../models/User.js";
import { serializeIncident } from "../utils/serialize.js";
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
