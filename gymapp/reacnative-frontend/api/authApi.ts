import { signInWithEmailAndPassword, signOut as firebaseSignOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import { apiClient, withAuth } from './client';

export type Rol = 'admin' | 'entrenador' | 'usuario';

/** Inicia sesión con Firebase y devuelve el token ID */
export async function signIn(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const token = await credential.user.getIdToken();
  return { user: credential.user, token };
}

/** Cierra sesión en Firebase */
export async function signOut() {
  await firebaseSignOut(auth);
}

/**
 * Detecta el rol real del usuario consultando el backend.
 * - Si puede acceder a /api/admin/entrenadores → admin
 * - Si recibe 403 → no es admin, usa el modo seleccionado
 * - Cualquier otro error (red, timeout…) → lo propaga para que el login muestre error
 */
export async function detectarRol(
  token: string,
  modoSeleccionado: 'entrenador' | 'usuario'
): Promise<Rol> {
  try {
    await apiClient.get('/api/admin/entrenadores', withAuth(token));
    return 'admin';
  } catch (error: any) {
    const status = error?.response?.status;
    if (status === 403 || status === 401) {
      return modoSeleccionado === 'entrenador' ? 'entrenador' : 'usuario';
    }
    // Error de red o del servidor → lo lanzamos para que aparezca en la UI
    throw error;
  }
}
