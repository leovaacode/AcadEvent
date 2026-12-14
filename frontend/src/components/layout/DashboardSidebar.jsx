import { NavLink, Link } from 'react-router-dom';

import {
  GraduationCap,
  Compass,
  LogOut,
  X,
} from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { ROLE_LABELS } from '@/constants/roles';
import {
  DASHBOARD_NAVIGATION,
} from '@/constants/dashboard.navigation';

export default function DashboardSidebar({ onClose }) {
  const { user, logout } = useAuth();

  const navigation =
    DASHBOARD_NAVIGATION[user.role] ?? [];

  const navigationClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-white/15 text-white'
        : 'text-green-100/70 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col bg-forest p-5 text-white xl:w-72">
      <div className="flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="rounded-xl bg-white/10 p-2.5">
            <GraduationCap size={28} />
          </div>

          <div>
            <span className="font-heading text-xl font-extrabold">
              AcadEvent
            </span>

            <p className="text-[10px] text-green-100/60">
              IFNMG · Campus Salinas
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar menu"
          className="p-1 text-white lg:hidden"
        >
          <X size={22} />
        </button>
      </div>

      <div className="mt-12 mb-4 px-4">
        <p className="text-[10px] font-bold tracking-widest text-green-200/60 uppercase">
          Área do {ROLE_LABELS[user.role]}
        </p>
      </div>

      <nav className="space-y-1" aria-label="Menu do painel">
        {navigation.map(
          ({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={navigationClass}
              onClick={onClose}
            >
              <Icon size={20} />
              {label}
            </NavLink>
          ),
        )}
      </nav>

      <div className="my-6 border-t border-white/10" />

      <Link
        to="/#eventos"
        className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium text-green-100/70 hover:bg-white/10 hover:text-white"
      >
        <Compass size={20} />
        Explorar eventos
      </Link>

      <div className="mt-auto">
        <div className="mb-4 border-t border-white/10" />

        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium text-green-100/70 transition-colors hover:bg-red-500/20 hover:text-white"
        >
          <LogOut size={20} />
          Sair da conta
        </button>

        <p className="mt-5 px-4 text-[10px] text-green-100/40">
          AcadEvent · Projeto acadêmico
        </p>
      </div>
    </aside>
  );
}