import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, Menu, Plus } from "lucide-react";
import { useAuth } from "../../auth/AuthContext.jsx";
import { initials } from "../../lib/format.js";
import { ROLES } from "../../lib/constants.js";
import Badge from "../ui/Badge.jsx";
import DropdownMenu, { DropdownMenuItem } from "../ui/DropdownMenu.jsx";

const ROLE_BADGE = {
  [ROLES.ADMIN]: "bg-red-100 text-red-700",
  [ROLES.TEAM_LEAD]: "bg-amber-100 text-amber-700",
  [ROLES.ENGINEER]: "bg-sky-100 text-sky-700",
};

export function Topbar({ onOpenSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        aria-label="Open navigation"
        onClick={onOpenSidebar}
        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <div className="flex flex-1 items-center justify-end gap-3">
        <Link
          to="/incidents/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Report Incident
        </Link>

        <DropdownMenu
          trigger={
            <button
              type="button"
              aria-label="Account menu"
              className="flex items-center gap-2 rounded-lg p-1.5 transition hover:bg-slate-100"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                {initials(user?.name)}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-sm font-medium text-slate-800">
                  {user?.name}
                </span>
                <Badge className={`mt-0.5 ${ROLE_BADGE[user?.role] ?? "bg-slate-100 text-slate-600"}`}>
                  {user?.role}
                </Badge>
              </span>
              <ChevronDown
                className="hidden h-4 w-4 text-slate-400 sm:block"
                aria-hidden="true"
              />
            </button>
          }
        >
          <DropdownMenuItem
            onSelect={() => {
              logout();
              navigate("/login");
            }}
          >
            <span className="flex items-center gap-2">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </span>
          </DropdownMenuItem>
        </DropdownMenu>
      </div>
    </header>
  );
}

export default Topbar;
