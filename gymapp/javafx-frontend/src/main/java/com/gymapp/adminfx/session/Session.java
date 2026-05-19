package com.gymapp.adminfx.session;

/**
 * Sesión en memoria del administrador autenticado.
 *
 * <p>Guarda el {@code idToken} de Firebase que se envía como
 * {@code Authorization: Bearer ...} en cada llamada al backend, igual que el
 * store de Zustand en el frontend React Native.</p>
 */
public final class Session {

    private static String idToken;
    private static String uid;

    private Session() {
    }

    public static void set(String token, String userId) {
        idToken = token;
        uid = userId;
    }

    public static String token() {
        return idToken;
    }

    public static String uid() {
        return uid;
    }

    public static boolean isAuthenticated() {
        return idToken != null && !idToken.isBlank();
    }

    /** Equivalente a {@code clearAuth()} del store de RN. */
    public static void clear() {
        idToken = null;
        uid = null;
    }
}
