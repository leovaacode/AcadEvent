import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  MapPin,
  Users,
  GraduationCap,
} from 'lucide-react';

import {
  formatEventDate,
  getEventStatus,
  getOccupancyPercentage,
} from '@/utils/event.utils';

export default function EventCard({ event, onSelect }) {
  const status = getEventStatus(event);
  const occupancy = getOccupancyPercentage(event);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-video overflow-hidden bg-primary-soft">
        {event.imageUrl ? (
          <img
            src={event.imageUrl}
            alt={event.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-forest to-primary">
            <GraduationCap
              size={64}
              strokeWidth={1.2}
              className="text-white/40"
            />
          </div>
        )}

        <span
          className={`absolute top-4 left-4 rounded-full px-3 py-1.5 text-xs font-bold shadow-sm ${status.color}`}
        >
          {status.label}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <span className="text-[11px] font-bold tracking-widest text-primary uppercase">
          Evento acadêmico
        </span>

        <h3 className="mt-2 line-clamp-2 min-h-14 text-xl font-extrabold leading-tight text-foreground">
          {event.title}
        </h3>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">
          {event.description}
        </p>

        <div className="mt-5 space-y-3 text-sm text-muted">
          <div className="flex items-center gap-3">
            <CalendarDays size={17} className="shrink-0 text-primary" />
            {formatEventDate(event.startDate)}
          </div>

          <div className="flex items-center gap-3">
            <MapPin size={17} className="shrink-0 text-primary" />
            <span className="truncate">{event.location}</span>
          </div>

          <div className="flex items-center gap-3">
            <Clock3 size={17} className="shrink-0 text-primary" />
            {event.workload} horas de carga horária
          </div>
        </div>

        <div className="mt-auto pt-6">
          <div className="border-t border-border pt-5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-2 text-muted">
                <Users size={16} />
                Vagas disponíveis
              </span>

              <span className="font-bold text-primary">
                {event.availableSpots} de {event.capacity}
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Ocupação das vagas"
              aria-valuenow={occupancy}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-3 h-1.5 overflow-hidden rounded-full bg-primary-soft"
            >
              <div
                className="h-full rounded-full bg-primary-light transition-all"
                style={{ width: `${occupancy}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelect(event)}
            className="mt-5 flex w-full items-center justify-between rounded-xl border border-border px-4 py-3 text-sm font-bold text-primary transition-colors hover:border-primary hover:bg-primary hover:text-white"
          >
            Ver detalhes
            <ArrowUpRight size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}