import { apiClient, withAuth } from './client';

export interface AnalisisNutricionalResponse {
  id: number;
  usuarioId: string;
  fotoUrl: string;
  mensajeUsuario?: string | null;
  nombrePlato?: string | null;
  proteinas?: number | null;
  carbohidratos?: number | null;
  grasas?: number | null;
  calorias?: number | null;
  ingredientes?: string[] | null;
  confianza?: number | null;
  resumen?: string | null;
  fechaCreacion: string;
}

export interface ImagenSubida {
  uri: string;
  name: string;
  type: string;
}

export async function getHistorialAnalisis(
  usuarioId: string,
  token: string
): Promise<AnalisisNutricionalResponse[]> {
  const { data } = await apiClient.get<AnalisisNutricionalResponse[]>(
    `/api/analisis-nutricional/usuario/${usuarioId}`,
    withAuth(token)
  );
  return data;
}

export async function analizarReceta(
  imagen: ImagenSubida,
  mensaje: string | undefined,
  token: string
): Promise<AnalisisNutricionalResponse> {
  const formData = new FormData();
  // En React Native, FormData acepta { uri, name, type } como Blob
  // El cast a `any` evita el error de tipos del DOM lib
  formData.append('imagen', {
    uri: imagen.uri,
    name: imagen.name,
    type: imagen.type,
  } as any);

  if (mensaje && mensaje.trim()) {
    formData.append('mensaje', mensaje.trim());
  }

  const { data } = await apiClient.post<AnalisisNutricionalResponse>(
    '/api/analisis-nutricional',
    formData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
      timeout: 60000, // OpenAI puede tardar 5-15s
    }
  );
  return data;
}

export async function eliminarAnalisis(id: number, token: string): Promise<void> {
  await apiClient.delete(`/api/analisis-nutricional/${id}`, withAuth(token));
}
