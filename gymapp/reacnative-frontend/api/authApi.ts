import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  createUserWithEmailAndPassword,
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
