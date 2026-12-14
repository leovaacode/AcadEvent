import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

import { useAuth } from '@/hooks/useAuth';

import {
  useCreateEvent,
  useUploadEventImage,
} from '@/hooks/useOrganizer';

import { getApiError } from '@/utils/api.errors';

import EventForm from '@/components/events/EventForm';

export default function CreateEventPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const createMutation = useCreateEvent();
  const uploadMutation = useUploadEventImage();

  const backTo =
    user.role === 'ADMIN'
      ? '/admin/eventos'
      : '/organizador/eventos';

  async function handleSubmit({ data, imageFile }) {
    let createdEvent;

    try {
      createdEvent = await createMutation.mutateAsync(data);
    } catch (error) {
      toast.error(
        getApiError(error, 'Não foi possível criar o evento.'),
      );

      return;
    }

    const eventId =
      createdEvent.id ?? createdEvent.data?.id;

    if (imageFile) {
      try {
        if (!eventId) {
          throw new Error('Identificador do evento indisponível.');
        }

        await uploadMutation.mutateAsync({
          eventId,
          file: imageFile,
        });
      } catch {
        toast.warning(
          'Evento criado, mas não foi possível enviar a imagem. Você poderá adicioná-la pela edição.',
        );

        navigate(backTo, { replace: true });

        return;
      }
    }

    toast.success('Evento publicado com sucesso!');

    navigate(backTo, { replace: true });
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
          Criar novo evento
        </h1>

        <p className="mt-3 text-sm text-muted">
          Preencha as informações para divulgar sua
          atividade acadêmica.
        </p>
      </div>

      <EventForm
        onSubmit={handleSubmit}
        cancelTo={backTo}
      />
    </div>
  );
}