import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';

import {
  ArrowLeft,
  Users,
  CalendarCheck,
  Ticket,
  UserCheck,
  Search,
  Award,
  Clock3,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
  UserRound,
} from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { useEvent } from '@/hooks/useEvents';

import {
  useEventParticipants,
  useUpdateAttendance,
  useIssueCertificate,
} from '@/hooks/useOrganizer';

import { formatEventDate } from '@/utils/event.utils';
import { getApiError } from '@/utils/api.errors';

import StatCard from '@/components/shared/StatCard';
import RegistrationStatus from '@/components/shared/RegistrationStatus';
import ConfirmDialog from '@/components/ui/ConfirmDialog';

const filters = [
  { label: 'Todos', value: 'ALL' },
  { label: 'Confirmados', value: 'CONFIRMED' },
  { label: 'Cancelados', value: 'CANCELED' },
  { label: 'Presentes', value: 'ATTENDED' },
];

export default function EventParticipantsPage() {
  const { eventId } = useParams();
  const { user } = useAuth();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [confirmation, setConfirmation] = useState(null);
  const [issuedCertificates, setIssuedCertificates] = useState({});

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const eventQuery = useEvent(eventId);
  const participantsQuery = useEventParticipants(eventId);

  const attendanceMutation = useUpdateAttendance();
  const certificateMutation = useIssueCertificate();

  const event =
    eventQuery.data?.data ?? eventQuery.data;

  const result = participantsQuery.data;
  const participants = result?.participants ?? [];

  const loading =
    eventQuery.isPending ||
    participantsQuery.isPending;

  const hasError =
    eventQuery.isError ||
    participantsQuery.isError;

  const processing =
    attendanceMutation.isPending ||
    certificateMutation.isPending;

  const eventStarted = Boolean(
    event && new Date(event.startDate).getTime() <= now,
  );

  const eventFinished = Boolean(
    event && new Date(event.endDate).getTime() <= now,
  );

  const attendedCount = participants.filter(
    (participant) =>
      participant.status === 'CONFIRMED' &&
      participant.attended,
  ).length;

  const searchTerm = search.trim().toLowerCase();

  const filtered = participants.filter((participant) => {
    const matchesSearch =
      participant.user.name
        .toLowerCase()
        .includes(searchTerm) ||
      participant.user.email
        .toLowerCase()
        .includes(searchTerm);

    const matchesFilter =
      filter === 'ALL' ||
      (filter === 'ATTENDED'
        ? participant.attended &&
          participant.status === 'CONFIRMED'
        : participant.status === filter);

    return matchesSearch && matchesFilter;
  });

  const backTo =
    user.role === 'ADMIN'
      ? '/admin/eventos'
      : '/organizador/eventos';

  function hasCertificate(participant) {
    return Boolean(
      participant.certificate ||
      issuedCertificates[participant.id],
    );
  }

  async function handleConfirm() {
    if (!confirmation) return;

    const { participant, type } = confirmation;

    try {
      if (type === 'attendance') {
        await attendanceMutation.mutateAsync({
          registrationId: participant.id,
          attended: !participant.attended,
        });

        toast.success(
          participant.attended
            ? 'Presença removida com sucesso.'
            : 'Presença registrada com sucesso.',
        );
      } else {
        const response =
          await certificateMutation.mutateAsync(
            participant.id,
          );

        setIssuedCertificates((previous) => ({
          ...previous,
          [participant.id]: response ?? true,
        }));

        toast.success('Certificado emitido com sucesso!');
      }

      setConfirmation(null);
    } catch (error) {
      toast.error(
        getApiError(
          error,
          'Não foi possível concluir a operação.',
        ),
      );
    }
  }

  if (loading) {
    return (
      <div
        role="status"
        className="flex items-center justify-center gap-3 py-20 text-sm text-muted"
      >
        <LoaderCircle
          size={28}
          className="animate-spin text-primary"
        />

        Carregando participantes...
      </div>
    );
  }

  if (hasError || !event || !result) {
    return (
      <div className="space-y-5">
        <Link
          to={backTo}
          className="inline-flex items-center gap-2 text-sm font-bold text-primary"
        >
          <ArrowLeft size={18} />
          Voltar aos eventos
        </Link>

        <div className="rounded-2xl bg-red-50 p-6 text-red-700">
          <AlertCircle size={28} />

          <p className="mt-3 text-sm">
            Não foi possível consultar os participantes deste evento.
          </p>

          <button
            type="button"
            onClick={() => {
              eventQuery.refetch();
              participantsQuery.refetch();
            }}
            className="mt-3 text-sm font-bold underline"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  const ownsEvent =
    event.organizerId === user.id ||
    event.organizer?.id === user.id;

  if (!ownsEvent && user.role !== 'ADMIN') {
    return (
      <div className="rounded-2xl bg-red-50 p-6 text-red-700">
        Você não possui permissão para gerenciar este evento.
      </div>
    );
  }

  const stats = [
    {
      label: 'Capacidade total',
      value: result.capacity,
      icon: Users,
    },
    {
      label: 'Inscrições confirmadas',
      value: result.confirmedRegistrations,
      icon: CalendarCheck,
    },
    {
      label: 'Vagas disponíveis',
      value: result.availableSpots,
      icon: Ticket,
    },
    {
      label: 'Presenças registradas',
      value: attendedCount,
      icon: UserCheck,
    },
  ];

  return (
    <div className="space-y-8">
      <Link
        to={backTo}
        className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
      >
        <ArrowLeft size={18} />
        Voltar aos eventos
      </Link>

      <div>
        <span className="text-xs font-bold tracking-widest text-primary uppercase">
          Gestão de participantes
        </span>

        <h1 className="mt-2 text-3xl font-extrabold text-forest">
          {result.eventTitle}
        </h1>

        <p className="mt-3 text-sm text-muted">
          Gerencie inscrições, presenças e certificados.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      <section className="flex items-start gap-3 rounded-2xl border border-border bg-white p-5">
        <Clock3
          size={23}
          className="shrink-0 text-primary"
        />

        <div>
          <h2 className="text-sm font-bold">
            {eventFinished
              ? 'Evento encerrado'
              : eventStarted
                ? 'Evento em andamento'
                : 'Evento programado'}
          </h2>

          <p className="mt-1 text-sm leading-relaxed text-muted">
            {eventFinished
              ? 'Registre as presenças pendentes e emita os certificados dos participantes elegíveis.'
              : eventStarted
                ? 'O registro de presença está disponível. Os certificados serão liberados após o encerramento.'
                : 'O registro de presença será liberado após o início do evento.'}
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-white px-5">
          <Search size={20} className="text-muted" />

          <input
            type="search"
            aria-label="Pesquisar participantes"
            placeholder="Pesquisar por nome ou e-mail..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full bg-transparent py-4 text-sm outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
              className={`rounded-xl px-5 py-3 text-xs font-semibold transition-colors ${
                filter === item.value
                  ? 'bg-primary text-white'
                  : 'border border-border bg-white text-muted hover:bg-primary-soft'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-white p-12 text-center">
          <Users
            size={42}
            className="mx-auto text-primary"
          />

          <h2 className="mt-4 text-xl font-bold">
            Nenhum participante encontrado
          </h2>

          <p className="mt-2 text-sm text-muted">
            Nenhuma inscrição corresponde aos filtros selecionados.
          </p>
        </div>
      ) : (
        <section className="space-y-4">
          <p className="text-sm text-muted">
            {filtered.length}{' '}
            {filtered.length === 1
              ? 'participante encontrado'
              : 'participantes encontrados'}
          </p>

          {filtered.map((participant) => {
            const confirmed =
              participant.status === 'CONFIRMED';

            const certificateIssued =
              hasCertificate(participant);

            const canChangeAttendance =
              confirmed &&
              eventStarted &&
              !certificateIssued;

            const canIssueCertificate =
              confirmed &&
              participant.attended &&
              eventFinished &&
              !certificateIssued;

            return (
              <article
                key={participant.id}
                className="rounded-2xl border border-border bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                      <UserRound size={26} />
                    </div>

                    <div className="min-w-0">
                      <h2 className="font-bold text-foreground">
                        {participant.user.name}
                      </h2>

                      <p className="mt-1 break-all text-xs text-muted">
                        {participant.user.email}
                      </p>

                      <p className="mt-1 text-xs text-muted">
                        Inscrito em{' '}
                        {formatEventDate(participant.createdAt)}
                      </p>
                    </div>
                  </div>

                  <RegistrationStatus
                    status={participant.status}
                  />
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <span
                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${
                      participant.attended
                        ? 'bg-green-100 text-green-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {participant.attended ? (
                      <CheckCircle size={16} />
                    ) : (
                      <Clock3 size={16} />
                    )}

                    {participant.attended
                      ? 'Presença confirmada'
                      : 'Presença pendente'}
                  </span>

                  {certificateIssued && (
                    <span className="inline-flex items-center gap-2 rounded-lg bg-green-100 px-3 py-2 text-xs font-semibold text-green-800">
                      <Award size={16} />
                      Certificado emitido
                    </span>
                  )}
                </div>

                {confirmed && (
                  <div className="mt-5 flex flex-wrap justify-end gap-3 border-t border-border pt-5">
                    <button
                      type="button"
                      disabled={
                        !canChangeAttendance || processing
                      }
                      onClick={() =>
                        setConfirmation({
                          type: 'attendance',
                          participant,
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-3 text-xs font-bold text-primary hover:bg-primary-soft disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <UserCheck size={17} />

                      {participant.attended
                        ? 'Remover presença'
                        : 'Registrar presença'}
                    </button>

                    <button
                      type="button"
                      disabled={
                        !canIssueCertificate || processing
                      }
                      onClick={() =>
                        setConfirmation({
                          type: 'certificate',
                          participant,
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-xs font-bold text-white hover:bg-forest disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Award size={17} />

                      {certificateIssued
                        ? 'Certificado emitido'
                        : 'Emitir certificado'}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      <ConfirmDialog
        open={Boolean(confirmation)}
        title={
          confirmation?.type === 'certificate'
            ? 'Emitir certificado?'
            : confirmation?.participant.attended
              ? 'Remover presença?'
              : 'Confirmar presença?'
        }
        description={
          confirmation?.type === 'certificate'
            ? `Confirma a emissão do certificado acadêmico de ${confirmation.participant.user.name}?`
            : `Confirma a alteração do registro de presença de ${confirmation?.participant.user.name ?? ''}?`
        }
        confirmLabel={
          confirmation?.type === 'certificate'
            ? 'Emitir certificado'
            : 'Confirmar alteração'
        }
        loading={processing}
        onConfirm={handleConfirm}
        onClose={() => setConfirmation(null)}

        variant={
          confirmation?.type === 'attendance' &&
          confirmation?.participant.attended
            ? 'danger'
            : 'primary'
        }
      />
    </div>
  );
}