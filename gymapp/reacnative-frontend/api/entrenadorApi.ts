import { apiClient, withAuth } from './client';
import type { EntrenadorResponse, UsuarioResponse } from '../types';

const BASE = '/api/entrenadores';

export async function getEntrenadorPerfil(
  id: string,
  token: string
): Promise<EntrenadorResponse> {
  const { data } = await apiClient.get<EntrenadorResponse>(`${BASE}/${id}`, withAuth(token));
  return data;
}

export async function getMisUsuarios(token: string): Promise<UsuarioResponse[]> {
  const { data } = await apiClient.get<UsuarioResponse[]>(`${BASE}/mis-usuarios`, withAuth(token));
  return data;
}
