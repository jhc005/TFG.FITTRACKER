package com.gymapp.modules.usuarioEntrenador.application.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VincularseRequest {

    @NotBlank
    private String codigoAcceso;
}
