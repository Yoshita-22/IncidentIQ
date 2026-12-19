import { NavLink } from "react-router-dom";
import {
  BarChart3,
  LayoutDashboard,
  ListChecks,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "../../auth/AuthContext.jsx";
import { isAdmin } from "../../auth/permissions.js";

const NAV_ITEMS = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    adminOnly: true,
  },
  { to: "/analytics", label: "Analytics", icon: BarChart3, adminOnly: true },
  { to: "/incidents", label: "Incidents", icon: ListChecks },
];

export function Sidebar({ onNavigate }) {
  const { user } = useAuth();
  const items = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin(user));

  return (
    <aside className="flex h-full w-64 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-16 items-center gap-2 border-b border-slate-200 px-5">
        <span className="rounded-lg bg-indigo-600 p-1.5 text-white">
          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="text-lg font-semibold tracking-tight text-slate-900">
          IncidentIQ
        </span>
      </div>
      <nav className="flex-1 space-y-1 p-3" aria-label="Main navigation">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={false}
              onClick={() => onNavigate?.()}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition ${
                  isActive
                    ? "bg-indigo-50 font-medium text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100"
                }`
              }
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
      <div className="border-t border-slate-200 px-5 py-4 text-xs text-slate-400">
        Incident management
      </div>
    </aside>
  );
}

export default Sidebar;
