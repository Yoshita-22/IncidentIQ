import { useEffect, useState } from "react";
import Dialog from "../ui/Dialog.jsx";
import Button from "../ui/Button.jsx";
import Field from "../ui/Field.jsx";
import Textarea from "../ui/Textarea.jsx";

export function ResolveDialog({
  open,
  onOpenChange,
  incidentTitle,
  submitting = false,
  error = "",
  onSubmit,
}) {
  const [notes, setNotes] = useState("");
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (!open) return;
    setNotes("");
    setLocalError("");
  }, [open]);

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = notes.trim();
    if (!trimmed) {
      setLocalError("Resolution notes are required");
      return;
    }
    setLocalError("");
    await onSubmit(trimmed);
  }

  const shownError = localError || error;

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Resolve incident"
      description={
        incidentTitle
          ? `Document the fix for "${incidentTitle}" so the team has a record.`
          : "Document the fix so the team has a record."
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field
          label="Resolution notes"
          htmlFor="resolution-notes"
        >
          <Textarea
            id="resolution-notes"
            rows={4}
            value={notes}
            onChange={(event) => {
              setNotes(event.target.value);
              if (localError) setLocalError("");
            }}
            placeholder="What fixed the incident?"
            aria-invalid={Boolean(localError)}
            aria-describedby={
              shownError ? "resolution-notes-error" : undefined
            }
          />
        </Field>

        {shownError && (
          <p
            id="resolution-notes-error"
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {shownError}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <Button
            type="button"
            variant="secondary"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            Confirm resolve
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export default ResolveDialog;
