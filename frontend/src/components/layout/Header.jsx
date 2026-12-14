import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  ArrowUpRight,
  Menu,
  X,
  UserRound,
  LogOut,
} from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { ROLE_ROUTES, ROLE_LABELS } from '@/constants/roles';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const { user, isAuthenticated, isLoading, logout } = useAuth();

  const navigate = useNavigate();

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <img
            src="/branding/logo if salinas.png"
            alt="IFNMG Campus Salinas"
            className="h-14 w-14 object-contain"
          />

          <div>
            <span className="block font-heading text-2xl font-extrabold tracking-tight text-forest">
              AcadEvent
            </span>

            <span className="block text-xs text-muted">
              IFNMG · Campus Salinas
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <Link
            to="/"
            className="text-sm font-medium text-muted hover:text-primary"
          >
            Início
          </Link>

          <a
            href="/#eventos"
            className="text-sm font-medium text-muted hover:text-primary"
          >
            Eventos
          </a>
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          {!isLoading && (
            isAuthenticated ? (
              <>
                <Link
                  to={ROLE_ROUTES[user.role] || '/'}
                  className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-primary-soft"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary">
                    <UserRound size={20} />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {user.name.split(' ')[0]}
                    </p>

                    <p className="text-xs text-muted">
                      {ROLE_LABELS[user.role]}
                    </p>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sair da conta"
                  title="Sair da conta"
                  className="rounded-lg p-3 text-muted hover:bg-red-50 hover:text-red-600"
                >
                  <LogOut size={20} />
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-forest"
              >
                Entrar
                <ArrowUpRight size={16} />
              </Link>
            )
          )}
        </div>

        <button
          type="button"
          aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg p-2 text-forest md:hidden"
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {menuOpen && (
        <nav className="space-y-3 border-t border-border bg-white p-5 md:hidden">
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="block rounded-lg px-4 py-3 text-sm font-medium hover:bg-primary-soft"
          >
            Início
          </Link>

          <a
            href="/#eventos"
            onClick={() => setMenuOpen(false)}
            className="block rounded-lg px-4 py-3 text-sm font-medium hover:bg-primary-soft"
          >
            Eventos
          </a>

          {!isLoading && (
            isAuthenticated ? (
              <>
                <Link
                  to={ROLE_ROUTES[user.role] || '/'}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-xl bg-primary-soft px-4 py-3 text-sm font-bold text-primary"
                >
                  Meu painel
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full rounded-xl border border-border px-4 py-3 text-left text-sm font-semibold text-red-600"
                >
                  Sair da conta
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="block rounded-xl bg-primary px-4 py-3 text-center text-sm font-bold text-white"
              >
                Entrar
              </Link>
            )
          )}
        </nav>
      )}
    </header>
  );
}