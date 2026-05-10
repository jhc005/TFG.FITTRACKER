package com.gymapp.modules.analisisNutricional.application.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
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
public class AnalisisNutricionalResponse {
    private Integer id;
    private String usuarioId;
    private String fotoUrl;
    private String mensajeUsuario;
    private String nombrePlato;
    private Float proteinas;
    private Float carbohidratos;
    private Float grasas;
    private Integer calorias;
    private List<String> ingredientes;
    private Float confianza;
    private String resumen;

    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime fechaCreacion;
}
