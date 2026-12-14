import { useEffect, useRef } from 'react';
import { AlertTriangle, LoaderCircle } from 'lucide-react';

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirmar',
  loading = false,
  onConfirm,
  onClose,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-dialog-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!loading) onClose();
      }}
      className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-md rounded-3xl bg-white p-7 shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <AlertTriangle size={28} />
      </div>

      <h2
        id="confirm-dialog-title"
        className="mt-5 text-xl font-extrabold text-foreground"
      >
        {title}
      </h2>

      <p className="mt-3 text-sm leading-relaxed text-muted">
        {description}
      </p>

      <div className="mt-7 flex gap-3">
        <button
          type="button"
          disabled={loading}
          onClick={onClose}
          className="flex-1 rounded-xl border border-border px-4 py-3 text-sm font-semibold hover:bg-background disabled:opacity-50"
        >
          Voltar
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={onConfirm}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
        >
          {loading && (
            <LoaderCircle size={17} className="animate-spin" />
          )}

          {loading ? 'Processando...' : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}