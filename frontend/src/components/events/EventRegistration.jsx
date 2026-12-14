import { useNavigate } from 'react-router-dom';

import {
  CalendarCheck,
  CheckCircle,
  LockKeyhole,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react';

import { toast } from 'sonner';

import { useAuth } from '@/hooks/useAuth';

import {
  useMyRegistrations,
  useRegisterForEvent,
} from '@/hooks/useRegistrations';

import { ROLES } from '@/constants/roles';
import { getApiError } from '@/utils/api.errors';

export default function EventRegistration({ event, onClose }) {
  const navigate = useNavigate();

  const { user, isAuthenticated, isLoading } = useAuth();

  const { data, isPending, isError } = useMyRegistrations();

  const registrationMutation = useRegisterForEvent();

  const registrations = Array.isArray(data)
    ? data
    : data?.data ?? [];

  const existingRegistration = registrations.find(
    (registration) =>
      (registration.eventId === event.id ||
        registration.event?.id === event.id) &&
      registration.status === 'CONFIRMED',
  );

  const alreadyRegistered =
    Boolean(existingRegistration) ||
    registrationMutation.isSuccess;

  const eventStarted =
    new Date(event.startDate) <= new Date();

  const soldOut = event.availableSpots <= 0;

  async function handleRegistration() {
    try {
      await registrationMutation.mutateAsync(event.id);

      toast.success('Inscrição realizada com sucesso!');
    } catch (error) {
      toast.error(
        getApiError(error, 'Não foi possível realizar a inscrição.'),
      );
    }
  }

  function handleLogin() {
    onClose?.();
    navigate('/login');
  }

  const buttonClass =
    'flex w-full items-center justify-center gap-3 rounded-xl bg-primary px-6 py-4 text-sm font-bold text-white transition-colors hover:bg-forest disabled:opacity-60';

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-3 py-5 text-sm text-muted">
        <LoaderCircle size={20} className="animate-spin" />
        Verificando sessão...
      </div>
    );
  }

  if (alreadyRegistered && isAuthenticated) {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
        <div className="flex items-center gap-3 text-primary">
          <CheckCircle size={25} />

          <h3 className="font-bold">
            Inscrição confirmada!
          </h3>
        </div>

        <p className="mt-2 text-sm text-muted">
          Você já está inscrito neste evento.
          Acompanhe sua participação pelo seu painel.
        </p>

        <button
          type="button"
          onClick={() => {
            onClose?.();
            navigate('/participante');
          }}
          className="mt-4 text-sm font-bold text-primary hover:underline"
        >
          Acessar meu painel
        </button>
      </div>
    );
  }

  if (eventStarted || soldOut) {
    return (
      <div className="flex items-center gap-3 rounded-xl bg-slate-100 p-4 text-sm text-slate-600">
        <AlertCircle size={22} className="shrink-0" />

        {eventStarted
          ? 'O período de inscrições foi encerrado.'
          : 'Todas as vagas deste evento foram preenchidas.'}
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="space-y-3">
        <button
          type="button"
          onClick={handleLogin}
          className={buttonClass}
        >
          <LockKeyhole size={19} />
          Entre para se inscrever
        </button>

        <p className="text-center text-xs text-muted">
          Você precisa de uma conta para participar.
        </p>
      </div>
    );
  }

  if (user.role !== ROLES.PARTICIPANT) {
    return (
      <div className="rounded-xl bg-background p-4 text-sm text-muted">
        As inscrições são destinadas aos usuários
        com perfil de participante.
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="flex items-center justify-center gap-3 py-5 text-sm text-muted">
        <LoaderCircle size={20} className="animate-spin" />
        Verificando inscrições...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
        Não foi possível verificar suas inscrições.
        Atualize a página e tente novamente.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleRegistration}
        disabled={registrationMutation.isPending}
        className={buttonClass}
      >
        {registrationMutation.isPending ? (
          <>
            <LoaderCircle
              size={20}
              className="animate-spin"
            />
            Realizando inscrição...
          </>
        ) : (
          <>
            <CalendarCheck size={20} />
            Inscrever-se no evento
          </>
        )}
      </button>

      <p className="text-center text-xs text-muted">
        {event.availableSpots} vagas disponíveis
      </p>
    </div>
  );
}