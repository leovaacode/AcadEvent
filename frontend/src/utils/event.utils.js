export function formatEventDate(date) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(date));
}

export function getEventStatus(event) {
  const now = new Date();
  const start = new Date(event.startDate);
  const end = new Date(event.endDate);

  if (now >= end) {
    return {
      label: 'Encerrado',
      color: 'bg-slate-100 text-slate-600',
    };
  }

  if (now >= start) {
    return {
      label: 'Em andamento',
      color: 'bg-blue-100 text-blue-700',
    };
  }

  if (event.availableSpots === 0) {
    return {
      label: 'Vagas esgotadas',
      color: 'bg-red-100 text-red-700',
    };
  }

  return {
    label: 'Inscrições abertas',
    color: 'bg-green-100 text-green-800',
  };
}

export function getOccupancyPercentage(event) {
  if (!event.capacity) return 0;

  const occupied = event.capacity - event.availableSpots;

  return Math.min(
    100,
    Math.max(0, Math.round((occupied / event.capacity) * 100)),
  );
}