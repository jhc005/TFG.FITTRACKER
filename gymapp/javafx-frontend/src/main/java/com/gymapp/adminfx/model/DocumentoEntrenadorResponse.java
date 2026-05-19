package com.gymapp.adminfx.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.time.LocalDateTime;

/** Documento acreditativo subido por un entrenador. */
@JsonIgnoreProperties(ignoreUnknown = true)
public class DocumentoEntrenadorResponse {
    public Integer id;
    public String entrenadorId;
    /** titulacion | certificacion | dni | otro */
    public String tipo;
    public String url;
    public LocalDateTime fechaSubida;

    /** Etiqueta legible del tipo de documento (equiv. DOCUMENTO_LABELS de RN). */
    public String tipoLabel() {
        if (tipo == null) return "Documento";
        return switch (tipo) {
            case "titulacion" -> "Titulación";
            case "certificacion" -> "Certificación";
            case "dni" -> "DNI";
            case "otro" -> "Otro documento";
            default -> tipo;
        };
    }
}
