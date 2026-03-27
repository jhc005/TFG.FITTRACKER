package com.gymapp.modules.entrenador.application.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EntrenadorRequest {

    @NotBlank
    private String id;

    @NotBlank
    private String nombre;

    private String fotoUrl;
}
