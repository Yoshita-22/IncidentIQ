import { Link } from "react-router-dom";
import { formatDateTime, formatRelativeTime } from "../../lib/format.js";
import { SeverityPill } from "./SeverityPill.jsx";
import { StatusPill } from "./StatusPill.jsx";
import { AgeBadge } from "./AgeBadge.jsx";

const COLUMNS = [
  "Incident",
  "Severity",
  "Status",
  "Assignee",
  "Age",
  "Created",
];

export function IncidentTable({ incidents }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              {COLUMNS.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {incidents.map((incident) => (
              <tr key={incident.id} className="transition hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link
                    to={`/incidents/${incident.id}`}
                    className="font-medium text-slate-900 hover:text-indigo-700"
                  >
                    {incident.title}
                  </Link>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {incident.service}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <SeverityPill severity={incident.severity} />
                </td>
                <td className="px-4 py-3">
                  <StatusPill status={incident.status} />
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  {incident.assignee ? (
                    <span className="text-slate-700">
                      {incident.assignee.name}
                    </span>
                  ) : (
                    <span className="text-slate-400">Unassigned</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <AgeBadge
                    status={incident.status}
                    createdAt={incident.createdAt}
                    resolvedAt={incident.resolvedAt}
                  />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                  <span title={formatDateTime(incident.createdAt)}>
                    {formatRelativeTime(incident.createdAt)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default IncidentTable;
