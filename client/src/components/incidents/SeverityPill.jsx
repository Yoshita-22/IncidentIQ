import { SEVERITY_META } from "../../lib/constants.js";
import Badge from "../ui/Badge.jsx";

export function SeverityPill({ severity }) {
  const meta = SEVERITY_META[severity];
  return (
    <Badge className={meta?.pillClass ?? "bg-slate-100 text-slate-600"}>
      {meta?.label ?? severity}
    </Badge>
  );
}

export default SeverityPill;
