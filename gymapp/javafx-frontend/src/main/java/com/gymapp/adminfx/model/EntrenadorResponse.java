package com.gymapp.adminfx.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.time.LocalDateTime;

/** Entrenador tal y como lo devuelve {@code GET /api/admin/entrenadores}. */
@JsonIgnoreProperties(ignoreUnknown = true)
public class EntrenadorResponse {
    public String id;
    public String nombre;
    public String fotoUrl;
    public String codigoAcceso;
    public EstadoEntrenador estado;
    public LocalDateTime fechaSolicitud;
    public LocalDateTime fechaAprobacion;
    public String aprobadoPor;
}
