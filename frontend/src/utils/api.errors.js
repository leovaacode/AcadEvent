export function getApiError(
  error,
  fallback = 'Não foi possível concluir a operação.',
) {
  if (!error.response) {
    return 'Não foi possível conectar ao servidor. Tente novamente.';
  }

  const message = error.response.data?.error;

  if (typeof message === 'string') {
    return message;
  }

  return fallback;
}