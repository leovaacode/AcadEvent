import { ArrowLeft, GraduationCap, Sparkles } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-forest p-12 text-white lg:flex xl:p-16">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{
            backgroundImage: 'url(/images/hero-campus.avif)',
          }}
        />

        <div className="relative z-10 flex items-center gap-4">
          <GraduationCap size={38} />

          <div>
            <span className="font-heading text-3xl font-extrabold">
              AcadEvent
            </span>

            <p className="mt-1 text-xs text-green-100/70">
              IFNMG · Campus Salinas
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-xl">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-green-100">
            <Sparkles size={16} />
            SUA JORNADA ACADÊMICA
          </div>

          <h1 className="text-5xl leading-tight font-extrabold tracking-tight xl:text-6xl">
            Grandes experiências começam{' '}
            <span className="text-green-300">aqui.</span>
          </h1>

          <p className="mt-6 max-w-md text-lg leading-relaxed text-green-100/80">
            Participe de eventos, desenvolva novas habilidades e amplie
            suas oportunidades acadêmicas.
          </p>
        </div>

        <p className="relative z-10 text-xs text-green-100/60">
          Projeto acadêmico · Desenvolvimento Web II
        </p>
      </aside>

      <main className="flex flex-col px-6 py-8 sm:px-12 lg:px-16">
        <Link
          to="/"
          className="flex w-fit items-center gap-2 text-sm font-semibold text-primary hover:text-forest"
        >
          <ArrowLeft size={18} />
          Voltar ao início
        </Link>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <GraduationCap size={32} className="text-primary" />

            <span className="font-heading text-2xl font-extrabold text-forest">
              AcadEvent
            </span>
          </div>

          <Outlet />
        </div>
      </main>
    </div>
  );
}