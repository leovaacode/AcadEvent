import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowRight } from 'lucide-react';

export default function CertificateBanner() {
  return (
    <section className="mb-6 flex flex-col items-start justify-between gap-6 rounded-3xl bg-primary-soft p-7 sm:flex-row sm:items-center sm:p-9">
      <div className="flex items-center gap-5">
        <div className="shrink-0 rounded-2xl bg-white p-4 text-primary">
          <ShieldCheck size={36} />
        </div>

        <div>
          <h2 className="text-xl font-extrabold text-forest">
            Valide seu certificado
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-muted">
            Consulte a autenticidade de um certificado acadêmico
            emitido pela plataforma.
          </p>
        </div>
      </div>

      <Link
        to="/validar-certificado"
        className="inline-flex shrink-0 items-center gap-3 rounded-xl bg-primary px-5 py-3.5 text-sm font-bold text-white hover:bg-forest"
      >
        Validar certificado
        <ArrowRight size={18} />
      </Link>
    </section>
  );
}