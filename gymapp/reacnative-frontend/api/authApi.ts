import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { auth } from '../config/firebase';
import { apiClient, withAuth } from './client';

export type Rol = 'admin' | 'entrenador' | 'pendiente' | 'usuario';

/** Inicia sesión con Firebase y devuelve el token ID */
export async function signIn(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const token = await credential.user.getIdToken();
  return { user: credential.user, token };
}

/** Crea una nueva cuenta en Firebase y devuelve el token ID */
export async function signUp(email: string, password: string) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const token = await credential.user.getIdToken();
  return { user: credential.user, token };
}

/** Cierra sesión en Firebase */
export async function signOut() {
  await firebaseSignOut(auth);
}

/**
 * Recuperación de contraseña para usuarios normales.
 * Firebase envía directamente el email de restablecimiento.
 */
export async function enviarRecuperacionUsuario(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

/**
 * Recuperación para entrenadores: primero verifica en el backend que el
 * entrenador exista y esté activo; si es así, manda el email de Firebase.
 * Lanza un error con código descriptivo si no supera la verificación.
 */
export async function enviarRecuperacionEntrenador(email: string): Promise<void> {
  let status: number;
  try {
    await apiClient.post('/api/auth/verificar-entrenador', { email: email.trim() });
    status = 200;
  } catch (e: any) {
    // Si hay respuesta HTTP usamos su código; si no (timeout, red, backend
    // caído, CORS…) lo marcamos como -1 para NO confundirlo con un 404.
    status = e?.response ? e.response.status : -1;
  }

  if (status === 200) {
    await sendPasswordResetEmail(auth, email.trim());
    return;
  }
  if (status === 403) {
    throw conCodigo('cuenta_no_activa');
  }
  if (status === 404) {
    throw conCodigo('usuario_no_encontrado');
  }
  // Sin respuesta del servidor o error inesperado (5xx, 401, red…):
  // no afirmamos que el correo no exista, informamos de fallo de servidor.
  throw conCodigo('error_servidor');
}

/** Crea un Error con la propiedad `code` que consume traducirError(). */
function conCodigo(code: string): Error {
  const err: any = new Error(code);
  err.code = code;
  return err;
}

/**
 * Detecta el rol real del usuario consultando el backend.
 * - Si accede a /api/admin/entrenadores → admin
 * - Si modo=entrenador y accede a /api/entrenadores/mis-usuarios → entrenador activo
 * - Si modo=entrenador y recibe 403 → entrenador pendiente/rechazado
 * - Por defecto → usuario
 */
export async function detectarRol(
  token: string,
  modoSeleccionado: 'entrenador' | 'usuario'
): Promise<Rol> {
  // Comprueba si es admin
  try {
    await apiClient.get('/api/admin/entrenadores', withAuth(token));
    return 'admin';
  } catch (adminError: any) {
    const status = adminError?.response?.status;
    if (status !== 403 && status !== 401) throw adminError;
  }

  // Si eligió modo entrenador, distingue entre activo y pendiente
  if (modoSeleccionado === 'entrenador') {
    try {
      await apiClient.get('/api/entrenadores/mis-usuarios', withAuth(token));
      return 'entrenador';
    } catch (e: any) {
      const status = e?.response?.status;
      if (status === 403 || status === 401) return 'pendiente';
      throw e;
    }
  }

  return 'usuario';
}
