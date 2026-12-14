import { useEffect, useRef } from 'react';

import {
  X,
  CalendarDays,
  MapPin,
  Clock3,
  Users,
  GraduationCap,
} from 'lucide-react';

import {
  formatEventDate,
  getEventStatus,
} from '@/utils/event.utils';

import EventRegistration from './EventRegistration';

export default function EventDetailsModal({ event, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (event && !dialog.open) {
      dialog.showModal();
    } else if (!event && dialog.open) {
      dialog.close();
    }
  }, [event]);

  return (
    <dialog
      ref={dialogRef}
      onCancel={onClose}
      aria-labelledby="event-dialog-title"
      className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-32px)] max-w-2xl overflow-y-auto rounded-3xl bg-white p-0 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      {event && (
        <>
          <div className="relative aspect-[16/7] overflow-hidden bg-forest">
            {event.imageUrl ? (
              <img
                src={event.imageUrl}
                alt={event.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <GraduationCap
                  size={76}
                  className="text-white/40"
                />
              </div>
            )}

            <button
              type="button"
              aria-label="Fechar detalhes"
              onClick={onClose}
              className="absolute top-4 right-4 rounded-full bg-white p-2.5 text-foreground shadow-lg"
            >
              <X size={21} />
            </button>
          </div>

          <div className="p-6 sm:p-8">
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-bold ${getEventStatus(event).color}`}
            >
              {getEventStatus(event).label}
            </span>

            <h2
              id="event-dialog-title"
              className="mt-4 text-3xl font-extrabold tracking-tight"
            >
              {event.title}
            </h2>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl bg-background p-4 text-sm">
                <CalendarDays
                  size={20}
                  className="shrink-0 text-primary"
                />

                <div>
                  <p className="text-xs text-muted">Período</p>
                  <p className="mt-1 font-semibold">
                    {formatEventDate(event.startDate)} até{' '}
                    {formatEventDate(event.endDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-background p-4 text-sm">
                <MapPin size={20} className="shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-muted">Local</p>
                  <p className="mt-1 font-semibold">{event.location}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-background p-4 text-sm">
                <Clock3 size={20} className="shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-muted">Carga horária</p>
                  <p className="mt-1 font-semibold">{event.workload} horas</p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-background p-4 text-sm">
                <Users size={20} className="shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-muted">Vagas disponíveis</p>
                  <p className="mt-1 font-semibold">
                    {event.availableSpots} de {event.capacity}
                  </p>
                </div>
              </div>
            </div>

            <h3 className="mt-8 text-lg font-bold">Sobre o evento</h3>

            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">
              {event.description}
            </p>

            <div className="mt-8">
              <EventRegistration
                key={event.id}
                event={event}
                onClose={onClose}
              />
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-5 w-full rounded-xl bg-primary px-5 py-3.5 text-sm font-bold text-white hover:bg-forest"
            >
              Voltar aos eventos
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}