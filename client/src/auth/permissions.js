import { ROLES } from "../lib/constants.js";

export function isAdmin(user) {
  return user?.role === ROLES.ADMIN;
}

export function isAdminOrLead(user) {
  return user?.role === ROLES.ADMIN || user?.role === ROLES.TEAM_LEAD;
}

export function canViewAnalytics(user) {
  return isAdmin(user);
}

export function canViewIncident(user, incident) {
  if (!user || !incident) return false;
  if (isAdminOrLead(user)) return true;
  return (
    incident.assignee?.id === user.id || incident.reporter?.id === user.id
  );
}

export function canEditDetails(user) {
  return isAdminOrLead(user);
}

export function canChangeSeverity(user) {
  return isAdminOrLead(user);
}

export function canAssign(user) {
  return isAdminOrLead(user);
}

export function canDeleteIncident(user) {
  return isAdmin(user);
}

export function canAssignOnCreate(user) {
  return isAdminOrLead(user);
}

export function canChangeStatus(user, incident) {
  if (!user || !incident) return false;
  if (isAdminOrLead(user)) return true;
  return (
    user.role === ROLES.ENGINEER && incident.assignee?.id === user.id
  );
}

export function canAddNote(user, incident) {
  return canChangeStatus(user, incident);
}

export function canResolve(user, incident) {
  if (!incident || incident.status === "Resolved") return false;
  return canChangeStatus(user, incident);
}

export function homePathFor(user) {
  return isAdmin(user) ? "/dashboard" : "/incidents";
}
