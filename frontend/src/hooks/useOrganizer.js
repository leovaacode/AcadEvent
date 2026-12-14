import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';

import {
  getOrganizerEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  uploadEventImage,
  removeEventImage,
  getEventParticipants,
  updateAttendance,
  issueCertificate,
} from '@/services/organizer.service';

export function useOrganizerEvents() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['organizer-events', user?.id],
    queryFn: () => getOrganizerEvents(user.id),
    enabled:
      Boolean(user?.id) &&
      user.role === 'ORGANIZER',
  });
}

function useEventMutation(mutationFn) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['organizer-events'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['admin-events'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['events'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['event'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['event-participants'],
        }),
      ]);
    },
  });
}

export function useCreateEvent() {
  return useEventMutation(createEvent);
}

export function useUpdateEvent() {
  return useEventMutation(updateEvent);
}

export function useDeleteEvent() {
  return useEventMutation(deleteEvent);
}

export function useUploadEventImage() {
  return useEventMutation(uploadEventImage);
}

export function useRemoveEventImage() {
  return useEventMutation(removeEventImage);
}

export function useEventParticipants(eventId) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['event-participants', user?.id, eventId],
    queryFn: () => getEventParticipants(eventId),
    enabled:
      Boolean(user?.id && eventId) &&
      ['ORGANIZER', 'ADMIN'].includes(user.role),
  });
}

function useParticipantMutation(mutationFn) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['event-participants'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['registrations'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['certificates'],
        }),
      ]);
    },
  });
}

export function useUpdateAttendance() {
  return useParticipantMutation(updateAttendance);
}

export function useIssueCertificate() {
  return useParticipantMutation(issueCertificate);
}