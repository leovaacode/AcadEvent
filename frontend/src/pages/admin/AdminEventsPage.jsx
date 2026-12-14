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
  UserRound,
} from 'lucide-react';

import { useAdminEvents } from '@/hooks/useAdmin';
import { useDeleteEvent } from '@/hooks/useOrganizer';

import {
  formatEventDate,
  getOccupancyPercentage,
} from '@/utils/event.utils';

import { getApiError } from '@/utils/api.errors';

import ConfirmDialog from '@/components/ui/ConfirmDialog';

export default function AdminEventsPage() {
  const [search, setSearch] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [organizerFilter, setOrganizerFilter] = useState('ALL');

  const { data, isPending, isError, refetch } =
    useAdminEvents();

  const deleteMutation = useDeleteEvent();

  const events = data ?? [];

  const organizers = Array.from(
    new Map(
      events
        .filter((event) => event.organizer)
        .map((event) => [
          event.organizer.id,
          event.organizer,
        ]),
    ).values(),
  );

  const searchTerm = search.trim().toLowerCase();

  const filtered = events.filter((event) => {
    const matchesSearch =
      event.title.toLowerCase().includes(searchTerm) ||
      event.location.toLowerCase().includes(searchTerm) ||
      (event.organizer?.name ?? '')
        .toLowerCase()
        .includes(searchTerm);

    const matchesOrganizer =
      organizerFilter === 'ALL' ||
      event.organizerId === organizerFilter ||
      event.organizer?.id === organizerFilter;

    return matchesSearch && matchesOrganizer;
  });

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
            Administração
          </span>

          <h1 className="mt-2 text-3xl font-extrabold text-forest">
            Gerenciar eventos
          </h1>

          <p className="mt-3 text-sm text-muted">
            Consulte e administre todos os eventos da plataforma.
          </p>
        </div>

        <Link
          to="/admin/eventos/novo"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-bold text-white hover:bg-forest"
        >
          <Plus size={20} />
          Criar evento
        </Link>
      </div>

      <section className="grid gap-4 rounded-2xl border border-border bg-white p-4 md:grid-cols-2">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-background px-4">
          <Search size={20} className="text-muted" />

          <input
            type="search"
            aria-label="Pesquisar eventos"
            placeholder="Pesquisar evento, local ou organizador..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full bg-transparent py-3.5 text-sm outline-none"
          />
        </div>

        <select
          aria-label="Filtrar por organizador"
          value={organizerFilter}
          onChange={(event) =>
            setOrganizerFilter(event.target.value)
          }
          className="rounded-xl border border-border bg-background px-4 py-3.5 text-sm"
        >
          <option value="ALL">
            Todos os organizadores
          </option>

          {organizers.map((organizer) => (
            <option
              key={organizer.id}
              value={organizer.id}
            >
              {organizer.name}
            </option>
          ))}
        </select>
      </section>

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
            Não foi possível carregar os eventos.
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
            Nenhum evento corresponde aos filtros selecionados.
          </p>
        </div>
      ) : (
        <section className="space-y-5">
          <p className="text-sm text-muted">
            {filtered.length} de {events.length} eventos
          </p>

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

                    <div className="flex items-center gap-3 rounded-xl bg-primary-soft p-3">
                      <div className="rounded-lg bg-white p-2 text-primary">
                        <UserRound size={19} />
                      </div>

                      <div>
                        <p className="text-[10px] font-semibold text-muted uppercase">
                          Responsável pelo evento
                        </p>

                        <p className="mt-1 text-xs font-bold text-forest">
                          {event.organizer?.name ??
                            'Organizador não identificado'}
                        </p>
                      </div>
                    </div>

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

                        {event.confirmedRegistrations ??
                          event.capacity - event.availableSpots}

                        {' de '}
                        {event.capacity} vagas preenchidas
                      </p>
                    </div>

                    <div>
                      <div className="mb-2 flex justify-between text-xs text-muted">
                        <span>Ocupação</span>
                        <span>{Math.round(occupancy)}%</span>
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
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${occupancy}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 border-t border-border pt-5">
                      <Link
                        to={`/admin/eventos/${event.id}/participantes`}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-xs font-bold text-white hover:bg-forest"
                      >
                        <Users size={17} />
                        Gerenciar participantes
                      </Link>

                      <Link
                        to={`/admin/eventos/${event.id}/editar`}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-xs font-bold text-primary hover:bg-primary-soft"
                      >
                        <Pencil size={16} />
                        Editar
                      </Link>

                      <button
                        type="button"
                        onClick={() => setSelectedEvent(event)}
                        className="flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-xs font-bold text-red-600 hover:bg-red-50"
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
        </section>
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