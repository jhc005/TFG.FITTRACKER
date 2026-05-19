package com.gymapp.adminfx.model;

/**
 * Estado de validación de un entrenador. Los nombres de las constantes están
 * en minúscula a propósito para coincidir exactamente con el enum del backend
 * ({@code com.gymapp.modules.enums.EstadoEntrenador}), que Jackson serializa
 * por nombre.
 */
public enum EstadoEntrenador {
    pendiente,
    activo,
    rechazado;

    /** Texto legible para mostrar en la interfaz. */
    public String label() {
        return switch (this) {
            case pendiente -> "Pendiente";
            case activo -> "Activo";
            case rechazado -> "Rechazado";
        };
    }
}
