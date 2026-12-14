import {
  LayoutDashboard,
  CalendarDays,
  CalendarCheck,
  Award,
  UserRound,
  Users,
} from 'lucide-react';

export const DASHBOARD_NAVIGATION = {
  PARTICIPANT: [
    {
      label: 'Visão geral',
      to: '/participante',
      icon: LayoutDashboard,
      end: true,
    },
    {
      label: 'Minhas inscrições',
      to: '/participante/inscricoes',
      icon: CalendarCheck,
    },
    {
      label: 'Meus certificados',
      to: '/participante/certificados',
      icon: Award,
    },
    {
      label: 'Meu perfil',
      to: '/participante/perfil',
      icon: UserRound,
    },
  ],

  ORGANIZER: [
    {
      label: 'Visão geral',
      to: '/organizador',
      icon: LayoutDashboard,
      end: true,
    },
    {
      label: 'Meus eventos',
      to: '/organizador/eventos',
      icon: CalendarDays,
    },
    {
      label: 'Meu perfil',
      to: '/organizador/perfil',
      icon: UserRound,
    },
  ],

  ADMIN: [
    {
      label: 'Visão geral',
      to: '/admin',
      icon: LayoutDashboard,
      end: true,
    },
    {
      label: 'Gerenciar usuários',
      to: '/admin/usuarios',
      icon: Users,
    },
    {
      label: 'Gerenciar eventos',
      to: '/admin/eventos',
      icon: CalendarDays,
    },
    {
      label: 'Meu perfil',
      to: '/admin/perfil',
      icon: UserRound,
    },
  ],
};