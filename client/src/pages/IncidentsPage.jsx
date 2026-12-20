import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Inbox } from "lucide-react";
import { useAuth } from "../auth/AuthContext.jsx";
import { isAdminOrLead } from "../auth/permissions.js";
import { fetchIncidents } from "../api/incidents.js";
import { fetchEngineers } from "../api/users.js";
import { getErrorMessage } from "../api/client.js";
import {
  DEFAULT_FILTERS,
  parseFilters,
  parsePage,
  paginate,
  filtersToParams,
  filterAndSortIncidents,
} from "../lib/incidentFilters.js";
import Button from "../components/ui/Button.jsx";
import Card from "../components/ui/Card.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import Skeleton from "../components/ui/Skeleton.jsx";
import { IncidentFilters } from "../components/incidents/IncidentFilters.jsx";
import { FilterChips } from "../components/incidents/FilterChips.jsx";
import { IncidentTable } from "../components/incidents/IncidentTable.jsx";
import { Pagination } from "../components/incidents/Pagination.jsx";

const primaryLinkClass =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500";

function ListSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="flex items-center gap-4">
            <Skeleton className="h-5 flex-1" />
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-5 w-28" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function IncidentsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [incidents, setIncidents] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);
  const page = useMemo(() => parsePage(searchParams), [searchParams]);
  const showAssignee = isAdminOrLead(user);

  const updateFilters = useCallback(
    (patch) => {
      const merged = { ...filters, ...patch };
      setSearchParams(filtersToParams(merged), { replace: true });
    },
    [filters, setSearchParams]
  );

  const updatePage = useCallback(
    (nextPage) => {
      const params = filtersToParams(filters);
      if (nextPage > 1) params.page = String(nextPage);
      setSearchParams(params, { replace: true });
    },
    [filters, setSearchParams]
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchIncidents();
      setIncidents(Array.isArray(data) ? data : []);
      if (showAssignee) {
        try {
          const list = await fetchEngineers();
          setEngineers(Array.isArray(list) ? list : []);
        } catch {
          setEngineers([]);
        }
      }
    } catch (err) {
      setError(getErrorMessage(err, "Could not load incidents"));
    } finally {
      setLoading(false);
    }
  }, [showAssignee]);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(
    () => filterAndSortIncidents(incidents, filters),
    [incidents, filters]
  );

  const paged = useMemo(() => paginate(visible, page), [visible, page]);

  const countLabel = `${visible.length} ${
    visible.length === 1 ? "incident" : "incidents"
  }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Incidents
          </h1>
          {!loading && !error && (
            <p className="mt-1 text-sm text-slate-500">{countLabel}</p>
          )}
        </div>
      </div>

      {loading ? (
        <ListSkeleton />
      ) : error ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span className="flex items-center gap-2">{error}</span>
          <Button variant="secondary" size="sm" onClick={load}>
            Retry
          </Button>
        </div>
      ) : incidents.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No incidents yet"
          description={
            showAssignee
              ? "No incidents have been reported yet."
              : "You have no assigned or reported incidents."
          }
          action={
            <Link to="/incidents/new" className={primaryLinkClass}>
              Report incident
            </Link>
          }
        />
      ) : (
        <>
          <Card className="space-y-4 p-4">
            <IncidentFilters
              filters={filters}
              onChange={updateFilters}
              engineers={engineers}
              showAssignee={showAssignee}
            />
            <FilterChips
              filters={filters}
              onChange={updateFilters}
              engineers={engineers}
            />
          </Card>

          {visible.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No incidents match these filters"
              description="Try adjusting or clearing the active filters."
              action={
                <Button
                  variant="secondary"
                  onClick={() => updateFilters(DEFAULT_FILTERS)}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <div className="space-y-4">
              <IncidentTable incidents={paged.items} />
              <Pagination
                page={paged.page}
                totalPages={paged.totalPages}
                total={paged.total}
                from={paged.from}
                to={paged.to}
                onPageChange={updatePage}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
