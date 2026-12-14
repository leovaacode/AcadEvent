import { Link } from 'react-router-dom';

import {
  Users,
  CalendarDays,
  UserCheck,
  Ticket,
  ShieldCheck,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';

import {
  useAdminUsers,
  useAdminEvents,
} from '@/hooks/useAdmin';

import StatCard from '@/components/shared/StatCard';
import RoleDistribution from '@/components/shared/RoleDistribution';

export default function AdminDashboard() {
  const { user } = useAuth();

  const usersQuery = useAdminUsers();
  const eventsQuery = useAdminEvents();

  const users = usersQuery.data ?? [];
  const events = eventsQuery.data ?? [];

  const organizers = users.filter(
    (user) => user.role === 'ORGANIZER',
  );

  const totalRegistrations = events.reduce(
    (total, event) =>
      total +
      (
        event.confirmedRegistrations ??
        Math.max(0, event.capacity - event.availableSpots)
      ),
    0,
  );

  const loading =
    usersQuery.isPending ||
    eventsQuery.isPending;

  const hasError =
    usersQuery.isError ||
    eventsQuery.isError;

  const stats = [
    {
      label: 'Usuários cadastrados',
      value: users.length,
      icon: Users,
      description: 'Comunidade acadêmica',
    },
    {
      label: 'Eventos cadastrados',
      value: events.length,
      icon: CalendarDays,
      description: 'Eventos de todos os organizadores',
    },
    {
      label: 'Organizadores',
      value: organizers.length,
      icon: UserCheck,
      description: 'Usuários responsáveis por eventos',
    },
    {
      label: 'Inscrições confirmadas',
      value: totalRegistrations,
      icon: Ticket,
      description: 'Participações em toda a plataforma',
    },
  ];

  const actions = [
    {
      title: 'Gerenciar usuários',
      description:
        'Consulte usuários e gerencie suas permissões de acesso.',
      icon: Users,
      to: '/admin/usuarios',
    },
    {
      title: 'Gerenciar eventos',
      description:
        'Acompanhe os eventos de todos os organizadores.',
      icon: CalendarDays,
      to: '/admin/eventos',
    },
  ];

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-forest p-7 text-white sm:p-10">
        <ShieldCheck
          size={240}
          strokeWidth={0.7}
          className="absolute -right-8 -bottom-12 text-white/5"
          aria-hidden="true"
        />

        <div className="relative">
          <span className="text-xs font-bold tracking-widest text-green-300">
            ADMINISTRAÇÃO DA PLATAFORMA
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Olá, {user.name.split(' ')[0]}!
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-green-100/80 sm:text-base">
            Acompanhe os indicadores da plataforma, gerencie
            usuários e supervisione as atividades acadêmicas.
          </p>
        </div>
      </section>

      {hasError ? (
        <div className="rounded-2xl bg-red-50 p-6 text-red-700">
          <AlertCircle size={25} />

          <p className="mt-3 text-sm">
            Não foi possível carregar os dados administrativos.
          </p>

          <button
            type="button"
            onClick={() => {
              usersQuery.refetch();
              eventsQuery.refetch();
            }}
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
                value={loading ? '—' : stat.value}
              />
            ))}
          </section>

          <div className="grid gap-6 xl:grid-cols-2">
            {loading ? (
              <div
                role="status"
                className="flex min-h-64 items-center justify-center rounded-2xl border border-border bg-white"
              >
                <LoaderCircle
                  size={28}
                  className="animate-spin text-primary"
                />
              </div>
            ) : (
              <RoleDistribution users={users} />
            )}

            <section className="rounded-2xl border border-border bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold">
                Ações rápidas
              </h2>

              <p className="mt-2 text-sm text-muted">
                Acesse as principais ferramentas administrativas.
              </p>

              <div className="mt-6 space-y-4">
                {actions.map(({ title, description, icon: Icon, to }) => (
                  <Link
                    key={to}
                    to={to}
                    className="group flex items-center gap-4 rounded-2xl border border-border p-5 transition-colors hover:border-primary hover:bg-primary-soft"
                  >
                    <div className="shrink-0 rounded-xl bg-primary-soft p-3 text-primary">
                      <Icon size={24} />
                    </div>

                    <div className="flex-1">
                      <h3 className="text-sm font-bold">
                        {title}
                      </h3>

                      <p className="mt-2 text-xs leading-relaxed text-muted">
                        {description}
                      </p>
                    </div>

                    <ArrowRight
                      size={20}
                      className="shrink-0 text-primary"
                    />
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}