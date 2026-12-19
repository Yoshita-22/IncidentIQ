import Dialog from "../ui/Dialog.jsx";
import Button from "../ui/Button.jsx";

export function DeleteDialog({
  open,
  onOpenChange,
  incidentTitle,
  submitting = false,
  error = "",
  onConfirm,
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Delete incident?"
      description="This permanently removes the incident and its activity history."
    >
      <div className="space-y-4">
        <p className="text-sm text-slate-600">
          You are about to delete{" "}
          <span className="font-medium text-slate-900">{incidentTitle}</span>.
          This action cannot be undone.
        </p>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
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
          <Button
            type="button"
            variant="danger"
            loading={submitting}
            onClick={() => onConfirm()}
          >
            Delete incident
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

export default DeleteDialog;
