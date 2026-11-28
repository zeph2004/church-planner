import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Thibitisha',
  cancelLabel = 'Ghairi',
  isDestructive = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-primary/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-lg border border-alps-border bg-surface p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${
                isDestructive
                  ? 'bg-alert-amber/10 text-alert-amber'
                  : 'bg-alps-tint text-alps-ming'
              }`}
            >
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3
                id="confirm-modal-title"
                className="font-serif text-lg font-bold text-alps-denim"
              >
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                {message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Funga"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink-primary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] w-full rounded-md border border-alps-border bg-surface px-4 py-2.5 text-sm font-semibold text-ink-primary transition-colors hover:bg-surface-muted sm:w-auto"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[44px] w-full rounded-md px-4 py-2.5 text-sm font-semibold text-white transition-colors sm:w-auto ${
              isDestructive
                ? 'bg-alert-amber hover:bg-alert-amber/90'
                : 'bg-alps-ming hover:bg-alps-denim'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
