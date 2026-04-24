import { apiClient, withAuth } from './client';
import type {
  MiDietaResponse,
  RecetaResponse,
  RutinaResponse,
  EjercicioResponse,
  RutinaEjercicioResponse,
  RegistroEntrenamientoResponse,
  DiaSemana,
  TipoReceta,
  ObjetivoReceta,
} from '../types';

// ── Dieta ────────────────────────────────────────────────────────────────────

export async function getDietaUsuario(
  usuarioId: string,
  token: string
): Promise<MiDietaResponse[]> {
  const { data } = await apiClient.get<MiDietaResponse[]>(
    `/api/mi-dieta/usuario/${usuarioId}`,
    withAuth(token)
  );
  return data;
}

export async function asignarReceta(
  usuarioId: string,
  recetaId: number,
  diaSemana: DiaSemana,
  token: string
): Promise<MiDietaResponse> {
  const { data } = await apiClient.post<MiDietaResponse>(
    '/api/mi-dieta',
    { usuarioId, recetaId, diaSemana },
    withAuth(token)
  );
  return data;
}

export async function eliminarDietaEntrada(id: number, token: string): Promise<void> {
  await apiClient.delete(`/api/mi-dieta/${id}`, withAuth(token));
}

// ── Recetas del entrenador (para picker) ─────────────────────────────────────

export async function getMisRecetas(token: string): Promise<RecetaResponse[]> {
  const { data } = await apiClient.get<RecetaResponse[]>('/api/recetas/mis-recetas', withAuth(token));
  return data;
}

// ── Rutinas ──────────────────────────────────────────────────────────────────

export async function getMisRutinas(token: string): Promise<RutinaResponse[]> {
  const { data } = await apiClient.get<RutinaResponse[]>('/api/rutinas/mis-rutinas', withAuth(token));
  return data;
}

export async function crearRutina(
  nombre: string,
  nivel: number,
  token: string
): Promise<RutinaResponse> {
  const { data } = await apiClient.post<RutinaResponse>(
    '/api/rutinas',
    { nombre, nivel, esPersonalizada: true },
    withAuth(token)
  );
  return data;
}

export async function actualizarRutina(
  id: number,
  nombre: string,
  nivel: number,
  token: string
): Promise<RutinaResponse> {
  const { data } = await apiClient.put<RutinaResponse>(
    `/api/rutinas/${id}`,
    { nombre, nivel, esPersonalizada: true },
    withAuth(token)
  );
  return data;
}

export async function eliminarRutina(id: number, token: string): Promise<void> {
  await apiClient.delete(`/api/rutinas/${id}`, withAuth(token));
}

// ── Ejercicios del entrenador (para picker) ───────────────────────────────────

export async function getMisEjercicios(token: string): Promise<EjercicioResponse[]> {
  const { data } = await apiClient.get<EjercicioResponse[]>(
    '/api/ejercicios/mis-ejercicios',
    withAuth(token)
  );
  return data;
}

// ── Rutina-Ejercicio ──────────────────────────────────────────────────────────

export async function getEjerciciosDeRutina(
  rutinaId: number,
  token: string
): Promise<RutinaEjercicioResponse[]> {
  const { data } = await apiClient.get<RutinaEjercicioResponse[]>(
    `/api/rutina-ejercicios/rutina/${rutinaId}`,
    withAuth(token)
  );
  return data;
}

export async function añadirEjercicioARutina(
  rutinaId: number,
  ejercicioId: number,
  series: number,
  repeticiones: number,
  token: string
): Promise<RutinaEjercicioResponse> {
  const { data } = await apiClient.post<RutinaEjercicioResponse>(
    '/api/rutina-ejercicios',
    { rutinaId, ejercicioId, series, repeticiones },
    withAuth(token)
  );
  return data;
}

export async function actualizarEjercicioEnRutina(
  id: number,
  series: number,
  repeticiones: number,
  token: string
): Promise<RutinaEjercicioResponse> {
  const { data } = await apiClient.put<RutinaEjercicioResponse>(
    `/api/rutina-ejercicios/${id}`,
    { series, repeticiones },
    withAuth(token)
  );
  return data;
}

export async function eliminarEjercicioDeRutina(id: number, token: string): Promise<void> {
  await apiClient.delete(`/api/rutina-ejercicios/${id}`, withAuth(token));
}

// ── Registros de entrenamiento (solo lectura para entrenador) ─────────────────

export async function getRegistrosCliente(
  usuarioId: string,
  token: string
): Promise<RegistroEntrenamientoResponse[]> {
  const { data } = await apiClient.get<RegistroEntrenamientoResponse[]>(
    `/api/entrenadores/mis-usuarios/${usuarioId}/registros`,
    withAuth(token)
  );
  return data;
}

// ── Gestión de ejercicios propios ─────────────────────────────────────────────

export interface EjercicioPayload {
  nombre: string;
  descripcion?: string;
  videoUrl?: string;
}

export async function crearEjercicio(
  payload: EjercicioPayload,
  token: string
): Promise<EjercicioResponse> {
  const { data } = await apiClient.post<EjercicioResponse>('/api/ejercicios', payload, withAuth(token));
  return data;
}

export async function actualizarEjercicio(
  id: number,
  payload: EjercicioPayload,
  token: string
): Promise<EjercicioResponse> {
  const { data } = await apiClient.put<EjercicioResponse>(`/api/ejercicios/${id}`, payload, withAuth(token));
  return data;
}

export async function eliminarEjercicio(id: number, token: string): Promise<void> {
  await apiClient.delete(`/api/ejercicios/${id}`, withAuth(token));
}

// ── Gestión de recetas propias ────────────────────────────────────────────────

export interface RecetaPayload {
  nombre: string;
  tipo: TipoReceta;
  objetivoApto: ObjetivoReceta;
  proteinas?: number;
  carbohidratos?: number;
  grasas?: number;
  calorias_totales?: number;
  instrucciones?: string;
  fotoUrl?: string;
}

export async function crearReceta(
  payload: RecetaPayload,
  token: string
): Promise<RecetaResponse> {
  const { data } = await apiClient.post<RecetaResponse>('/api/recetas', payload, withAuth(token));
  return data;
}

export async function actualizarReceta(
  id: number,
  payload: RecetaPayload,
  token: string
): Promise<RecetaResponse> {
  const { data } = await apiClient.put<RecetaResponse>(`/api/recetas/${id}`, payload, withAuth(token));
  return data;
}

export async function eliminarReceta(id: number, token: string): Promise<void> {
  await apiClient.delete(`/api/recetas/${id}`, withAuth(token));
}
