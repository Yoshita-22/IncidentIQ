import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, Play, CheckCircle2, Trash2 } from "lucide-react";
import { useAuth } from "../auth/AuthContext.jsx";
import {
  canEditDetails,
  canChangeSeverity,
  canAssign,
  canChangeStatus,
  canResolve,
  canDeleteIncident,
} from "../auth/permissions.js";
import { SEVERITIES } from "../lib/constants.js";
import { formatDateTime } from "../lib/format.js";
import {
  fetchIncident,
  updateIncident,
  updateSeverity,
  assignIncident,
  startInvestigation,
  resolveIncident,
  deleteIncident,
  addNote,
} from "../api/incidents.js";
import { fetchEngineers } from "../api/users.js";
import { getErrorMessage } from "../api/client.js";
import { useToast } from "../components/ui/Toast.jsx";
import Button from "../components/ui/Button.jsx";
import Card from "../components/ui/Card.jsx";
import Select from "../components/ui/Select.jsx";
import Skeleton from "../components/ui/Skeleton.jsx";
import Textarea from "../components/ui/Textarea.jsx";
import { SeverityPill } from "../components/incidents/SeverityPill.jsx";
import { StatusPill } from "../components/incidents/StatusPill.jsx";
import { AgeBadge } from "../components/incidents/AgeBadge.jsx";
import { ActivityTimeline } from "../components/incidents/ActivityTimeline.jsx";
import { EditIncidentDialog } from "../components/incidents/EditIncidentDialog.jsx";
import { ResolveDialog } from "../components/incidents/ResolveDialog.jsx";
import { DeleteDialog } from "../components/incidents/DeleteDialog.jsx";

export default function IncidentDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [engineers, setEngineers] = useState([]);
  const [editOpen, setEditOpen] = useState(false);
  const [resolveOpen, setResolveOpen] = useState(false);
  const [resolveError, setResolveError] = useState("");
  const [resolving, setResolving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [pending, setPending] = useState("");
  const [noteText, setNoteText] = useState("");
  const [postingNote, setPostingNote] = useState(false);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setError("");
      try {
        const incident = await fetchIncident(id);
        setData(incident);
        return true;
      } catch (err) {
        setError(getErrorMessage(err, "Could not load this incident"));
        return false;
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    load();
  }, [load]);

  const canAssignNow = canAssign(user);
  useEffect(() => {
    if (!canAssignNow) return;
    let active = true;
    fetchEngineers()
      .then((list) => {
        if (active) setEngineers(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        if (active) setEngineers([]);
      });
    return () => {
      active = false;
    };
  }, [canAssignNow]);

  async function runMutation(key, action, successMessage) {
    setPending(key);
    try {
      await action();
      toast.success(successMessage);
      await load(true);
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err, "Action failed"));
      return false;
    } finally {
      setPending("");
    }
  }

  async function handleStartInvestigating() {
    await runMutation(
      "start",
      () => startInvestigation(id),
      "Incident moved to Investigating"
    );
  }

  async function handleSeverityChange(severity) {
    if (!severity || severity === data?.severity) return;
    await runMutation(
      "severity",
      () => updateSeverity(id, severity),
      "Severity updated"
    );
  }

  async function handleAssigneeChange(assigneeId) {
    if (!assigneeId || assigneeId === data?.assignee?.id) return;
    await runMutation(
      "assignee",
      () => assignIncident(id, assigneeId),
      "Assignee updated"
    );
  }

  async function handleSaveEdit(patch) {
    const ok = await runMutation(
      "edit",
      () => updateIncident(id, patch),
      "Incident updated"
    );
    if (ok) setEditOpen(false);
    return ok;
  }

  async function handleResolve(notes) {
    setResolving(true);
    try {
      await resolveIncident(id, notes);
      setResolveOpen(false);
      toast.success("Incident resolved");
      await load(true);
    } catch (err) {
      setResolveError(
        getErrorMessage(err, "Could not resolve incident")
      );
    } finally {
      setResolving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteIncident(id);
      setDeleteOpen(false);
      toast.success("Incident deleted");
      navigate("/incidents");
    } catch (err) {
      setDeleteError(getErrorMessage(err, "Could not delete incident"));
    } finally {
      setDeleting(false);
    }
  }

  async function handlePostNote(event) {
    event?.preventDefault();
    const trimmed = noteText.trim();
    if (!trimmed || postingNote) return;
    setPostingNote(true);
    try {
      await addNote(id, trimmed);
      setNoteText("");
      toast.success("Note added");
      await load(true);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not add note"));
    } finally {
      setPostingNote(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-4 w-28" />
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <Skeleton className="h-7 w-2/3" />
          <Skeleton className="mt-4 h-5 w-48" />
          <Skeleton className="mt-4 h-4 w-full" />
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-3 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-3/4" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-4">
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{error || "Could not load this incident"}</span>
          <Button variant="secondary" size="sm" onClick={() => load()}>
            Retry
          </Button>
        </div>
        <Link
          to="/incidents"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to incidents
        </Link>
      </div>
    );
  }

  const showEdit = canEditDetails(user);
  const showSeverity = canChangeSeverity(user);
  const showAssign = canAssign(user);
  const showStart = data.status === "Open" && canChangeStatus(user, data);
  const showResolve = data.status !== "Resolved" && canResolve(user, data);
  const showDelete = canDeleteIncident(user);
  const hasActions = showEdit || showSeverity || showAssign || showStart || showResolve || showDelete;

  return (
    <div className="space-y-6">
      <Link
        to="/incidents"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Incidents
      </Link>

      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {data.title}
          </h1>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <SeverityPill severity={data.severity} />
          <StatusPill status={data.status} />
          <AgeBadge
            status={data.status}
            createdAt={data.createdAt}
            resolvedAt={data.resolvedAt}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500">
          <span className="font-medium text-slate-700">{data.service}</span>
          <span aria-hidden="true">·</span>
          <span>
            Reported by <span>{data.reporter?.name}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Assigned to{" "}
            <span>{data.assignee?.name ?? "Unassigned"}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>Created {formatDateTime(data.createdAt)}</span>
        </div>

        {hasActions && (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5">
            {showEdit && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setEditOpen(true)}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Edit details
              </Button>
            )}

            {showSeverity && (
              <div className="w-36">
                <Select
                  aria-label="Severity"
                  value={data.severity}
                  onValueChange={handleSeverityChange}
                  disabled={pending === "severity"}
                  options={SEVERITIES.map((severity) => ({
                    value: severity,
                    label: severity,
                  }))}
                />
              </div>
            )}

            {showAssign && (
              <div className="w-48">
                <Select
                  aria-label="Assignee"
                  value={data.assignee?.id ?? undefined}
                  onValueChange={handleAssigneeChange}
                  placeholder="Assign engineer"
                  disabled={pending === "assignee"}
                  options={engineers.map((engineer) => ({
                    value: engineer.id,
                    label: engineer.name,
                  }))}
                />
              </div>
            )}

            {showStart && (
              <Button
                size="sm"
                loading={pending === "start"}
                onClick={handleStartInvestigating}
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Start Investigating
              </Button>
            )}

            {showResolve && (
              <Button
                size="sm"
                onClick={() => {
                  setResolveError("");
                  setResolveOpen(true);
                }}
                className="bg-emerald-600 hover:bg-emerald-500"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Mark Resolved
              </Button>
            )}

            {showDelete && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  setDeleteError("");
                  setDeleteOpen(true);
                }}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete
              </Button>
            )}
          </div>
        )}
      </Card>

      <Card>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Description
        </h2>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
          {data.description}
        </p>
      </Card>

      {data.status !== "Resolved" && canChangeStatus(user, data) && (
        <Card>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Investigation notes
          </h2>
          <form onSubmit={handlePostNote} className="mt-3 space-y-3">
            <label htmlFor="add-note" className="sr-only">
              Add a note
            </label>
            <Textarea
              id="add-note"
              aria-label="Add a note"
              rows={3}
              value={noteText}
              onChange={(event) => setNoteText(event.target.value)}
              placeholder="Share findings, hypotheses, or next steps..."
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                size="sm"
                disabled={!noteText.trim() || postingNote}
                loading={postingNote}
              >
                Post note
              </Button>
            </div>
          </form>
        </Card>
      )}

      {data.status === "Resolved" && (
        <Card className="border-emerald-200 bg-emerald-50/40">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
            Resolution notes
          </h2>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {data.resolutionNotes}
          </p>
        </Card>
      )}

      <Card>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Activity
        </h2>
        <ActivityTimeline activity={data.activity} />
      </Card>

      <EditIncidentDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        incident={data}
        onSaved={handleSaveEdit}
      />

      <ResolveDialog
        open={resolveOpen}
        onOpenChange={setResolveOpen}
        incidentTitle={data.title}
        submitting={resolving}
        error={resolveError}
        onSubmit={handleResolve}
      />

      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        incidentTitle={data.title}
        submitting={deleting}
        error={deleteError}
        onConfirm={handleDelete}
      />
    </div>
  );
}
