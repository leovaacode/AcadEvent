import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

import {
  CalendarDays,
  Search,
  MapPin,
  Users,
  Clock3,
  LoaderCircle,
  AlertCircle,
  Plus,
  Pencil,
  Trash2,
} from 'lucide-react';

import {
  useOrganizerEvents,
  useDeleteEvent,
} from '@/hooks/useOrganizer';

import {
  formatEventDate,
  getOccupancyPercentage,
} from '@/utils/event.utils';

import { getApiError } from '@/utils/api.errors';

import ConfirmDialog from '@/components/ui/ConfirmDialog';

export default function OrganizerEventsPage() {
  const [search, setSearch] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);

  const { data, isPending, isError, refetch } =
    useOrganizerEvents();

  const deleteMutation = useDeleteEvent();

  const events = data ?? [];

  const filtered = events.filter((event) =>
    event.title
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  async function handleDelete() {
    if (!selectedEvent) return;

    try {
      await deleteMutation.mutateAsync(selectedEvent.id);

      toast.success('Evento excluído com sucesso.');

      setSelectedEvent(null);
    } catch (error) {
      toast.error(
        getApiError(error, 'Não foi possível excluir o evento.'),
      );
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold tracking-widest text-primary uppercase">
            Gestão acadêmica
          </span>

          <h1 className="mt-2 text-3xl font-extrabold text-forest">
            Meus eventos
          </h1>

          <p className="mt-3 text-sm text-muted">
            Consulte e gerencie os eventos que você organiza.
          </p>
        </div>

        <Link
          to="/organizador/eventos/novo"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-forest"
        >
          <Plus size={20} />
          Criar evento
        </Link>
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-border bg-white px-5">
        <Search size={20} className="text-muted" />

        <input
          type="search"
          aria-label="Pesquisar eventos"
          placeholder="Pesquisar meus eventos..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full bg-transparent py-4 text-sm outline-none"
        />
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

          Carregando eventos...
        </div>
      ) : isError ? (
        <div className="rounded-2xl bg-red-50 p-6 text-red-700">
          <AlertCircle size={25} />

          <p className="mt-3 text-sm">
            Não foi possível carregar seus eventos.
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
          <CalendarDays
            size={42}
            className="mx-auto text-primary"
          />

          <h2 className="mt-4 text-xl font-bold">
            Nenhum evento encontrado
          </h2>

          <p className="mt-2 text-sm text-muted">
            {search
              ? 'Tente pesquisar utilizando outro título.'
              : 'Você ainda não possui eventos cadastrados.'}
          </p>

          {!search && (
            <Link
              to="/organizador/eventos/novo"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white hover:bg-forest"
            >
              <Plus size={18} />
              Criar meu primeiro evento
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {filtered.map((event) => {
            const occupancy =
              getOccupancyPercentage(event);

            return (
              <article
                key={event.id}
                className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                {event.imageUrl ? (
                  <img
                    src={event.imageUrl}
                    alt={event.title}
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-48 items-center justify-center bg-primary-soft text-primary">
                    <CalendarDays size={48} />
                  </div>
                )}

                <div className="space-y-5 p-6">
                  <h2 className="text-lg font-extrabold">
                    {event.title}
                  </h2>

                  <div className="space-y-3 text-sm text-muted">
                    <p className="flex items-center gap-2">
                      <CalendarDays size={17} />
                      {formatEventDate(event.startDate)}
                    </p>

                    <p className="flex items-center gap-2">
                      <MapPin size={17} />
                      {event.location}
                    </p>

                    <p className="flex items-center gap-2">
                      <Clock3 size={17} />
                      {event.workload} horas
                    </p>

                    <p className="flex items-center gap-2">
                      <Users size={17} />
                      {event.capacity - event.availableSpots}
                      {' de '}
                      {event.capacity} vagas preenchidas
                    </p>
                  </div>

                  <div>
                    <div className="mb-2 flex justify-between text-xs text-muted">
                      <span>Ocupação</span>

                      <span>
                        {Math.round(occupancy)}%
                      </span>
                    </div>

                    <div
                      role="progressbar"
                      aria-label="Ocupação das vagas"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(occupancy)}
                      className="h-2 overflow-hidden rounded-full bg-primary-soft"
                    >
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${occupancy}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 border-t border-border pt-5">
                    <Link
                        to={`/organizador/eventos/${event.id}/participantes`}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-forest"
                    >
                        <Users size={17} />
                        Gerenciar participantes
                    </Link>

                    <Link
                        to={`/organizador/eventos/${event.id}/editar`}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-xs font-bold text-primary transition-colors hover:bg-primary-soft"
                    >
                        <Pencil size={16} />
                        Editar
                    </Link>

                    <button
                        type="button"
                        onClick={() => setSelectedEvent(event)}
                        className="flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-xs font-bold text-red-600 transition-colors hover:bg-red-50"
                    >
                        <Trash2 size={16} />
                        Excluir
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(selectedEvent)}
        title="Excluir evento?"
        description={`Você está prestes a excluir o evento "${selectedEvent?.title ?? ''}". Esta ação não poderá ser desfeita.`}
        confirmLabel="Excluir evento"
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onClose={() => setSelectedEvent(null)}
      />
    </div>
  );
}