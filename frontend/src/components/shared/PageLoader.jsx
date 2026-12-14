import { LoaderCircle } from 'lucide-react';

export default function PageLoader() {
  return (
    <div
      role="status"
      className="flex min-h-screen flex-col items-center justify-center bg-background"
    >
      <div className="rounded-2xl bg-primary-soft p-5">
        <LoaderCircle
          size={36}
          className="animate-spin text-primary"
        />
      </div>

      <h2 className="mt-5 font-heading text-2xl font-extrabold text-forest">
        AcadEvent
      </h2>

      <p className="mt-2 text-sm text-muted">
        Carregando sua experiência acadêmica...
      </p>
    </div>
  );
}