export type EstadoEntrenador = 'pendiente' | 'activo' | 'rechazado';
export type DocumentoTipo = 'titulacion' | 'certificacion' | 'dni' | 'otro';

export interface EntrenadorResponse {
  id: string;
  nombre: string;
  fotoUrl: string | null;
  codigoAcceso: string;
  estado: EstadoEntrenador;
  fechaSolicitud: string;
  fechaAprobacion: string | null;
  aprobadoPor: string | null;
}

export interface DocumentoEntrenadorResponse {
  id: number;
  entrenadorId: string;
  tipo: DocumentoTipo;
  url: string;
  fechaSubida: string;
}

export interface EntrenadorDetalleResponse {
  id: string;
  nombre: string;
  fotoUrl: string | null;
  estado: EstadoEntrenador;
  fechaSolicitud: string;
  fechaAprobacion: string | null;
  aprobadoPor: string | null;
  documentos: DocumentoEntrenadorResponse[];
}
