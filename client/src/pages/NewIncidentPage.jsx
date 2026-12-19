import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../auth/AuthContext.jsx";
import { canAssignOnCreate } from "../auth/permissions.js";
import { SEVERITIES } from "../lib/constants.js";
import { fetchEngineers } from "../api/users.js";
import { createIncident } from "../api/incidents.js";
import { getErrorMessage } from "../api/client.js";
import { useToast } from "../components/ui/Toast.jsx";
import Card from "../components/ui/Card.jsx";
import Button from "../components/ui/Button.jsx";
import Field from "../components/ui/Field.jsx";
import Input from "../components/ui/Input.jsx";
import Textarea from "../components/ui/Textarea.jsx";
import Select from "../components/ui/Select.jsx";

const secondaryLinkClass =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50";

const labelClass = "mb-1 block text-sm font-medium text-slate-700";

export default function NewIncidentPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const canAssign = canAssignOnCreate(user);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("Medium");
  const [service, setService] = useState("");
  const [assignee, setAssignee] = useState("unassigned");
  const [engineers, setEngineers] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!canAssign) return;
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
  }, [canAssign]);

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!title.trim()) nextErrors.title = "Title is required";
    if (!description.trim()) nextErrors.description = "Description is required";
    if (!service.trim()) nextErrors.service = "Affected service is required";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      title: title.trim(),
      description: description.trim(),
      severity,
      service: service.trim(),
    };
    if (canAssign && assignee !== "unassigned") {
      payload.assigneeId = assignee;
    }

    setSubmitting(true);
    try {
      const created = await createIncident(payload);
      toast.success("Incident reported");
      navigate(`/incidents/${created.id}`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not report incident"));
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link
        to="/incidents"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to incidents
      </Link>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Report incident
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Capture what happened so the team can investigate and resolve it.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <Field label="Title" htmlFor="title" error={errors.title}>
            <Input
              id="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Payment API returning HTTP 500 errors"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "title-error" : undefined}
            />
          </Field>

          <Field
            label="Description"
            htmlFor="description"
            error={errors.description}
          >
            <Textarea
              id="description"
              rows={4}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What is happening, who is affected, and any error messages."
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? "description-error" : undefined
              }
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <span className={labelClass}>Severity</span>
              <Select
                aria-label="Severity"
                value={severity}
                onValueChange={setSeverity}
                options={SEVERITIES.map((value) => ({ value, label: value }))}
              />
            </div>

            <Field label="Affected service" htmlFor="service" error={errors.service}>
              <Input
                id="service"
                value={service}
                onChange={(event) => setService(event.target.value)}
                placeholder="e.g. Payments API"
                aria-invalid={Boolean(errors.service)}
                aria-describedby={errors.service ? "service-error" : undefined}
              />
            </Field>
          </div>

          {canAssign && (
            <div>
              <span className={labelClass}>Assignee</span>
              <Select
                aria-label="Assignee"
                value={assignee}
                onValueChange={setAssignee}
                options={[
                  { value: "unassigned", label: "Unassigned" },
                  ...engineers.map((engineer) => ({
                    value: engineer.id,
                    label: engineer.name,
                  })),
                ]}
              />
            </div>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-5">
            <Link to="/incidents" className={secondaryLinkClass}>
              Cancel
            </Link>
            <Button type="submit" loading={submitting}>
              Report incident
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
