import { apiClient, withAuth } from './client';
import type { UsuarioResponse } from '../types';

export type Sexo = 'MASCULINO' | 'FEMENINO';
export type ActividadDiaria = 'SEDENTARIA' | 'LIGERA' | 'MODERADA' | 'INTENSA' | 'MUY_INTENSA';
export type Objetivo = 'PERDER_PESO' | 'MANTENER' | 'GANAR_MUSCULO';

export interface UsuarioRegisterRequest {
  id: string;
  nombre: string;
  fotoUrl?: string;
  peso: number;
  altura: number;
  edad: number;
  sexo: Sexo;
  actividadDiaria: ActividadDiaria;
  objetivo: Objetivo;
  caloriasObjetivo?: number;
}

export async function registrarUsuario(
  token: string,
  payload: UsuarioRegisterRequest
): Promise<UsuarioResponse> {
  const { data } = await apiClient.post<UsuarioResponse>('/api/usuarios', payload, withAuth(token));
  return data;
}
