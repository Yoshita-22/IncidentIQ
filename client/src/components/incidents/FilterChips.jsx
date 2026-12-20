import { X } from "lucide-react";
import { DEFAULT_FILTERS } from "../../lib/incidentFilters.js";
import { SORT_LABELS } from "./IncidentFilters.jsx";

export function FilterChips({ filters, onChange, engineers = [] }) {
  const chips = [];
  if (filters.q.trim()) {
    chips.push({ key: "q", label: `Search: "${filters.q}"` });
  }
  if (filters.status) {
    chips.push({ key: "status", label: `Status: ${filters.status}` });
  }
  if (filters.severity) {
    chips.push({ key: "severity", label: `Severity: ${filters.severity}` });
  }
  if (filters.assignee) {
    const name = engineers.find((e) => e.id === filters.assignee)?.name;
    chips.push({
      key: "assignee",
      label: `Assignee: ${name ?? filters.assignee}`,
    });
  }
  if (filters.sort && filters.sort !== DEFAULT_FILTERS.sort) {
    chips.push({
      key: "sort",
      label: `Sort: ${SORT_LABELS[filters.sort] ?? filters.sort}`,
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <span
          key={chip.key}
          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 py-1 pl-3 pr-1.5 text-xs font-medium text-slate-700"
        >
          <span>{chip.label}</span>
          <button
            type="button"
            aria-label={`Remove filter ${chip.key}`}
            onClick={() => onChange({ [chip.key]: DEFAULT_FILTERS[chip.key] })}
            className="rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={() => onChange(DEFAULT_FILTERS)}
        className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
      >
        Clear all
      </button>
    </div>
  );
}

export default FilterChips;
