import { useQuery, keepPreviousData } from '@tanstack/react-query';

import { getEvents, getEventById } from '@/services/event.service';

export function useEvents(filters = {}) {
  return useQuery({
    queryKey: ['events', filters],
    queryFn: () => getEvents(filters),
    placeholderData: keepPreviousData,
  });
}

export function useEvent(id) {
  return useQuery({
    queryKey: ['event', id],
    queryFn: () => getEventById(id),
    enabled: Boolean(id),
  });
}