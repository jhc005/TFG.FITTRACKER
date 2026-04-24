import { apiClient, withAuth } from './client';

export async function vincularConEntrenador(
  token: string,
  codigoAcceso: string
): Promise<void> {
  await apiClient.post('/api/vinculacion/vincularse', { codigoAcceso }, withAuth(token));
}
