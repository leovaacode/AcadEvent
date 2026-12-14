import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';

import {
  CalendarDays,
  CalendarCheck,
  CalendarClock,
  Users,
  Plus,
  ArrowRight,
  MapPin,
  GraduationCap,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { useOrganizerEvents } from '@/hooks/useOrganizer';

import {
  formatEventDate,
  getOccupancyPercentage,
} from '@/utils/event.utils';

import StatCard from '@/components/shared/StatCard';

export default function OrganizerDashboard() {
  const { user } = useAuth();

  const { data, isPending, isError, refetch } =
    useOrganizerEvents();

  const events = data ?? [];

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const upcoming = events.filter(
    (event) => new Date(event.startDate).getTime() > now,
  );

  const finished = events.filter(
    (event) => new Date(event.endDate).getTime() <= now,
  );

  const totalRegistrations = events.reduce(
    (total, event) =>
      total +
      Math.max(0, event.capacity - event.availableSpots),
    0,
  );

  const recentEvents = [...events]
    .sort(
      (a, b) =>
        new Date(b.createdAt ?? b.startDate) -
        new Date(a.createdAt ?? a.startDate),
    )
    .slice(0, 5);

  const stats = [
    {
      label: 'Meus eventos',
      value: events.length,
      icon: CalendarDays,
      description: 'Total de eventos cadastrados',
    },
    {
      label: 'Inscrições confirmadas',
      value: totalRegistrations,
      icon: Users,
      description: 'Participações nos seus eventos',
    },
    {
      label: 'Próximos eventos',
      value: upcoming.length,
      icon: CalendarClock,
      description: 'Eventos programados',
    },
    {
      label: 'Eventos encerrados',
      value: finished.length,
      icon: CalendarCheck,
      description: 'Atividades concluídas',
    },
  ];

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-forest p-7 text-white sm:p-10">
        <GraduationCap
          size={240}
          strokeWidth={0.7}
          className="absolute -right-8 -bottom-14 text-white/5"
          aria-hidden="true"
        />

        <div className="relative">
          <span className="text-xs font-bold tracking-widest text-green-300">
            GESTÃO ACADÊMICA
          </span>

          <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">
            Olá, {user.name.split(' ')[0]}!
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-green-100/80 sm:text-base">
            Gerencie seus eventos, acompanhe as inscrições
            e promova novas experiências acadêmicas.
          </p>

          <Link
            to="/organizador/eventos"
            className="mt-6 inline-flex items-center gap-3 rounded-xl bg-white px-5 py-3.5 text-sm font-bold text-forest hover:bg-green-100"
          >
            <Plus size={20} />
            Gerenciar meus eventos
          </Link>
        </div>
      </section>

      {isError ? (
        <div className="rounded-2xl bg-red-50 p-6 text-red-700">
          <AlertCircle size={25} />

          <p className="mt-3 text-sm">
            Não foi possível carregar seus eventos.
          </p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 text-sm font-bold underline"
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
                value={isPending ? '—' : stat.value}
              />
            ))}
          </section>

          <section>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold">
                  Meus eventos
                </h2>

                <p className="mt-1 text-sm text-muted">
                  Acompanhe o desempenho dos seus eventos.
                </p>
              </div>

              <Link
                to="/organizador/eventos"
                className="flex items-center gap-2 text-sm font-bold text-primary hover:underline"
              >
                Ver todos
                <ArrowRight size={17} />
              </Link>
            </div>

            {isPending ? (
              <div role="status" className="flex justify-center py-16">
                <LoaderCircle
                  size={30}
                  className="animate-spin text-primary"
                />
              </div>
            ) : recentEvents.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-white p-12 text-center">
                <CalendarDays
                  size={42}
                  className="mx-auto text-primary"
                />

                <h3 className="mt-4 text-lg font-bold">
                  Nenhum evento cadastrado
                </h3>

                <p className="mt-2 text-sm text-muted">
                  Comece a organizar suas atividades acadêmicas.
                </p>

                <Link
                  to="/organizador/eventos"
                  className="mt-5 inline-block rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white"
                >
                  Gerenciar eventos
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentEvents.map((event) => {
                  const occupancy =
                    getOccupancyPercentage(event);

                  return (
                    <article
                      key={event.id}
                      className="rounded-2xl border border-border bg-white p-5 shadow-sm"
                    >
                      <div className="flex flex-wrap items-center gap-5">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary-soft text-primary">
                          {event.imageUrl ? (
                            <img
                              src={event.imageUrl}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <CalendarDays size={28} />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="font-bold text-foreground">
                            {event.title}
                          </h3>

                          <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted">
                            <span>
                              {formatEventDate(event.startDate)}
                            </span>

                            <span className="flex items-center gap-1">
                              <MapPin size={14} />
                              {event.location}
                            </span>
                          </div>
                        </div>

                        <Link
                          to="/organizador/eventos"
                          className="text-sm font-bold text-primary hover:underline"
                        >
                          Gerenciar
                        </Link>
                      </div>

                      <div className="mt-5">
                        <div className="mb-2 flex justify-between text-xs text-muted">
                          <span>Ocupação das vagas</span>
                          <span>
                            {Math.round(occupancy)}%
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-primary-soft">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${occupancy}%` }}
                          />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}