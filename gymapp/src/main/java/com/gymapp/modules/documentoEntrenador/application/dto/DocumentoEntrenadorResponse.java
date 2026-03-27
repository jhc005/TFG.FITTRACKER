package com.gymapp.modules.documentoEntrenador.application.dto;

import com.gymapp.modules.enums.DocumentoTipo;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DocumentoEntrenadorResponse {
    private Integer id;
    private String entrenadorId;
    private DocumentoTipo tipo;
    private String url;
    private LocalDateTime fechaSubida;
}
