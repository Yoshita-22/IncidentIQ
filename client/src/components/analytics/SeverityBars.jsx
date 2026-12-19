import { SEVERITIES, SEVERITY_META } from "../../lib/constants.js";

export function SeverityBars({ counts = {}, total = 0 }) {
  return (
    <div role="list" aria-label="Severity breakdown" className="space-y-3">
      {SEVERITIES.map((severity) => {
        const count = counts?.[severity] ?? 0;
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        return (
          <div
            role="listitem"
            key={severity}
            className="grid grid-cols-[5.5rem_1fr_4.5rem] items-center gap-3"
          >
            <span className="text-sm text-slate-600">{severity}</span>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${
                  SEVERITY_META[severity]?.barClass ?? "bg-slate-400"
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-right text-xs font-medium tabular-nums text-slate-500">
              {count} · {pct}%
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default SeverityBars;
