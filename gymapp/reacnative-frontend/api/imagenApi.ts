import { apiClient } from './client';

/** Imagen escogida del dispositivo (cámara o galería) lista para subir. */
export interface ImagenLocal {
  uri: string;
  name: string;
  type: string;
}

/**
 * Sube una imagen al backend (Firebase Storage) y devuelve su URL pública.
 * Mismo mecanismo que el análisis nutricional con IA: multipart/form-data.
 * Esa URL es la que luego se guarda en el campo fotoUrl del recurso
 * (perfil, receta, ...).
 */
export async function subirImagen(imagen: ImagenLocal, token: string): Promise<string> {
  const formData = new FormData();
  // En React Native, FormData acepta { uri, name, type } como Blob.
  // El cast a `any` evita el error de tipos del DOM lib.
  formData.append('imagen', {
    uri: imagen.uri,
    name: imagen.name,
    type: imagen.type,
  } as any);

  const { data } = await apiClient.post<{ url: string }>('/api/imagenes', formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'multipart/form-data',
    },
    timeout: 60000,
  });
  return data.url;
}
