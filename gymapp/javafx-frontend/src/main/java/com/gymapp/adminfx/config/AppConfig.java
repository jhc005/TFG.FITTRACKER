package com.gymapp.adminfx.config;

/**
 * Configuración estática de la aplicación.
 *
 * <p>El backend Spring Boot escucha en el puerto 8080. La app React Native usa
 * {@code http://10.0.2.2:8080} porque corre en el emulador de Android; una app
 * de escritorio en la misma máquina debe usar {@code localhost}.</p>
 */
public final class AppConfig {

    private AppConfig() {
    }

    /** URL base del backend Spring Boot. */
    public static final String BASE_URL = "http://localhost:8080";

    /**
     * Clave web pública del proyecto Firebase (la misma que usa el frontend
     * React Native en {@code config/firebase.ts}). Se usa para autenticar
     * contra la REST API de Firebase Identity Toolkit.
     */
    public static final String FIREBASE_API_KEY = "AIzaSyCxZPgukym7q7pvaoh7kfGLlGwcETLQzCA";

    /** Endpoint de Firebase para iniciar sesión con email y contraseña. */
    public static final String FIREBASE_SIGN_IN_URL =
            "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + FIREBASE_API_KEY;

    /** Timeout de las peticiones HTTP. */
    public static final java.time.Duration HTTP_TIMEOUT = java.time.Duration.ofSeconds(15);
}
