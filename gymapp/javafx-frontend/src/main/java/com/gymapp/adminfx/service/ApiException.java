package com.gymapp.adminfx.service;

/**
 * Error de una llamada HTTP. Guarda el código de estado para poder distinguir,
 * por ejemplo, un 401/403 (no es admin) de otros fallos, igual que hace
 * {@code detectarRol} en el frontend React Native.
 */
public class ApiException extends RuntimeException {

    /** -1 cuando no hubo respuesta del servidor (timeout, red, backend caído). */
    private final int status;

    public ApiException(int status, String message) {
        super(message);
        this.status = status;
    }

    public ApiException(int status, String message, Throwable cause) {
        super(message, cause);
        this.status = status;
    }

    public int status() {
        return status;
    }

    public boolean isUnauthorizedOrForbidden() {
        return status == 401 || status == 403;
    }
}
