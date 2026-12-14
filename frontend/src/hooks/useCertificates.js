import { useQuery } from '@tanstack/react-query';

import {
  getMyCertificates,
  validateCertificate,
} from '@/services/certificate.service';

import { useAuth } from '@/hooks/useAuth';

export function useMyCertificates() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['certificates', user?.id],
    queryFn: getMyCertificates,
    enabled: Boolean(user?.id),
  });
}

export function useCertificateValidation(code) {
  return useQuery({
    queryKey: ['certificate-validation', code],
    queryFn: () => validateCertificate(code),
    enabled: Boolean(code),
    retry: false,
  });
}