import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, LogOut, ArrowRight } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { ROLE_LABELS } from '@/constants/roles';

export default function DashboardPlaceholder() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-10 text-center shadow-sm">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <GraduationCap size={42} />
        </div>

        <span className="mt-6 inline-block rounded-full bg-primary-soft px-4 py-2 text-xs font-bold text-primary">
          {ROLE_LABELS[user.role]}
        </span>

        <h1 className="mt-5 text-3xl font-extrabold text-forest">
          Olá, {user.name}!
        </h1>

        <p className="mt-3 text-sm text-muted">
          Sua autenticação foi realizada com sucesso.
        </p>

        <div className="mt-6 rounded-xl bg-background p-4 text-sm">
          <p className="font-semibold">{user.email}</p>

          <p className="mt-1 text-muted">
            Seu painel será implementado na próxima etapa.
          </p>
        </div>

        <Link
          to="/"
          className="mt-7 flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-4 text-sm font-bold text-white hover:bg-forest"
        >
          Explorar eventos
          <ArrowRight size={18} />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-border px-5 py-4 text-sm font-semibold text-muted hover:text-red-600"
        >
          <LogOut size={18} />
          Sair da conta
        </button>
      </div>
    </main>
  );
}