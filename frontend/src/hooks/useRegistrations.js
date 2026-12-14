import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import {
  getMyRegistrations,
  registerForEvent,
  cancelRegistration,
} from '@/services/registration.service';

import { useAuth } from '@/hooks/useAuth';

export function useMyRegistrations() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['registrations', user?.id],
    queryFn: getMyRegistrations,
    enabled: Boolean(user?.id) && user.role === 'PARTICIPANT',
  });
}

export function useRegisterForEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: registerForEvent,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['registrations'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['events'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['event'],
        }),
      ]);
    },
  });
}

export function useCancelRegistration() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelRegistration,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['registrations'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['events'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['event'],
        }),
      ]);
    },
  });
}