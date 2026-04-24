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

export type SexoUsuario = 'MASCULINO' | 'FEMENINO';
export type NivelActividad = 'SEDENTARIA' | 'LIGERA' | 'MODERADA' | 'INTENSA' | 'MUY_INTENSA';
export type ObjetivoUsuario = 'PERDER_PESO' | 'MANTENER' | 'GANAR_MUSCULO';

export interface UsuarioResponse {
  id: string;
  nombre: string;
  fotoUrl: string | null;
  peso: number | null;
  altura: number | null;
  edad: number | null;
  sexo: SexoUsuario | null;
  actividadDiaria: NivelActividad | null;
  objetivo: ObjetivoUsuario | null;
  caloriasObjetivo: number | null;
  fechaRegistro: string;
}

export interface UsuarioEntrenadorResponse {
  id: number;
  usuarioId: string;
  entrenadorId: string;
  fechaVinculacion: string;
}

export interface ActividadDiariaResponse {
  id: number;
  usuarioId: string;
  pasos: number | null;
  kmRecorridos: number | null;
  caloriasGastadas: number | null;
  fecha: string;
}

export type DiaSemana = 'lunes' | 'martes' | 'miercoles' | 'jueves' | 'viernes' | 'sabado' | 'domingo';
export type TipoReceta = 'desayuno' | 'comida' | 'cena' | 'snack';
export type ObjetivoReceta = 'volumen' | 'definicion' | 'ambos';

export interface RecetaResponse {
  id: number;
  entrenadorId: string;
  nombre: string;
  tipo: TipoReceta;
  objetivoApto: ObjetivoReceta;
  proteinas: number;
  carbohidratos: number;
  grasas: number;
  calorias_totales: number;
  instrucciones: string;
  fotoUrl: string | null;
}

export interface MiDietaResponse {
  id: number;
  usuarioId: string;
  recetaId: number;
  diaSemana: DiaSemana;
}

export interface RutinaResponse {
  id: number;
  nombre: string;
  nivel: number;
  esPersonalizada: boolean;
  creadoPor: string;
}

export interface EjercicioResponse {
  id: number;
  entrenadorId: string;
  nombre: string;
  videoUrl: string | null;
  descripcion: string;
}

export interface RutinaEjercicioResponse {
  id: number;
  rutinaId: number;
  ejercicioId: number;
  series: number;
  repeticiones: number;
}

export interface RegistroEntrenamientoResponse {
  id: number;
  usuarioId: string;
  ejercicioId: number;
  pesoLevantado: number;
  repeticiones: number;
  fecha: string;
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
