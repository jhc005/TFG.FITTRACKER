package com.gymapp.modules.documentoEntrenador.application.dto;

import com.gymapp.modules.enums.DocumentoTipo;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DocumentoEntrenadorRequest {

    @NotBlank
    private String entrenadorId;

    @NotNull
    private DocumentoTipo tipo;

    @NotBlank
    private String url;
}
