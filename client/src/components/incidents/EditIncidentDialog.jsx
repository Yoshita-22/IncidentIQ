import { useEffect, useState } from "react";
import Dialog from "../ui/Dialog.jsx";
import Button from "../ui/Button.jsx";
import Field from "../ui/Field.jsx";
import Input from "../ui/Input.jsx";
import Textarea from "../ui/Textarea.jsx";

export function EditIncidentDialog({ open, onOpenChange, incident, onSaved }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [service, setService] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !incident) return;
    setTitle(incident.title ?? "");
    setDescription(incident.description ?? "");
    setService(incident.service ?? "");
    setErrors({});
    setSaving(false);
  }, [open, incident]);

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!title.trim()) nextErrors.title = "Title is required";
    if (!description.trim()) nextErrors.description = "Description is required";
    if (!service.trim()) nextErrors.service = "Affected service is required";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      const saved = await onSaved({
        title: title.trim(),
        description: description.trim(),
        service: service.trim(),
      });
      if (saved === false) setSaving(false);
    } catch {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Edit incident details"
      description="Update the incident summary for the team."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field label="Title" htmlFor="edit-title" error={errors.title}>
          <Input
            id="edit-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "edit-title-error" : undefined}
          />
        </Field>
        <Field
          label="Description"
          htmlFor="edit-description"
          error={errors.description}
        >
          <Textarea
            id="edit-description"
            rows={4}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? "edit-description-error" : undefined
            }
          />
        </Field>
        <Field
          label="Affected service"
          htmlFor="edit-service"
          error={errors.service}
        >
          <Input
            id="edit-service"
            value={service}
            onChange={(event) => setService(event.target.value)}
            aria-invalid={Boolean(errors.service)}
            aria-describedby={errors.service ? "edit-service-error" : undefined}
          />
        </Field>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <Button
            type="button"
            variant="secondary"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            Save changes
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export default EditIncidentDialog;
