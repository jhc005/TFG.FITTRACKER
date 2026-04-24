import { apiClient, withAuth } from './client';
import type { DocumentoEntrenadorResponse, DocumentoTipo } from '../types';

const BASE = '/api/documentos-entrenador';

export async function getMisDocumentos(token: string): Promise<DocumentoEntrenadorResponse[]> {
  const { data } = await apiClient.get<DocumentoEntrenadorResponse[]>(
    `${BASE}/mis-documentos`,
    withAuth(token)
  );
  return data;
}

export async function subirDocumento(
  token: string,
  tipo: DocumentoTipo,
  url: string
): Promise<DocumentoEntrenadorResponse> {
  const { data } = await apiClient.post<DocumentoEntrenadorResponse>(
    BASE,
    { tipo, url },
    withAuth(token)
  );
  return data;
}

export async function eliminarDocumento(token: string, id: number): Promise<void> {
  await apiClient.delete(`${BASE}/${id}`, withAuth(token));
}
