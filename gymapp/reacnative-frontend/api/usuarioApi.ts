import { apiClient, withAuth } from './client';
import type {
  UsuarioResponse,
  UsuarioEntrenadorResponse,
  MiDietaResponse,
  RecetaResponse,
  RutinaResponse,
  EjercicioResponse,
  RutinaEjercicioResponse,
  RegistroEntrenamientoResponse,
  ActividadDiariaResponse,
} from '../types';

export type Sexo = 'masculino' | 'femenino' | 'otro';
export type ActividadDiaria = 'sedentario' | 'ligero' | 'moderado' | 'activo' | 'muy_activo';
export type Objetivo = 'volumen' | 'definicion';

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

// ── Perfil propio ─────────────────────────────────────────────────────────────

export async function getMiPerfil(userId: string, token: string): Promise<UsuarioResponse> {
  const { data } = await apiClient.get<UsuarioResponse>(`/api/usuarios/${userId}`, withAuth(token));
  return data;
}

// ── Vinculación con entrenador ────────────────────────────────────────────────

export async function getMiEntrenador(token: string): Promise<UsuarioEntrenadorResponse | null> {
  try {
    const { data } = await apiClient.get<UsuarioEntrenadorResponse>(
      '/api/vinculacion/mi-entrenador',
      withAuth(token)
    );
    return data;
  } catch (e: any) {
    if (e?.response?.status === 404) return null;
    throw e;
  }
}

// ── Dieta propia ──────────────────────────────────────────────────────────────

export async function getMiDieta(userId: string, token: string): Promise<MiDietaResponse[]> {
  const { data } = await apiClient.get<MiDietaResponse[]>(
    `/api/mi-dieta/usuario/${userId}`,
    withAuth(token)
  );
  return data;
}

// ── Contenido del entrenador (solo lectura para usuario vinculado) ─────────────

export async function getRecetasEntrenador(entrenadorId: string, token: string): Promise<RecetaResponse[]> {
  const { data } = await apiClient.get<RecetaResponse[]>(
    `/api/recetas/entrenador/${entrenadorId}`,
    withAuth(token)
  );
  return data;
}

export async function getRutinasEntrenador(entrenadorId: string, token: string): Promise<RutinaResponse[]> {
  const { data } = await apiClient.get<RutinaResponse[]>(
    `/api/rutinas/entrenador/${entrenadorId}`,
    withAuth(token)
  );
  return data;
}

export async function getEjerciciosEntrenador(entrenadorId: string, token: string): Promise<EjercicioResponse[]> {
  const { data } = await apiClient.get<EjercicioResponse[]>(
    `/api/ejercicios/entrenador/${entrenadorId}`,
    withAuth(token)
  );
  return data;
}

export async function getEjerciciosDeRutinaUsuario(
  rutinaId: number,
  token: string
): Promise<RutinaEjercicioResponse[]> {
  const { data } = await apiClient.get<RutinaEjercicioResponse[]>(
    `/api/rutina-ejercicios/rutina/${rutinaId}`,
    withAuth(token)
  );
  return data;
}

// ── Registros de entrenamiento ────────────────────────────────────────────────

export async function getMisRegistros(userId: string, token: string): Promise<RegistroEntrenamientoResponse[]> {
  const { data } = await apiClient.get<RegistroEntrenamientoResponse[]>(
    `/api/registros/usuario/${userId}`,
    withAuth(token)
  );
  return data;
}

export interface RegistroPayload {
  usuarioId: string;
  ejercicioId: number;
  pesoLevantado: number;
  repeticiones: number;
}

export async function crearRegistro(
  payload: RegistroPayload,
  token: string
): Promise<RegistroEntrenamientoResponse> {
  const { data } = await apiClient.post<RegistroEntrenamientoResponse>(
    '/api/registros',
    payload,
    withAuth(token)
  );
  return data;
}

export async function eliminarRegistro(id: number, token: string): Promise<void> {
  await apiClient.delete(`/api/registros/${id}`, withAuth(token));
}

// ── Actividad diaria ──────────────────────────────────────────────────────────

export async function getMiActividadDiaria(userId: string, token: string): Promise<ActividadDiariaResponse[]> {
  const { data } = await apiClient.get<ActividadDiariaResponse[]>(
    `/api/actividad-diaria/usuario/${userId}`,
    withAuth(token)
  );
  return data;
}

export interface ActividadDiariaPayload {
  usuarioId: string;
  pasos?: number;
  kmRecorridos?: number;
  caloriasGastadas?: number;
}

export async function crearActividadDiaria(
  payload: ActividadDiariaPayload,
  token: string
): Promise<ActividadDiariaResponse> {
  const { data } = await apiClient.post<ActividadDiariaResponse>(
    '/api/actividad-diaria',
    payload,
    withAuth(token)
  );
  return data;
}

export async function actualizarActividadDiaria(
  id: number,
  payload: ActividadDiariaPayload,
  token: string
): Promise<ActividadDiariaResponse> {
  const { data } = await apiClient.put<ActividadDiariaResponse>(
    `/api/actividad-diaria/${id}`,
    payload,
    withAuth(token)
  );
  return data;
}

// ── Actualización de perfil de usuario ────────────────────────────────────────

export interface UsuarioUpdatePayload {
  nombre: string;
  fotoUrl?: string | null;
  peso?: number;
  altura?: number;
  edad?: number;
  sexo?: Sexo;
  actividadDiaria?: ActividadDiaria;
  objetivo?: Objetivo;
}

export async function actualizarUsuario(
  id: string,
  payload: UsuarioUpdatePayload,
  token: string
): Promise<UsuarioResponse> {
  const { data } = await apiClient.put<UsuarioResponse>(
    `/api/usuarios/${id}`,
    { id, ...payload },
    withAuth(token)
  );
  return data;
}
