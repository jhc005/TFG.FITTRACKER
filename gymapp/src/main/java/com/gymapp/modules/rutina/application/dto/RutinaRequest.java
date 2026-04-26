package com.gymapp.modules.rutina.application.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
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
public class RutinaRequest {

    @NotBlank
    private String nombre;

    @NotNull
    @Min(1)
    @Max(5)
    private Integer nivel;

    @NotNull
    private Boolean esPersonalizada;

    private String creadoPor;
}
