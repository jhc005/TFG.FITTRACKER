package com.gymapp.modules.admin.application.dto;

import com.gymapp.modules.documentoEntrenador.application.dto.DocumentoEntrenadorResponse;
import com.gymapp.modules.enums.EstadoEntrenador;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EntrenadorDetalleResponse {
    private String id;
    private String nombre;
    private String fotoUrl;
    private EstadoEntrenador estado;
    private LocalDateTime fechaSolicitud;
    private LocalDateTime fechaAprobacion;
    private String aprobadoPor;
    private List<DocumentoEntrenadorResponse> documentos;
}
