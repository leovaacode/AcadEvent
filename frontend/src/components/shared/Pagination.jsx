import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({
  page,
  totalPages,
  onPageChange,
  disabled = false,
}) {
  if (totalPages <= 1) return null;

  const buttonClass =
    'flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-40';

  return (
    <nav
      aria-label="Paginação dos eventos"
      className="mt-10 flex flex-wrap items-center justify-center gap-4"
    >
      <button
        type="button"
        disabled={disabled || page <= 1}
        onClick={() => onPageChange(page - 1)}
        className={buttonClass}
      >
        <ChevronLeft size={18} />
        Anterior
      </button>

      <span className="text-sm font-medium text-muted">
        Página {page} de {totalPages}
      </span>

      <button
        type="button"
        disabled={disabled || page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className={buttonClass}
      >
        Próxima
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}