import { useState } from 'react';
import { toast } from 'sonner';

import {
  Users,
  Search,
  ShieldCheck,
  UserRound,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';

import {
  useAdminUsers,
  useUpdateUserRole,
} from '@/hooks/useAdmin';

import { ROLE_LABELS } from '@/constants/roles';
import { getApiError } from '@/utils/api.errors';
import { formatEventDate } from '@/utils/event.utils';

import ConfirmDialog from '@/components/ui/ConfirmDialog';

const filters = [
  { label: 'Todos', value: 'ALL' },
  { label: 'Administradores', value: 'ADMIN' },
  { label: 'Organizadores', value: 'ORGANIZER' },
  { label: 'Participantes', value: 'PARTICIPANT' },
];

const roleStyles = {
  ADMIN: 'bg-purple-100 text-purple-700',
  ORGANIZER: 'bg-blue-100 text-blue-700',
  PARTICIPANT: 'bg-green-100 text-green-800',
};

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [confirmation, setConfirmation] = useState(null);

  const {
    data,
    isPending,
    isError,
    refetch,
  } = useAdminUsers();

  const roleMutation = useUpdateUserRole();

  const users = data ?? [];

  const searchTerm = search.trim().toLowerCase();

  const filtered = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm);

    const matchesFilter =
      filter === 'ALL' || user.role === filter;

    return matchesSearch && matchesFilter;
  });

  async function handleUpdateRole() {
    if (!confirmation) return;

    try {
      await roleMutation.mutateAsync({
        userId: confirmation.user.id,
        role: confirmation.role,
      });

      toast.success('Permissão atualizada com sucesso!');

      setConfirmation(null);
    } catch (error) {
      toast.error(
        getApiError(
          error,
          'Não foi possível alterar a permissão.',
        ),
      );
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs font-bold tracking-widest text-primary uppercase">
          Administração
        </span>

        <h1 className="mt-2 text-3xl font-extrabold text-forest">
          Gerenciar usuários
        </h1>

        <p className="mt-3 text-sm text-muted">
          Consulte as contas cadastradas e gerencie suas permissões.
        </p>
      </div>

      <section className="flex items-start gap-4 rounded-2xl border border-border bg-white p-5">
        <ShieldCheck
          size={28}
          className="shrink-0 text-primary"
        />

        <div>
          <h2 className="text-sm font-bold">
            Controle de acesso
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-muted">
            Administradores possuem acesso global à plataforma.
            Organizadores gerenciam seus eventos e participantes
            podem realizar inscrições.
          </p>
        </div>
      </section>

      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-white px-5">
          <Search size={20} className="text-muted" />

          <input
            type="search"
            aria-label="Pesquisar usuários"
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
      </div>

      {isPending ? (
        <div
          role="status"
          className="flex items-center justify-center gap-3 py-16 text-sm text-muted"
        >
          <LoaderCircle
            size={25}
            className="animate-spin text-primary"
          />

          Carregando usuários...
        </div>
      ) : isError ? (
        <div className="rounded-2xl bg-red-50 p-6 text-red-700">
          <AlertCircle size={25} />

          <p className="mt-3 text-sm">
            Não foi possível carregar os usuários.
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
          <Users
            size={42}
            className="mx-auto text-primary"
          />

          <h2 className="mt-4 text-xl font-bold">
            Nenhum usuário encontrado
          </h2>

          <p className="mt-2 text-sm text-muted">
            Nenhum usuário corresponde aos filtros selecionados.
          </p>
        </div>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
          <div className="border-b border-border px-6 py-5">
            <p className="text-sm font-medium text-muted">
              {filtered.length}{' '}
              {filtered.length === 1
                ? 'usuário encontrado'
                : 'usuários encontrados'}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-background">
                <tr className="text-xs font-semibold text-muted">
                  <th className="px-6 py-4">Usuário</th>
                  <th className="px-6 py-4">Perfil atual</th>
                  <th className="px-6 py-4">Cadastro</th>
                  <th className="px-6 py-4">Permissão</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {filtered.map((user) => {
                  const isCurrentUser =
                    user.id === currentUser.id;

                  return (
                    <tr
                      key={user.id}
                      className="transition-colors hover:bg-background"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                            <UserRound size={22} />
                          </div>

                          <div>
                            <p className="text-sm font-bold">
                              {user.name}
                              {isCurrentUser && ' (Você)'}
                            </p>

                            <p className="mt-1 text-xs text-muted">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                            roleStyles[user.role] ??
                            'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {ROLE_LABELS[user.role]}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-xs text-muted">
                        {formatEventDate(user.createdAt)}
                      </td>

                      <td className="px-6 py-5">
                        {isCurrentUser ? (
                          <span className="text-xs font-medium text-muted">
                            Sua conta
                          </span>
                        ) : (
                          <select
                            value={user.role}
                            disabled={roleMutation.isPending}
                            aria-label={`Alterar perfil de ${user.name}`}
                            onChange={(event) =>
                              setConfirmation({
                                user,
                                role: event.target.value,
                              })
                            }
                            className="rounded-xl border border-border bg-background px-3 py-3 text-xs font-semibold disabled:opacity-50"
                          >
                            <option value="PARTICIPANT">
                              Participante
                            </option>

                            <option value="ORGANIZER">
                              Organizador
                            </option>

                            <option value="ADMIN">
                              Administrador
                            </option>
                          </select>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <ConfirmDialog
        open={Boolean(confirmation)}
        title="Alterar permissão?"
        description={`Você está prestes a alterar o perfil de ${confirmation?.user.name ?? ''} para ${ROLE_LABELS[confirmation?.role] ?? ''}. Essa alteração modificará suas permissões de acesso à plataforma.`}
        confirmLabel="Alterar permissão"
        variant={
          confirmation?.role === 'ADMIN'
            ? 'danger'
            : 'primary'
        }
        loading={roleMutation.isPending}
        onConfirm={handleUpdateRole}
        onClose={() => setConfirmation(null)}
      />
    </div>
  );
}