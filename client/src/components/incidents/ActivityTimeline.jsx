import { formatDateTime, formatRelativeTime } from "../../lib/format.js";

const DOT_CLASS = {
  created: "bg-indigo-500",
  status_changed: "bg-amber-500",
  severity_changed: "bg-rose-500",
  assigned: "bg-sky-500",
  note: "bg-slate-400",
  resolved: "bg-emerald-500",
  updated: "bg-slate-400",
};

export function ActivityTimeline({ activity = [] }) {
  if (!activity || activity.length === 0) {
    return <p className="text-sm text-slate-500">No activity yet.</p>;
  }

  return (
    <ol className="space-y-4">
      {activity.map((entry) => (
        <li key={entry.id} className="flex gap-3">
          <span
            aria-hidden="true"
            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
              DOT_CLASS[entry.type] ?? "bg-slate-400"
            }`}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              <span className="text-sm font-medium text-slate-900">
                {entry.actor?.name ?? "System"}
              </span>
              <span
                className="text-xs text-slate-400"
                title={formatDateTime(entry.createdAt)}
              >
                {formatRelativeTime(entry.createdAt)}
              </span>
            </div>
            {entry.type === "note" ? (
              <div className="mt-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                {entry.message}
              </div>
            ) : (
              <p className="mt-0.5 text-sm text-slate-600">{entry.message}</p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

export default ActivityTimeline;
