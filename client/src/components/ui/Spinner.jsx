import { Loader2 } from "lucide-react";
import { cn } from "../../lib/cn.js";

export function Spinner({ className }) {
  return (
    <Loader2
      className={cn("h-5 w-5 animate-spin text-indigo-600", className)}
      aria-hidden="true"
    />
  );
}

export function FullPageSpinner() {
  return (
    <div
      role="status"
      aria-label="Loading..."
      className="flex min-h-screen items-center justify-center bg-slate-100"
    >
      <Spinner className="h-8 w-8" />
    </div>
  );
}

export default Spinner;
