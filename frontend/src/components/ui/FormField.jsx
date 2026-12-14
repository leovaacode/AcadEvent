import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function FormField({
  label,
  name,
  type = 'text',
  placeholder,
  icon: Icon,
  registration,
  error,
  autoComplete,
}) {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';

  const inputType =
    isPassword && showPassword ? 'text' : type;

  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-foreground"
      >
        {label}
      </label>

      <div
        className={`flex items-center gap-3 rounded-xl border bg-background px-4 transition-colors focus-within:border-primary ${
          error ? 'border-red-500' : 'border-border'
        }`}
      >
        {Icon && (
          <Icon size={19} className="shrink-0 text-muted" />
        )}

        <input
          id={name}
          type={inputType}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          className="min-w-0 flex-1 bg-transparent py-4 text-sm outline-none placeholder:text-muted/70 focus-visible:outline-none"
          {...registration}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={
              showPassword ? 'Ocultar senha' : 'Mostrar senha'
            }
            className="text-muted hover:text-primary"
          >
            {showPassword ? (
              <EyeOff size={19} />
            ) : (
              <Eye size={19} />
            )}
          </button>
        )}
      </div>

      {error && (
        <p
          id={`${name}-error`}
          className="mt-2 text-xs font-medium text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}