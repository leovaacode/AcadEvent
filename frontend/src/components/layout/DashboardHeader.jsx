import {
  Menu,
  UserRound,
  ChevronRight,
} from 'lucide-react';

import { useLocation } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { ROLE_LABELS } from '@/constants/roles';
import {
  DASHBOARD_NAVIGATION,
} from '@/constants/dashboard.navigation';

export default function DashboardHeader({ onMenuClick }) {
  const { user } = useAuth();
  const location = useLocation();

  const navigation =
    DASHBOARD_NAVIGATION[user.role] ?? [];

  const currentPage = navigation.find(
    (item) => item.to === location.pathname,
  );

  const pageLabel =
  location.pathname.endsWith('/participantes')
    ? 'Gerenciar participantes'
    : location.pathname.endsWith('/editar')
      ? 'Editar evento'
      : location.pathname.endsWith('/novo')
        ? 'Criar evento'
        : currentPage?.label ?? 'Visão geral';

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-border bg-white/95 px-5 backdrop-blur-xl sm:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Abrir menu"
          className="rounded-lg p-2 text-forest lg:hidden"
        >
          <Menu size={24} />
        </button>

        <div className="flex items-center gap-2 text-sm">
          <span className="hidden text-muted sm:block">
            Meu painel
          </span>

          <ChevronRight
            size={15}
            className="hidden text-muted sm:block"
          />

          <span className="font-semibold text-foreground">
            {pageLabel}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-bold text-foreground">
            {user.name}
          </p>

          <p className="text-xs text-muted">
            {ROLE_LABELS[user.role]}
          </p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-primary">
          <UserRound size={22} />
        </div>
      </div>
    </header>
  );
}