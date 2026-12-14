import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';

import {
  getUsers,
  updateUserRole,
  getAllEvents,
} from '@/services/admin.service';

export function useAdminUsers() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['admin-users', user?.id],
    queryFn: getUsers,
    enabled: user?.role === 'ADMIN',
  });
}

export function useAdminEvents() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['admin-events', user?.id],
    queryFn: getAllEvents,
    enabled: user?.role === 'ADMIN',
  });
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUserRole,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['admin-users'],
      });
    },
  });
}