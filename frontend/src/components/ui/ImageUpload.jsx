import { useEffect, useState } from 'react';

import {
  UploadCloud,
  Image as ImageIcon,
  Trash2,
} from 'lucide-react';

import { eventImageSchema } from '@/lib/event.schemas';

export default function ImageUpload({
  currentImage,
  file,
  onFileChange,
  onRemove,
  disabled = false,
}) {
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const imageUrl = file ? preview : currentImage;

  function handleChange(event) {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    const result =
      eventImageSchema.safeParse(selectedFile);

    if (!result.success) {
      setError(result.error.issues[0].message);
      event.target.value = '';
      return;
    }

    const url = URL.createObjectURL(selectedFile);

    setPreview(url);
    setError('');

    onFileChange(selectedFile);

    event.target.value = '';
  }

  function handleRemove() {
    setPreview(null);
    setError('');

    onRemove();
  }

  return (
    <div>
      {imageUrl && (
        <div className="overflow-hidden rounded-2xl border border-border">
          <img
            src={imageUrl}
            alt="Pré-visualização da imagem do evento"
            className="h-64 w-full object-cover"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 bg-background p-4">
            <span className="flex items-center gap-2 text-xs font-medium text-muted">
              <ImageIcon size={17} />

              {file ? file.name : 'Imagem atual'}
            </span>

            <button
              type="button"
              disabled={disabled}
              onClick={handleRemove}
              className="flex items-center gap-2 text-xs font-bold text-red-600 hover:underline disabled:opacity-50"
            >
              <Trash2 size={16} />

              Remover imagem
            </button>
          </div>
        </div>
      )}

      <label
        className={`mt-4 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-background px-5 py-10 text-center transition-colors ${
          disabled
            ? 'opacity-50'
            : 'cursor-pointer hover:border-primary hover:bg-primary-soft'
        }`}
      >
        <UploadCloud
          size={42}
          strokeWidth={1.5}
          className="text-primary"
        />

        <span className="mt-4 text-sm font-bold text-primary">
          {imageUrl
            ? 'Selecionar outra imagem'
            : 'Clique para selecionar uma imagem'}
        </span>

        <span className="mt-2 text-xs text-muted">
          JPEG, PNG ou WebP · Até 3 MB
        </span>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleChange}
          disabled={disabled}
          className="sr-only"
        />
      </label>

      {error && (
        <p role="alert" className="mt-3 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}