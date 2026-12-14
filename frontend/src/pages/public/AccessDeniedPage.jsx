import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function AccessDeniedPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
      <div className="rounded-2xl bg-red-50 p-6 text-red-600">
        <ShieldAlert size={48} />
      </div>

      <span className="mt-6 text-sm font-bold text-red-600">
        ERRO 403
      </span>

      <h1 className="mt-3 text-4xl font-extrabold text-forest">
        Acesso negado
      </h1>

      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
        Seu perfil não possui permissão para acessar esta página.
      </p>

      <Link
        to="/"
        className="mt-8 flex items-center gap-2 rounded-xl bg-primary px-6 py-4 text-sm font-bold text-white"
      >
        <ArrowLeft size={18} />
        Voltar ao início
      </Link>
    </main>
  );
}