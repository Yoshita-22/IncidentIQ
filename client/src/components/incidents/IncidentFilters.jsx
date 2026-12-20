import { STATUSES, SEVERITIES } from "../../lib/constants.js";
import Input from "../ui/Input.jsx";
import Select from "../ui/Select.jsx";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "severity", label: "Severity" },
];

export const SORT_LABELS = Object.fromEntries(
  SORT_OPTIONS.map((option) => [option.value, option.label])
);

export function IncidentFilters({
  filters,
  onChange,
  engineers = [],
  showAssignee = false,
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div className="space-y-1">
        <span className="block text-xs font-medium uppercase tracking-wide text-slate-500">
          Search incidents
        </span>
        <Input
          aria-label="Search incidents"
          placeholder="Search by title or service..."
          value={filters.q}
          onChange={(event) => onChange({ q: event.target.value })}
        />
      </div>

      <div className="space-y-1">
        <span className="block text-xs font-medium uppercase tracking-wide text-slate-500">
          Status
        </span>
        <Select
          aria-label="Status"
          value={filters.status || "all"}
          onValueChange={(value) =>
            onChange({ status: value === "all" ? "" : value })
          }
          options={[
            { value: "all", label: "All statuses" },
            ...STATUSES.map((status) => ({ value: status, label: status })),
          ]}
        />
      </div>

      <div className="space-y-1">
        <span className="block text-xs font-medium uppercase tracking-wide text-slate-500">
          Severity
        </span>
        <Select
          aria-label="Severity"
          value={filters.severity || "all"}
          onValueChange={(value) =>
            onChange({ severity: value === "all" ? "" : value })
          }
          options={[
            { value: "all", label: "All severities" },
            ...SEVERITIES.map((severity) => ({
              value: severity,
              label: severity,
            })),
          ]}
        />
      </div>

      {showAssignee && (
        <div className="space-y-1">
          <span className="block text-xs font-medium uppercase tracking-wide text-slate-500">
            Assignee
          </span>
          <Select
            aria-label="Assignee"
            value={filters.assignee || "all"}
            onValueChange={(value) =>
              onChange({ assignee: value === "all" ? "" : value })
            }
            options={[
              { value: "all", label: "All engineers" },
              ...engineers.map((engineer) => ({
                value: engineer.id,
                label: engineer.name,
              })),
            ]}
          />
        </div>
      )}

      <div className="space-y-1">
        <span className="block text-xs font-medium uppercase tracking-wide text-slate-500">
          Sort
        </span>
        <Select
          aria-label="Sort"
          value={filters.sort}
          onValueChange={(value) => onChange({ sort: value })}
          options={SORT_OPTIONS}
        />
      </div>
    </div>
  );
}

export default IncidentFilters;
