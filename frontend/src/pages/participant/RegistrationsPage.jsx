import { useState } from 'react';
import { Link } from 'react-router-dom';

import {
  CalendarDays,
  Clock3,
  MapPin,
  Award,
  ArrowRight,
  AlertCircle,
  LoaderCircle,
  CheckCircle,
  XCircle,
} from 'lucide-react';

import { toast } from 'sonner';

import {
  useMyRegistrations,
  useCancelRegistration,
} from '@/hooks/useRegistrations';

import { formatEventDate } from '@/utils/event.utils';
import { getApiError } from '@/utils/api.errors';

import RegistrationStatus from '@/components/shared/RegistrationStatus';
import ConfirmDialog from '@/components/ui/ConfirmDialog';

const filters = [
  { label: 'Todas', value: 'ALL' },
  { label: 'Confirmadas', value: 'CONFIRMED' },
  { label: 'Canceladas', value: 'CANCELED' },
];

export default function RegistrationsPage() {
  const [filter, setFilter] = useState('ALL');
  const [selected, setSelected] = useState(null);

  const {
    data,
    isPending,
    isError,
    refetch,
  } = useMyRegistrations();

  const cancelMutation = useCancelRegistration();

  const registrations = data ?? [];

  const filtered = registrations.filter(
    (registration) =>
      filter === 'ALL' || registration.status === filter,
  );

  async function handleCancel() {
    if (!selected) return;

    try {
      await cancelMutation.mutateAsync(selected.id);

      toast.success('Inscrição cancelada com sucesso.');

      setSelected(null);
    } catch (error) {
      toast.error(
        getApiError(
          error,
          'Não foi possível cancelar a inscrição.',
        ),
      );
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold tracking-widest text-primary uppercase">
            Minha jornada
          </span>

          <h1 className="mt-2 text-3xl font-extrabold text-forest">
            Minhas inscrições
          </h1>

          <p className="mt-3 text-sm text-muted">
            Acompanhe e gerencie suas participações acadêmicas.
          </p>
        </div>

        <Link
          to="/#eventos"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white hover:bg-forest"
        >
          Explorar eventos
          <ArrowRight size={18} />
        </Link>
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-border bg-white p-4">
        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={filter === item.value}
            onClick={() => setFilter(item.value)}
            className={`rounded-xl px-5 py-3 text-sm font-semibold transition-colors ${
              filter === item.value
                ? 'bg-primary text-white'
                : 'text-muted hover:bg-primary-soft hover:text-primary'
            }`}
          >
            {item.label}
          </button>
        ))}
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
          Carregando suas inscrições...
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-red-700">
          <AlertCircle size={24} />

          <p className="mt-3 text-sm">
            Não foi possível carregar suas inscrições.
          </p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 text-sm font-bold underline"
          >
            Tentar novamente
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-white p-12 text-center">
          <CalendarDays
            size={42}
            className="mx-auto text-primary"
          />

          <h2 className="mt-5 text-xl font-bold">
            Nenhuma inscrição encontrada
          </h2>

          <p className="mt-2 text-sm text-muted">
            Não existem inscrições para o filtro selecionado.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <p className="text-sm text-muted">
            {filtered.length}{' '}
            {filtered.length === 1
              ? 'inscrição encontrada'
              : 'inscrições encontradas'}
          </p>

          {filtered.map((registration) => {
            const { event } = registration;

            const confirmed =
              registration.status === 'CONFIRMED';

            const eventStarted =
              new Date(event.startDate) <= new Date();

            const eventFinished =
              new Date(event.endDate) <= new Date();

            const canCancel =
              confirmed &&
              !eventStarted &&
              !registration.attended &&
              !registration.certificate;

            return (
              <article
                key={registration.id}
                className="rounded-2xl border border-border bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                      <CalendarDays size={27} />
                    </div>

                    <div>
                      <h2 className="text-lg font-extrabold text-foreground">
                        {event.title}
                      </h2>

                      <p className="mt-1 text-xs text-muted">
                        Inscrição realizada em{' '}
                        {formatEventDate(registration.createdAt)}
                      </p>
                    </div>
                  </div>

                  <RegistrationStatus
                    status={registration.status}
                  />
                </div>

                <div className="mt-6 grid gap-4 rounded-xl bg-background p-4 sm:grid-cols-3">
                  <div className="flex items-center gap-3">
                    <CalendarDays
                      size={19}
                      className="shrink-0 text-primary"
                    />

                    <div>
                      <p className="text-xs text-muted">Data</p>

                      <p className="mt-1 text-sm font-semibold">
                        {formatEventDate(event.startDate)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <MapPin
                      size={19}
                      className="shrink-0 text-primary"
                    />

                    <div>
                      <p className="text-xs text-muted">Local</p>

                      <p className="mt-1 text-sm font-semibold">
                        {event.location}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock3
                      size={19}
                      className="shrink-0 text-primary"
                    />

                    <div>
                      <p className="text-xs text-muted">
                        Carga horária
                      </p>

                      <p className="mt-1 text-sm font-semibold">
                        {event.workload} horas
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  {confirmed && (
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-muted">
                      {registration.attended ? (
                        <>
                          <CheckCircle
                            size={16}
                            className="text-primary"
                          />
                          Presença confirmada
                        </>
                      ) : eventFinished ? (
                        <>
                          <XCircle size={16} />
                          Presença não registrada
                        </>
                      ) : (
                        <>
                          <Clock3 size={16} />
                          Aguardando registro de presença
                        </>
                      )}
                    </span>
                  )}

                  {registration.certificate && (
                    <Link
                      to="/participante/certificados"
                      className="inline-flex items-center gap-2 text-xs font-bold text-primary hover:underline"
                    >
                      <Award size={17} />
                      Certificado disponível
                    </Link>
                  )}
                </div>

                {canCancel && (
                  <div className="mt-5 flex justify-end border-t border-border pt-5">
                    <button
                      type="button"
                      onClick={() => setSelected(registration)}
                      className="rounded-xl border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      Cancelar inscrição
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(selected)}
        title="Cancelar inscrição?"
        description={`Você está prestes a cancelar sua inscrição em ${selected?.event.title ?? ''}. Sua vaga será disponibilizada para outros participantes.`}
        confirmLabel="Cancelar inscrição"
        loading={cancelMutation.isPending}
        onConfirm={handleCancel}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}