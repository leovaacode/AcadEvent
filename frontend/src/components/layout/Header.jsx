import { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';

const navigation = [
  { label: 'Início', href: '#' },
  { label: 'Eventos', href: '#eventos' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
        <a href="#" className="flex items-center gap-3">
          <img
            src="/branding/logo if salinas.png"
            alt="IFNMG Campus Salinas"
            className="h-14 w-14 object-contain"
          />

          <div>
            <span className="block font-heading text-2xl font-extrabold tracking-tight text-forest">
              AcadEvent
            </span>

            <span className="block text-xs text-muted">
              IFNMG · Campus Salinas
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {navigation.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-sm font-medium text-muted transition-colors hover:text-primary"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <button
            disabled
            title="Disponível na próxima etapa"
            className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest"
          >
            Entrar
            <ArrowUpRight size={16} />
          </button>
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-forest md:hidden"
          aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {menuOpen && (
        <nav className="space-y-2 border-t border-border bg-white p-5 md:hidden">
          {navigation.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="block rounded-lg px-4 py-3 text-sm font-medium text-foreground hover:bg-primary-soft"
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}