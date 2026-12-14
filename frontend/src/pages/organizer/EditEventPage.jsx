import {
  Link,
  useParams,
  useNavigate,
} from 'react-router-dom';

import {
  ArrowLeft,
  LoaderCircle,
  ShieldAlert,
} from 'lucide-react';

import { toast } from 'sonner';

import { useAuth } from '@/hooks/useAuth';
import { useEvent } from '@/hooks/useEvents';

import {
  useUpdateEvent,
  useUploadEventImage,
  useRemoveEventImage,
} from '@/hooks/useOrganizer';

import { getApiError } from '@/utils/api.errors';

import EventForm from '@/components/events/EventForm';

export default function EditEventPage() {
  const { eventId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const eventQuery = useEvent(eventId);

  const updateMutation = useUpdateEvent();
  const uploadMutation = useUploadEventImage();
  const removeMutation = useRemoveEventImage();

  const event =
    eventQuery.data?.data ?? eventQuery.data;

  const backTo =
    user.role === 'ADMIN'
      ? '/admin/eventos'
      : '/organizador/eventos';

  async function handleSubmit({
    data,
    imageFile,
    removeImage,
  }) {
    try {
      await updateMutation.mutateAsync({
        eventId,
        data,
      });
    } catch (error) {
      toast.error(
        getApiError(error, 'Não foi possível atualizar o evento.'),
      );

      return;
    }

    try {
      if (imageFile) {
        await uploadMutation.mutateAsync({
          eventId,
          file: imageFile,
        });
      } else if (removeImage && event.imageUrl) {
        await removeMutation.mutateAsync(eventId);
      }
    } catch {
      toast.warning(
        'As informações foram salvas, mas a alteração da imagem não foi concluída.',
      );

      navigate(backTo, { replace: true });

      return;
    }

    toast.success('Evento atualizado com sucesso!');

    navigate(backTo, { replace: true });
  }

  if (eventQuery.isPending) {
    return (
      <div role="status" className="flex justify-center py-20">
        <LoaderCircle
          size={32}
          className="animate-spin text-primary"
        />
      </div>
    );
  }

  if (eventQuery.isError || !event) {
    return (
      <div className="rounded-2xl bg-red-50 p-6 text-red-700">
        Não foi possível carregar o evento.

        <Link
          to={backTo}
          className="ml-3 font-bold underline"
        >
          Voltar
        </Link>
      </div>
    );
  }

  const ownsEvent =
    event.organizerId === user.id ||
    event.organizer?.id === user.id;

  if (!ownsEvent && user.role !== 'ADMIN') {
    return (
      <div className="rounded-2xl bg-red-50 p-8 text-red-700">
        <ShieldAlert size={32} />

        <h1 className="mt-4 text-xl font-bold">
          Acesso negado
        </h1>

        <p className="mt-3 text-sm">
          Você não possui permissão para editar este evento.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <Link
        to={backTo}
        className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
      >
        <ArrowLeft size={18} />
        Voltar aos eventos
      </Link>

      <div>
        <h1 className="text-3xl font-extrabold text-forest">
          Editar evento
        </h1>

        <p className="mt-3 text-sm text-muted">
          Atualize as informações de {event.title}.
        </p>
      </div>

      <EventForm
        key={event.id}
        event={event}
        onSubmit={handleSubmit}
        cancelTo={backTo}
      />
    </div>
  );
}