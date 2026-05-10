package com.gymapp.modules.analisisNutricional.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalisisNutricional {
    private Integer id;
    private String usuarioId;
    private String fotoUrl;
    private String mensajeUsuario;
    private String nombrePlato;
    private Float proteinas;
    private Float carbohidratos;
    private Float grasas;
    private Integer calorias;
    private String ingredientes;
    private Float confianza;
    private String resumen;
    private LocalDateTime fechaCreacion;
}
