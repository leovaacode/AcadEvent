import { useState } from 'react';

import {
  CalendarDays,
  AlertCircle,
  RefreshCw,
  LoaderCircle,
} from 'lucide-react';

import { useEvents } from '@/hooks/useEvents';

import EventFilters from './EventFilters';
import EventCard from './EventCard';
import EventCardSkeleton from './EventCardSkeleton';
import EventDetailsModal from './EventDetailsModal';

import Pagination from '@/components/shared/Pagination';

export default function EventCatalog() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const {
    data,
    isPending,
    isError,
    isFetching,
    isPlaceholderData,
    refetch,
  } = useEvents({
    page,
    limit: 12,
    search,
    status,
  });

  const events = data?.data ?? [];
  const pagination = data?.pagination;

  function handleSearch(value) {
    setSearch(value);
    setPage(1);
  }

  function handleStatusChange(value) {
    setStatus(value);
    setPage(1);
  }

  function handlePageChange(value) {
    setPage(value);

    document.getElementById('eventos')?.scrollIntoView({
      behavior: 'smooth',
    });
  }

  return (
    <section id="eventos" className="scroll-mt-28 py-14">
      <EventFilters
        status={status}
        onSearch={handleSearch}
        onStatusChange={handleStatusChange}
      />

      <div className="mt-12 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold tracking-widest text-primary uppercase">
            Agenda acadêmica
          </span>

          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Explore os eventos
          </h2>

          <p className="mt-3 text-sm text-muted sm:text-base">
            Novas oportunidades para sua formação.
          </p>
        </div>

        {!isPending && !isError && (
          <span className="flex items-center gap-2 text-sm text-muted">
            {isFetching && (
              <LoaderCircle size={16} className="animate-spin" />
            )}

            {pagination?.total ?? 0}{' '}
            {pagination?.total === 1
              ? 'evento encontrado'
              : 'eventos encontrados'}
          </span>
        )}
      </div>

      {isPending ? (
        <div
          role="status"
          aria-label="Carregando eventos"
          className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 6 }, (_, index) => (
            <EventCardSkeleton key={index} />
          ))}
        </div>
      ) : isError ? (
        <div className="mt-8 flex flex-col items-center rounded-2xl border border-red-100 bg-white px-6 py-16 text-center">
          <div className="rounded-2xl bg-red-50 p-4 text-red-600">
            <AlertCircle size={32} />
          </div>

          <h3 className="mt-5 text-lg font-bold">
            Não foi possível carregar os eventos
          </h3>

          <p className="mt-2 max-w-sm text-sm text-muted">
            Verifique sua conexão e tente novamente.
          </p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-6 flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white"
          >
            <RefreshCw size={17} />
            Tentar novamente
          </button>
        </div>
      ) : events.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
          <div className="rounded-2xl bg-primary-soft p-4 text-primary">
            <CalendarDays size={36} />
          </div>

          <h3 className="mt-5 text-xl font-extrabold">
            Nenhum evento encontrado
          </h3>

          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            {search || status
              ? 'Não encontramos eventos com os filtros selecionados. Tente outra pesquisa.'
              : 'Ainda não há eventos cadastrados. Em breve, novas oportunidades acadêmicas estarão disponíveis.'}
          </p>
        </div>
      ) : (
        <>
          <div
            aria-busy={isFetching}
            className={`mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${
              isPlaceholderData ? 'opacity-60' : ''
            }`}
          >
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onSelect={setSelectedEvent}
              />
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={pagination?.totalPages ?? 0}
            onPageChange={handlePageChange}
            disabled={isPlaceholderData}
          />
        </>
      )}

      <EventDetailsModal
        event={
          selectedEvent
            ? events.find(
                (event) => event.id === selectedEvent.id,
              ) ?? selectedEvent
            : null
        }
        onClose={() => setSelectedEvent(null)}
      />
    </section>
  );
}