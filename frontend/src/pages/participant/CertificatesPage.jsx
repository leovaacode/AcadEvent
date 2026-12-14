import { Link } from 'react-router-dom';

import {
  Award,
  Clock3,
  CalendarDays,
  Copy,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react';

import { toast } from 'sonner';

import { useMyRegistrations } from '@/hooks/useRegistrations';
import { formatEventDate } from '@/utils/event.utils';

export default function CertificatesPage() {
  const { data, isPending, isError, refetch } =
    useMyRegistrations();

  const certificates = (data ?? []).filter(
    (registration) => Boolean(registration.certificate),
  );

  const totalHours = certificates.reduce(
    (total, registration) =>
      total + registration.event.workload,
    0,
  );

  async function copyCode(code) {
    try {
      await navigator.clipboard.writeText(code);

      toast.success('Código copiado com sucesso!');
    } catch {
      toast.error('Não foi possível copiar o código.');
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs font-bold tracking-widest text-primary uppercase">
          Conquistas acadêmicas
        </span>

        <h1 className="mt-2 text-3xl font-extrabold text-forest">
          Meus certificados
        </h1>

        <p className="mt-3 text-sm text-muted">
          Consulte os certificados das suas participações acadêmicas.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-5 rounded-2xl border border-border bg-white p-6">
          <div className="rounded-2xl bg-primary-soft p-4 text-primary">
            <Award size={32} />
          </div>

          <div>
            <p className="text-sm text-muted">
              Certificados emitidos
            </p>

            <p className="mt-2 text-3xl font-extrabold text-forest">
              {isPending || isError ? '—' : certificates.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-5 rounded-2xl border border-border bg-white p-6">
          <div className="rounded-2xl bg-primary-soft p-4 text-primary">
            <Clock3 size={32} />
          </div>

          <div>
            <p className="text-sm text-muted">
              Carga horária certificada
            </p>

            <p className="mt-2 text-3xl font-extrabold text-forest">
              {isPending || isError ? '—' : `${totalHours}h`}
            </p>
          </div>
        </div>
      </div>

      {isPending ? (
        <div
          role="status"
          className="flex items-center justify-center gap-3 py-16 text-sm text-muted"
        >
          <LoaderCircle
            size={24}
            className="animate-spin text-primary"
          />
          Carregando certificados...
        </div>
      ) : isError ? (
        <div className="rounded-2xl bg-red-50 p-6 text-red-700">
          <AlertCircle size={24} />

          <p className="mt-3 text-sm">
            Não foi possível carregar seus certificados.
          </p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 text-sm font-bold underline"
          >
            Tentar novamente
          </button>
        </div>
      ) : certificates.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
          <div className="mx-auto w-fit rounded-3xl bg-primary-soft p-6 text-primary">
            <Award size={52} strokeWidth={1.5} />
          </div>

          <h2 className="mt-6 text-xl font-extrabold text-forest">
            Suas conquistas começam aqui!
          </h2>

          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
            Seus certificados aparecerão nesta página após a conclusão
            dos eventos, confirmação da presença e emissão pelo organizador.
          </p>

          <Link
            to="/#eventos"
            className="mt-6 inline-block rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white hover:bg-forest"
          >
            Explorar eventos
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          {certificates.map(({ event, certificate }) => (
            <article
              key={certificate.id}
              className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm"
            >
              <div className="relative overflow-hidden bg-forest p-6 text-white">
                <Award
                  size={140}
                  className="absolute -right-5 -bottom-10 text-white/10"
                />

                <div className="relative">
                  <span className="text-xs font-bold tracking-widest text-green-300">
                    CERTIFICADO ACADÊMICO
                  </span>

                  <h2 className="mt-3 text-xl font-extrabold">
                    {event.title}
                  </h2>

                  <p className="mt-2 text-sm text-green-100/80">
                    AcadEvent · Campus Salinas
                  </p>
                </div>
              </div>

              <div className="space-y-5 p-6">
                <div className="flex flex-wrap gap-5 text-sm text-muted">
                  <span className="flex items-center gap-2">
                    <Clock3 size={17} />
                    {event.workload} horas
                  </span>

                  {certificate.issuedAt && (
                    <span className="flex items-center gap-2">
                      <CalendarDays size={17} />
                      {formatEventDate(certificate.issuedAt)}
                    </span>
                  )}
                </div>

                {certificate.code && (
                  <>
                    <div className="rounded-xl bg-background p-4">
                      <p className="text-xs font-medium text-muted">
                        Código de autenticidade
                      </p>

                      <p className="mt-2 break-all font-mono text-xs font-semibold text-foreground">
                        {certificate.code}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => copyCode(certificate.code)}
                        className="flex items-center gap-2 rounded-xl border border-border px-4 py-3 text-xs font-bold text-primary hover:bg-primary-soft"
                      >
                        <Copy size={16} />
                        Copiar código
                      </button>

                      <Link
                        to={`/validar-certificado?codigo=${encodeURIComponent(certificate.code)}`}
                        className="flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-xs font-bold text-white hover:bg-forest"
                      >
                        <ShieldCheck size={17} />
                        Validar certificado
                      </Link>
                    </div>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}