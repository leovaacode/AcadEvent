import { GraduationCap, Code2 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 bg-forest text-white">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <GraduationCap size={32} />

              <span className="font-heading text-2xl font-extrabold">
                AcadEvent
              </span>
            </div>

            <p className="mt-4 max-w-xs text-sm leading-relaxed text-green-100/70">
              Conectando pessoas, conhecimento e oportunidades acadêmicas.
            </p>
          </div>

          <div>
            <h3 className="mb-4 font-semibold">Navegação</h3>

            <div className="flex flex-col gap-3 text-sm text-green-100/70">
              <a href="#" className="hover:text-white">Início</a>
              <a href="#eventos" className="hover:text-white">Eventos</a>
            </div>
          </div>

          <div>
            <h3 className="mb-4 font-semibold">Instituição</h3>

            <p className="text-sm leading-relaxed text-green-100/70">
              Instituto Federal do Norte de Minas Gerais
              <br />
              Campus Salinas
            </p>

            <a
              href="https://github.com/leovaacode/AcadEvent"
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-sm text-green-100/70 hover:text-white"
            >
              <Code2 size={18} />
              Repositório do projeto
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-green-100/60 sm:flex-row">
          <span>
            © {new Date().getFullYear()} AcadEvent.
          </span>

          <span>
            Projeto acadêmico de Desenvolvimento Web II · Sistema não oficial.
          </span>
        </div>
      </div>
    </footer>
  );
}