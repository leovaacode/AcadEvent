import { ArrowRight, LoaderCircle } from 'lucide-react';

export default function SubmitButton({
  children,
  loading = false,
  loadingText = 'Processando...',
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="flex w-full items-center justify-center gap-3 rounded-xl bg-primary px-6 py-4 text-sm font-bold text-white transition-colors hover:bg-forest disabled:opacity-60"
    >
      {loading ? (
        <>
          <LoaderCircle size={19} className="animate-spin" />
          {loadingText}
        </>
      ) : (
        <>
          {children}
          <ArrowRight size={18} />
        </>
      )}
    </button>
  );
}