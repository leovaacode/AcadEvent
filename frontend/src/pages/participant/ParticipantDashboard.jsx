import { Link } from 'react-router-dom';

import {
  CalendarCheck,
  CalendarDays,
  Award,
  Clock3,
  ArrowRight,
  MapPin,
  GraduationCap,
} from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { useMyRegistrations } from '@/hooks/useRegistrations';
import { useMyCertificates } from '@/hooks/useCertificates';
import { formatEventDate } from '@/utils/event.utils';

import StatCard from '@/components/shared/StatCard';

export default function ParticipantDashboard() {
  const { user } = useAuth();

  const registrationsQuery = useMyRegistrations();
  const certificatesQuery = useMyCertificates();

  const registrations = registrationsQuery.data ?? [];
  const certificates = certificatesQuery.data ?? [];

  const confirmed = registrations.filter(
    (registration) => registration.status === 'CONFIRMED',
  );

  const upcoming = confirmed
    .filter(
      (registration) =>
        new Date(registration.event.startDate) > new Date(),
    )
    .sort(
      (a, b) =>
        new Date(a.event.startDate) -
        new Date(b.event.startDate),
    );

  const certifiedHours = registrations.reduce(
    (total, registration) =>
      total +
      (registration.certificate
        ? registration.event.workload
        : 0),
    0,
  );

  const loading =
    registrationsQuery.isPending ||
    certificatesQuery.isPending;

  const hasError =
    registrationsQuery.isError ||
    certificatesQuery.isError;

  const stats = [
    {
      label: 'Inscrições confirmadas',
      value: confirmed.length,
      icon: CalendarCheck,
      description: 'Participações registradas',
    },
    {
      label: 'Próximos eventos',
      value: upcoming.length,
      icon: CalendarDays,
      description: 'Experiências que estão por vir',
    },
    {
      label: 'Certificados',
      value: certificates.length,
      icon: Award,
      description: 'Conquistas acadêmicas',
    },
    {
      label: 'Horas certificadas',
      value: `${certifiedHours}h`,
      icon: Clock3,
      description: 'Carga horária certificada',
    },
  ];

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-forest p-7 text-white sm:p-10">
        <GraduationCap
          size={220}
          strokeWidth={0.7}
          className="absolute -right-8 -bottom-12 text-white/5"
          aria-hidden="true"
        />

        <div className="relative">
          <span className="text-xs font-bold tracking-widest text-green-300">
            SUA JORNADA ACADÊMICA
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Olá, {user.name.split(' ')[0]}!
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-green-100/80 sm:text-base">
            Acompanhe suas participações, conquistas e
            descubra novas oportunidades para sua formação.
          </p>

          <Link
            to="/#eventos"
            className="mt-6 inline-flex items-center gap-3 rounded-xl bg-white px-5 py-3.5 text-sm font-bold text-forest transition-colors hover:bg-green-100"
          >
            Explorar eventos
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {hasError ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-5 text-sm text-red-700">
          <p>Não foi possível carregar todos os dados do painel.</p>

          <button
            type="button"
            onClick={() => {
              registrationsQuery.refetch();
              certificatesQuery.refetch();
            }}
            className="mt-3 font-bold underline"
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <StatCard
                key={stat.label}
                {...stat}
                value={loading ? '—' : stat.value}
              />
            ))}
          </section>

          <section>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-foreground">
                  Próximas participações
                </h2>

                <p className="mt-1 text-sm text-muted">
                  Confira os eventos da sua agenda.
                </p>
              </div>

              <Link
                to="/participante/inscricoes"
                className="flex items-center gap-2 text-sm font-bold text-primary hover:underline"
              >
                Ver todas
                <ArrowRight size={17} />
              </Link>
            </div>

            {loading ? (
              <div role="status" className="space-y-3">
                <div className="h-28 animate-pulse rounded-2xl bg-primary-soft" />
                <div className="h-28 animate-pulse rounded-2xl bg-primary-soft" />
              </div>
            ) : upcoming.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-white p-10 text-center">
                <CalendarDays
                  size={36}
                  className="mx-auto text-primary"
                />

                <h3 className="mt-4 font-bold">
                  Nenhuma participação agendada
                </h3>

                <p className="mt-2 text-sm text-muted">
                  Explore o catálogo e encontre seu próximo evento.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {upcoming.slice(0, 4).map(({ id, event }) => (
                  <article
                    key={id}
                    className="flex flex-wrap items-center gap-5 rounded-2xl border border-border bg-white p-5 shadow-sm"
                  >
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                      <CalendarDays size={30} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-foreground">
                        {event.title}
                      </h3>

                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted">
                        <span className="flex items-center gap-1.5">
                          <CalendarDays size={15} />
                          {formatEventDate(event.startDate)}
                        </span>

                        <span className="flex items-center gap-1.5">
                          <Clock3 size={15} />
                          {event.workload} horas
                        </span>

                        <span className="flex items-center gap-1.5">
                          <MapPin size={15} />
                          {event.location}
                        </span>
                      </div>
                    </div>

                    <span className="rounded-full bg-green-100 px-3 py-2 text-xs font-semibold text-green-800">
                      Confirmada
                    </span>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}