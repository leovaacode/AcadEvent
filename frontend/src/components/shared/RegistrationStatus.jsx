import { CheckCircle, XCircle } from 'lucide-react';

export default function RegistrationStatus({ status }) {
  const confirmed = status === 'CONFIRMED';

  const Icon = confirmed ? CheckCircle : XCircle;

  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
        confirmed
          ? 'bg-green-100 text-green-800'
          : 'bg-red-100 text-red-700'
      }`}
    >
      <Icon size={14} />

      {confirmed ? 'Confirmada' : 'Cancelada'}
    </span>
  );
}