import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchIncidents } from "../api/incidents.js";
import { getErrorMessage } from "../api/client.js";
import { computeStats } from "../lib/stats.js";
import { formatDuration } from "../lib/format.js";
import Button from "../components/ui/Button.jsx";
import Card from "../components/ui/Card.jsx";
import Skeleton from "../components/ui/Skeleton.jsx";
import { SeverityBars } from "../components/analytics/SeverityBars.jsx";
import { ResolutionDonut } from "../components/analytics/ResolutionDonut.jsx";

function AnalyticsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <Skeleton className="h-4 w-28" />
            <Skeleton className="mt-4 h-8 w-24" />
            <Skeleton className="mt-3 h-4 w-40" />
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <Skeleton className="h-4 w-40" />
        <div className="mt-5 space-y-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-3 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchIncidents();
      setIncidents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load incidents"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const stats = useMemo(() => computeStats(incidents), [incidents]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Resolution performance and incident distribution.
        </p>
      </div>

      {loading ? (
        <AnalyticsSkeleton />
      ) : error ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{error}</span>
          <Button variant="secondary" size="sm" onClick={load}>
            Retry
          </Button>
        </div>
      ) : (
        <>
          {incidents.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-3 text-sm text-slate-500">
              No incidents yet
            </p>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                MTTR
              </h2>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
                {stats.mttrMs == null ? "—" : formatDuration(stats.mttrMs)}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {stats.mttrMs == null
                  ? "No resolved incidents yet"
                  : "Average time to resolution"}
              </p>
            </Card>

            <Card className="p-5">
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
                Resolved vs Unresolved
              </h2>
              <ResolutionDonut
                resolved={stats.resolved}
                unresolved={stats.unresolved}
              />
            </Card>
          </div>

          <Card className="p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Severity distribution
            </h2>
            <div className="mt-5">
              <SeverityBars counts={stats.severityCounts} total={stats.total} />
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
