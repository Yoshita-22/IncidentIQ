import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, CheckCircle2, Inbox, ListChecks } from "lucide-react";
import { fetchIncidents } from "../api/incidents.js";
import { getErrorMessage } from "../api/client.js";
import { computeStats } from "../lib/stats.js";
import { formatRelativeTime } from "../lib/format.js";
import Button from "../components/ui/Button.jsx";
import Card from "../components/ui/Card.jsx";
import Skeleton from "../components/ui/Skeleton.jsx";
import { KpiCard } from "../components/analytics/KpiCard.jsx";
import { SeverityBars } from "../components/analytics/SeverityBars.jsx";
import { SeverityPill } from "../components/incidents/SeverityPill.jsx";
import { StatusPill } from "../components/incidents/StatusPill.jsx";

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <Skeleton className="h-4 w-20" />
            <Skeleton className="mt-3 h-8 w-14" />
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <Skeleton className="h-4 w-32" />
        <div className="mt-5 space-y-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-3 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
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
  const recent = useMemo(() => {
    return [...incidents]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);
  }, [incidents]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Incident health across the platform.
        </p>
      </div>

      {loading ? (
        <DashboardSkeleton />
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

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Total"
              value={stats.total}
              icon={ListChecks}
              tone="indigo"
            />
            <KpiCard
              label="Open"
              value={stats.open}
              icon={Inbox}
              tone="sky"
            />
            <KpiCard
              label="Investigating"
              value={stats.investigating}
              icon={Activity}
              tone="amber"
            />
            <KpiCard
              label="Resolved"
              value={stats.resolved}
              icon={CheckCircle2}
              tone="emerald"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <Card className="p-5 lg:col-span-2">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Severity breakdown
              </h2>
              <div className="mt-5">
                <SeverityBars
                  counts={stats.severityCounts}
                  total={stats.total}
                />
              </div>
            </Card>

            <Card className="p-5 lg:col-span-3">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Recent incidents
              </h2>
              {recent.length === 0 ? (
                <p className="mt-5 text-sm text-slate-500">
                  Reported incidents will show up here.
                </p>
              ) : (
                <div className="mt-4 space-y-2">
                  {recent.map((incident) => (
                    <div
                      key={incident.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/incidents/${incident.id}`}
                          className="font-medium text-slate-900 hover:text-indigo-700"
                        >
                          {incident.title}
                        </Link>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <SeverityPill severity={incident.severity} />
                          <StatusPill status={incident.status} />
                        </div>
                      </div>
                      <div className="text-right text-xs text-slate-500">
                        <div className="text-sm text-slate-700">
                          {incident.assignee?.name ?? "Unassigned"}
                        </div>
                        <div className="mt-0.5">
                          {formatRelativeTime(incident.createdAt)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
