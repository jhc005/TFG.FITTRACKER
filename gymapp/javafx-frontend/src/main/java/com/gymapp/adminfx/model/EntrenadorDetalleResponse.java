package com.gymapp.adminfx.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/** Detalle de un entrenador con sus documentos ({@code GET /api/admin/entrenadores/{id}}). */
@JsonIgnoreProperties(ignoreUnknown = true)
public class EntrenadorDetalleResponse {
    public String id;
    public String nombre;
    public String fotoUrl;
    public EstadoEntrenador estado;
    public LocalDateTime fechaSolicitud;
    public LocalDateTime fechaAprobacion;
    public String aprobadoPor;
    public List<DocumentoEntrenadorResponse> documentos = new ArrayList<>();
}
