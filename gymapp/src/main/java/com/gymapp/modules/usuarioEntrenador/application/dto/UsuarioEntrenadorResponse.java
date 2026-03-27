package com.gymapp.modules.usuarioEntrenador.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UsuarioEntrenadorResponse {
    private Integer id;
    private String usuarioId;
    private String entrenadorId;
    private LocalDateTime fechaVinculacion;
}
