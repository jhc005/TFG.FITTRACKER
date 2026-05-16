package com.gymapp.modules.imagen.application.dto;

/**
 * Respuesta del endpoint de subida de imágenes: URL pública (Firebase
 * Storage) que el cliente guardará luego en el campo fotoUrl del recurso
 * correspondiente (perfil, receta, ...).
 */
public record ImagenResponse(String url) {
}
