import api from './api';

export async function getMyCertificates() {
  const response = await api.get('/certificates/me');

  return response.data;
}

export async function validateCertificate(code) {
  const response = await api.get(
    `/certificates/validate/${encodeURIComponent(code)}`,
  );

  return response.data;
}