import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useToast } from "../ui/Toast.jsx";
import Dialog from "../ui/Dialog.jsx";
import Sidebar from "./Sidebar.jsx";
import Topbar from "./Topbar.jsx";

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    if (location.state?.denied) {
      toast.error("You do not have access to that page");
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate, toast]);

  return (
    <div className="min-h-screen bg-slate-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        <Sidebar />
      </aside>

      <Dialog
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        title="Navigation"
      >
        <div className="-mx-6 -mb-6 overflow-hidden rounded-b-2xl">
          <Sidebar onNavigate={() => setMobileOpen(false)} />
        </div>
      </Dialog>

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Topbar onOpenSidebar={() => setMobileOpen(true)} />
        <main className="flex-1">
          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default AppShell;
