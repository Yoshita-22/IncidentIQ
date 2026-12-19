export const ROLES = {
  ADMIN: "Admin",
  TEAM_LEAD: "Team Lead",
  ENGINEER: "Engineer",
};

export const SEVERITIES = ["Critical", "High", "Medium", "Low"];

export const STATUSES = ["Open", "Investigating", "Resolved"];

export const SEVERITY_META = {
  Critical: {
    label: "Critical",
    pillClass: "bg-red-100 text-red-700",
    barClass: "bg-red-500",
  },
  High: {
    label: "High",
    pillClass: "bg-orange-100 text-orange-700",
    barClass: "bg-orange-500",
  },
  Medium: {
    label: "Medium",
    pillClass: "bg-amber-100 text-amber-700",
    barClass: "bg-amber-500",
  },
  Low: {
    label: "Low",
    pillClass: "bg-slate-100 text-slate-600",
    barClass: "bg-slate-400",
  },
};

export const STATUS_META = {
  Open: {
    label: "Open",
    pillClass: "bg-sky-100 text-sky-700",
  },
  Investigating: {
    label: "Investigating",
    pillClass: "bg-amber-100 text-amber-700",
  },
  Resolved: {
    label: "Resolved",
    pillClass: "bg-emerald-100 text-emerald-700",
  },
};

export const DEMO_PASSWORD = "password123";

export const DEMO_ACCOUNTS = [
  { role: "Admin", name: "Asha Rao", email: "admin@incidentiq.dev" },
  { role: "Team Lead", name: "Vikram Shah", email: "lead@incidentiq.dev" },
  { role: "Engineer", name: "Rahul Mehta", email: "engineer@incidentiq.dev" },
];
