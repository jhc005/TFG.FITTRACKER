import { apiClient, withAuth } from './client';
import type {
  EntrenadorResponse,
  EntrenadorDetalleResponse,
} from '../types';

const BASE = '/api/admin';

/** Devuelve todos los entrenadores (activos, pendientes y rechazados) */
export async function getAllEntrenadores(token: string): Promise<EntrenadorResponse[]> {
  const { data } = await apiClient.get<EntrenadorResponse[]>(
    `${BASE}/entrenadores`,
    withAuth(token)
  );
  return data;
}

/** Devuelve solo los entrenadores pendientes de validación */
export async function getEntrenadoresPendientes(
  token: string
): Promise<EntrenadorResponse[]> {
  const { data } = await apiClient.get<EntrenadorResponse[]>(
    `${BASE}/entrenadores/pendientes`,
    withAuth(token)
  );
  return data;
}

/** Devuelve el detalle completo de un entrenador con sus documentos */
export async function getEntrenadorDetalle(
  id: string,
  token: string
): Promise<EntrenadorDetalleResponse> {
  const { data } = await apiClient.get<EntrenadorDetalleResponse>(
    `${BASE}/entrenadores/${id}`,
    withAuth(token)
  );
  return data;
}

/** Aprueba la solicitud de un entrenador */
export async function aprobarEntrenador(
  id: string,
  token: string
): Promise<EntrenadorResponse> {
  const { data } = await apiClient.put<EntrenadorResponse>(
    `${BASE}/entrenadores/${id}/aprobar`,
    {},
    withAuth(token)
  );
  return data;
}

/** Rechaza la solicitud de un entrenador */
export async function rechazarEntrenador(
  id: string,
  token: string
): Promise<EntrenadorResponse> {
  const { data } = await apiClient.put<EntrenadorResponse>(
    `${BASE}/entrenadores/${id}/rechazar`,
    {},
    withAuth(token)
  );
  return data;
}

/** Deshabilita la cuenta de un entrenador ya activo */
export async function deshabilitarEntrenador(
  id: string,
  token: string
): Promise<void> {
  await apiClient.put(`${BASE}/entrenadores/${id}/deshabilitar`, {}, withAuth(token));
}

/** Vuelve a habilitar la cuenta de un entrenador */
export async function habilitarEntrenador(
  id: string,
  token: string
): Promise<void> {
  await apiClient.put(`${BASE}/entrenadores/${id}/habilitar`, {}, withAuth(token));
}
