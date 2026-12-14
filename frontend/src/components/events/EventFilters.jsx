import { useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';

const filters = [
  { label: 'Todos os eventos', value: '' },
  { label: 'Próximos', value: 'upcoming' },
  { label: 'Em andamento', value: 'ongoing' },
  { label: 'Encerrados', value: 'finished' },
];

export default function EventFilters({
  status = '',
  onSearch,
  onStatusChange,
}) {
  const [search, setSearch] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    onSearch(search.trim());
  }

  return (
    <div className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <div className="flex flex-1 items-center gap-3 rounded-xl border border-border bg-background px-4 transition-colors focus-within:border-primary">
          <Search size={21} className="shrink-0 text-primary" />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Pesquise pelo nome do evento..."
            aria-label="Pesquisar eventos"
            className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-muted"
          />
        </div>

        <button
          type="submit"
          className="rounded-xl bg-primary px-8 py-4 text-sm font-semibold text-white transition-colors hover:bg-forest"
        >
          Buscar eventos
        </button>
      </form>

      <div className="my-5 border-t border-border" />

      <div className="flex flex-wrap items-center gap-2">
        <SlidersHorizontal
          size={18}
          className="mr-2 text-muted"
        />

        {filters.map((filter) => {
          const selected = status === filter.value;

          return (
            <button
              key={filter.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onStatusChange(filter.value)}
              className={`rounded-full border px-4 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                selected
                  ? 'border-primary bg-primary text-white'
                  : 'border-border bg-white text-muted hover:border-primary hover:text-primary'
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}