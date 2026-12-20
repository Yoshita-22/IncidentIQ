import { SEVERITIES, STATUSES } from "./constants.js";

export const DEFAULT_FILTERS = {
  q: "",
  status: "",
  severity: "",
  assignee: "",
  sort: "newest",
};

const SORTS = ["newest", "oldest", "severity"];
const SEVERITY_RANK = { Critical: 0, High: 1, Medium: 2, Low: 3 };

export const PAGE_SIZE = 10;

export function parsePage(searchParams) {
  const raw = Number(searchParams?.get?.("page"));
  return Number.isInteger(raw) && raw > 0 ? raw : 1;
}

export function paginate(items = [], page = 1, pageSize = PAGE_SIZE) {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const end = Math.min(start + pageSize, total);

  return {
    items: items.slice(start, end),
    page: safePage,
    totalPages,
    total,
    from: total === 0 ? 0 : start + 1,
    to: end,
  };
}

export function parseFilters(searchParams) {
  const get = (key) => searchParams?.get?.(key) ?? "";
  const status = get("status");
  const severity = get("severity");
  const sort = get("sort");

  return {
    q: get("q"),
    status: STATUSES.includes(status) ? status : "",
    severity: SEVERITIES.includes(severity) ? severity : "",
    assignee: get("assignee").trim(),
    sort: SORTS.includes(sort) ? sort : DEFAULT_FILTERS.sort,
  };
}

export function filtersToParams(filters = {}) {
  const merged = { ...DEFAULT_FILTERS, ...filters };
  const params = {};
  if (merged.q.trim()) params.q = merged.q;
  if (merged.status) params.status = merged.status;
  if (merged.severity) params.severity = merged.severity;
  if (merged.assignee) params.assignee = merged.assignee;
  if (merged.sort && merged.sort !== DEFAULT_FILTERS.sort) {
    params.sort = merged.sort;
  }
  return params;
}

export function filterAndSortIncidents(incidents = [], filters = DEFAULT_FILTERS) {
  const f = { ...DEFAULT_FILTERS, ...filters };
  const q = f.q.trim().toLowerCase();

  const filtered = incidents.filter((incident) => {
    if (q) {
      const haystack = `${incident.title ?? ""} ${incident.service ?? ""}`
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (f.status && incident.status !== f.status) return false;
    if (f.severity && incident.severity !== f.severity) return false;
    if (f.assignee && incident.assignee?.id !== f.assignee) return false;
    return true;
  });

  const time = (incident) => {
    const value = Date.parse(incident.createdAt);
    return Number.isNaN(value) ? 0 : value;
  };

  return [...filtered].sort((a, b) => {
    if (f.sort === "oldest") return time(a) - time(b);
    if (f.sort === "severity") {
      const rankDiff =
        (SEVERITY_RANK[a.severity] ?? 9) - (SEVERITY_RANK[b.severity] ?? 9);
      return rankDiff !== 0 ? rankDiff : time(b) - time(a);
    }
    return time(b) - time(a);
  });
}
