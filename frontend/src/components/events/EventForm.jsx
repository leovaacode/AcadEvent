import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  FileText,
  MapPin,
  CalendarDays,
  Users,
  Clock3,
  Image as ImageIcon,
  LoaderCircle,
  Save,
} from 'lucide-react';

import { eventSchema } from '@/lib/event.schemas';

import {
  toDateTimeLocal,
  toISOString,
} from '@/utils/date.utils';

import FormField from '@/components/ui/FormField';
import ImageUpload from '@/components/ui/ImageUpload';

export default function EventForm({
  event,
  onSubmit,
  cancelTo = '/organizador/eventos',
}) {
  const [imageFile, setImageFile] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(eventSchema),

    defaultValues: {
      title: event?.title ?? '',
      description: event?.description ?? '',
      location: event?.location ?? '',
      startDate: toDateTimeLocal(event?.startDate),
      endDate: toDateTimeLocal(event?.endDate),
      capacity: event?.capacity ?? 100,
      workload: event?.workload ?? 8,
    },
  });

  async function submitForm(data) {
    await onSubmit({
      data: {
        ...data,
        startDate: toISOString(data.startDate),
        endDate: toISOString(data.endDate),
      },
      imageFile,
      removeImage,
    });
  }

  function handleFileChange(file) {
    setImageFile(file);
    setRemoveImage(false);
  }

  function handleRemoveImage() {
    if (imageFile) {
      setImageFile(null);
    } else {
      setRemoveImage(true);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(submitForm)}
      className="space-y-6"
      noValidate
    >
      <section className="space-y-6 rounded-2xl border border-border bg-white p-6 sm:p-8">
        <div className="flex items-center gap-3 border-b border-border pb-5">
          <FileText size={23} className="text-primary" />

          <h2 className="text-lg font-extrabold">
            Informações gerais
          </h2>
        </div>

        <FormField
          label="Título do evento"
          name="title"
          placeholder="Ex.: Semana Acadêmica de Computação"
          registration={register('title')}
          error={errors.title?.message}
        />

        <div>
          <label
            htmlFor="description"
            className="mb-2 block text-sm font-semibold"
          >
            Descrição do evento
          </label>

          <textarea
            id="description"
            rows={6}
            placeholder="Apresente os objetivos e atividades do evento..."
            aria-invalid={Boolean(errors.description)}
            className="w-full resize-y rounded-xl border border-border bg-background p-4 text-sm outline-none focus:border-primary"
            {...register('description')}
          />

          {errors.description && (
            <p className="mt-2 text-xs text-red-600">
              {errors.description.message}
            </p>
          )}
        </div>

        <FormField
          label="Local do evento"
          name="location"
          icon={MapPin}
          placeholder="Ex.: Auditório — Campus Salinas"
          registration={register('location')}
          error={errors.location?.message}
        />
      </section>

      <section className="rounded-2xl border border-border bg-white p-6 sm:p-8">
        <div className="flex items-center gap-3 border-b border-border pb-5">
          <CalendarDays
            size={23}
            className="text-primary"
          />

          <h2 className="text-lg font-extrabold">
            Programação e capacidade
          </h2>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <FormField
            label="Data e hora de início"
            name="startDate"
            type="datetime-local"
            registration={register('startDate')}
            error={errors.startDate?.message}
          />

          <FormField
            label="Data e hora de encerramento"
            name="endDate"
            type="datetime-local"
            registration={register('endDate')}
            error={errors.endDate?.message}
          />

          <FormField
            label="Quantidade de vagas"
            name="capacity"
            type="number"
            icon={Users}
            registration={register('capacity', {
              valueAsNumber: true,
            })}
            error={errors.capacity?.message}
          />

          <FormField
            label="Carga horária (horas)"
            name="workload"
            type="number"
            icon={Clock3}
            registration={register('workload', {
              valueAsNumber: true,
            })}
            error={errors.workload?.message}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-white p-6 sm:p-8">
        <div className="flex items-center gap-3 border-b border-border pb-5">
          <ImageIcon size={23} className="text-primary" />

          <h2 className="text-lg font-extrabold">
            Imagem de divulgação
          </h2>
        </div>

        <p className="mt-5 text-sm text-muted">
          Adicione uma imagem representativa para destacar
          seu evento no catálogo público.
        </p>

        <ImageUpload
          currentImage={
            removeImage ? null : event?.imageUrl
          }
          file={imageFile}
          onFileChange={handleFileChange}
          onRemove={handleRemoveImage}
          disabled={isSubmitting}
        />
      </section>

      <div className="flex flex-wrap justify-end gap-3">
        {!isSubmitting && (
          <Link
            to={cancelTo}
            className="rounded-xl border border-border bg-white px-6 py-3.5 text-sm font-semibold hover:bg-primary-soft"
          >
            Cancelar
          </Link>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center justify-center gap-3 rounded-xl bg-primary px-6 py-3.5 text-sm font-bold text-white hover:bg-forest disabled:opacity-60"
        >
          {isSubmitting ? (
            <LoaderCircle
              size={19}
              className="animate-spin"
            />
          ) : (
            <Save size={19} />
          )}

          {isSubmitting
            ? 'Salvando evento...'
            : event
              ? 'Salvar alterações'
              : 'Publicar evento'}
        </button>
      </div>
    </form>
  );
}