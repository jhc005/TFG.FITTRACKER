package com.gymapp.adminfx.service;

import com.gymapp.adminfx.config.AppConfig;
import com.gymapp.adminfx.model.FirebaseSignInResponse;
import com.gymapp.adminfx.util.HttpJson;

import java.util.Map;

/**
 * Autenticación equivalente a {@code api/authApi.ts} de React Native.
 *
 * <p>Como JavaFX no tiene SDK cliente de Firebase, el inicio de sesión se hace
 * contra la REST API de Firebase Identity Toolkit. El {@code idToken} devuelto
 * es el mismo JWT que valida el {@code FirebaseAuthFilter} del backend.</p>
 */
public final class AuthService {

    /**
     * Inicia sesión en Firebase con email y contraseña.
     *
     * @throws ApiException con un mensaje traducido si las credenciales fallan.
     */
    public FirebaseSignInResponse firebaseSignIn(String email, String password) {
        Map<String, Object> body = Map.of(
                "email", email,
                "password", password,
                "returnSecureToken", true);
        try {
            return HttpJson.postNoAuth(
                    AppConfig.FIREBASE_SIGN_IN_URL, body, FirebaseSignInResponse.class);
        } catch (ApiException e) {
            throw new ApiException(e.status(), traducirErrorFirebase(e.getMessage()), e);
        }
    }

    /**
     * Detecta si el usuario autenticado es administrador, igual que
     * {@code detectarRol} de RN: si {@code GET /api/admin/entrenadores}
     * responde 200 es admin; si 401/403 no lo es; cualquier otro error se
     * propaga.
     */
    public boolean isAdmin(String token) {
        try {
            HttpJson.get("/api/admin/entrenadores", token,
                    new com.fasterxml.jackson.core.type.TypeReference<Object>() {
                    });
            return true;
        } catch (ApiException e) {
            if (e.isUnauthorizedOrForbidden()) {
                return false;
            }
            throw e;
        }
    }

    /** Traduce los códigos de error de Firebase a mensajes en español (equiv. traducirError de RN). */
    private String traducirErrorFirebase(String code) {
        if (code == null) {
            return "Error al iniciar sesión. Comprueba tus credenciales";
        }
        String c = code.toUpperCase();
        if (c.contains("INVALID_EMAIL")) {
            return "El correo electrónico no es válido";
        }
        if (c.contains("EMAIL_NOT_FOUND")) {
            return "No existe ninguna cuenta con ese correo";
        }
        if (c.contains("INVALID_PASSWORD") || c.contains("INVALID_LOGIN_CREDENTIALS")) {
            return "Credenciales incorrectas";
        }
        if (c.contains("USER_DISABLED")) {
            return "Esta cuenta ha sido deshabilitada";
        }
        if (c.contains("TOO_MANY_ATTEMPTS")) {
            return "Demasiados intentos fallidos. Inténtalo más tarde";
        }
        if (c.contains("CONEXIÓN") || c.contains("CONEXION")) {
            return "Error de conexión. Comprueba tu red";
        }
        return "Error al iniciar sesión. Comprueba tus credenciales";
    }
}
