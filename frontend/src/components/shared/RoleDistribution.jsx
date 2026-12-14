import { Users } from 'lucide-react';

export default function RoleDistribution({ users = [] }) {
  const roles = [
    {
      label: 'Administradores',
      value: 'ADMIN',
      color: 'bg-forest',
    },
    {
      label: 'Organizadores',
      value: 'ORGANIZER',
      color: 'bg-primary',
    },
    {
      label: 'Participantes',
      value: 'PARTICIPANT',
      color: 'bg-primary-light',
    },
  ];

  return (
    <section className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-primary-soft p-3 text-primary">
          <Users size={23} />
        </div>

        <div>
          <h2 className="text-lg font-extrabold">
            Distribuição de usuários
          </h2>

          <p className="mt-1 text-xs text-muted">
            Composição da comunidade acadêmica
          </p>
        </div>
      </div>

      <div className="mt-8 space-y-7">
        {roles.map((role) => {
          const count = users.filter(
            (user) => user.role === role.value,
          ).length;

          const percentage = users.length
            ? (count / users.length) * 100
            : 0;

          return (
            <div key={role.value}>
              <div className="mb-3 flex justify-between gap-3 text-sm">
                <span className="font-medium text-foreground">
                  {role.label}
                </span>

                <span className="text-muted">
                  {count} · {percentage.toFixed(1)}%
                </span>
              </div>

              <div
                role="progressbar"
                aria-label={role.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(percentage)}
                className="h-3 overflow-hidden rounded-full bg-primary-soft"
              >
                <div
                  className={`h-full rounded-full transition-all ${role.color}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 border-t border-border pt-5">
        <p className="text-sm text-muted">
          Total de usuários cadastrados
        </p>

        <p className="mt-2 text-3xl font-extrabold text-forest">
          {users.length}
        </p>
      </div>
    </section>
  );
}