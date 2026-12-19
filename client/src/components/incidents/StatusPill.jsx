import { STATUS_META } from "../../lib/constants.js";
import Badge from "../ui/Badge.jsx";

export function StatusPill({ status }) {
  const meta = STATUS_META[status];
  return (
    <Badge className={meta?.pillClass ?? "bg-slate-100 text-slate-600"}>
      {meta?.label ?? status}
    </Badge>
  );
}

export default StatusPill;
