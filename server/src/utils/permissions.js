const idOf = (ref) => {
  if (!ref) return null;
  if (ref._id) return ref._id.toString();
  return ref.toString();
};

const isAdminOrLead = (user) =>
  user?.role === "Admin" || user?.role === "Team Lead";

export function canViewIncident(user, incident) {
  if (!user || !incident) return false;
  if (isAdminOrLead(user)) return true;
  const userId = user._id ? user._id.toString() : String(user.id);
  return (
    idOf(incident.assignee) === userId || idOf(incident.reporter) === userId
  );
}

export function canManageIncident(user, incident) {
  if (!user || !incident) return false;
  if (isAdminOrLead(user)) return true;
  if (user.role !== "Engineer") return false;
  const userId = user._id ? user._id.toString() : String(user.id);
  return idOf(incident.assignee) === userId;
}
