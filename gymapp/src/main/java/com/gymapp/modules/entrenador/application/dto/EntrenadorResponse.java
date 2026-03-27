package com.gymapp.modules.entrenador.application.dto;

import com.gymapp.modules.enums.EstadoEntrenador;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EntrenadorResponse {
    private String id;
    private String nombre;
    private String fotoUrl;
    private String codigoAcceso;
    private EstadoEntrenador estado;
    private LocalDateTime fechaSolicitud;
    private LocalDateTime fechaAprobacion;
    private String aprobadoPor;
}
