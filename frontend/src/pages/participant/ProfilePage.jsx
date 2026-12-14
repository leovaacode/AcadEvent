import { UserRound, ShieldCheck } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { ROLE_LABELS } from '@/constants/roles';
import { formatEventDate } from '@/utils/event.utils';

export default function ProfilePage() {
  const { user } = useAuth();

  const fields = [
    { label: 'Nome completo', value: user.name },
    { label: 'E-mail', value: user.email },
    { label: 'Perfil de acesso', value: ROLE_LABELS[user.role] },
    {
      label: 'Membro desde',
      value: formatEventDate(user.createdAt),
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-forest">
        Meu perfil
      </h1>

      <p className="mt-2 text-sm text-muted">
        Consulte as informações da sua conta.
      </p>

      <section className="mt-8 max-w-3xl rounded-3xl border border-border bg-white p-7">
        <div className="flex items-center gap-5">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <UserRound size={40} />
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-forest">
              {user.name}
            </h2>

            <span className="mt-2 inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary">
              <ShieldCheck size={15} />
              {ROLE_LABELS[user.role]}
            </span>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <div
              key={field.label}
              className="rounded-xl bg-background p-5"
            >
              <p className="text-xs text-muted">
                {field.label}
              </p>

              <p className="mt-2 break-all text-sm font-semibold">
                {field.value}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}