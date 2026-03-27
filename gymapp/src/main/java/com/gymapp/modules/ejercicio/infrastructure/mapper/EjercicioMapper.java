package com.gymapp.modules.ejercicio.infrastructure.mapper;

import com.gymapp.modules.ejercicio.application.dto.EjercicioRequest;
import com.gymapp.modules.ejercicio.application.dto.EjercicioResponse;
import com.gymapp.modules.ejercicio.domain.model.Ejercicio;
import com.gymapp.modules.ejercicio.infrastructure.output.jpa.EjercicioJpaEntity;

import org.springframework.stereotype.Component;

@Component
public class EjercicioMapper {

    public Ejercicio toDomain(EjercicioRequest request) {
        if (request == null) return null;

        return Ejercicio.builder()
                .nombre(request.getNombre())
                .videoUrl(request.getVideoUrl())
                .descripcion(request.getDescripcion())
                .build();
    }

    public EjercicioResponse toResponse(Ejercicio domain) {
        if (domain == null) return null;

        return EjercicioResponse.builder()
                .id(domain.getId())
                .entrenadorId(domain.getEntrenadorId())
                .nombre(domain.getNombre())
                .videoUrl(domain.getVideoUrl())
                .descripcion(domain.getDescripcion())
                .build();
    }

    public Ejercicio toDomain(EjercicioJpaEntity entity) {
        if (entity == null) return null;

        return Ejercicio.builder()
                .id(entity.getId())
                .entrenadorId(entity.getEntrenadorId())
                .nombre(entity.getNombre())
                .videoUrl(entity.getVideoUrl())
                .descripcion(entity.getDescripcion())
                .build();
    }

    public EjercicioJpaEntity toJpaEntity(Ejercicio domain) {
        if (domain == null) return null;

        return EjercicioJpaEntity.builder()
                .id(domain.getId())
                .entrenadorId(domain.getEntrenadorId())
                .nombre(domain.getNombre())
                .videoUrl(domain.getVideoUrl())
                .descripcion(domain.getDescripcion())
                .build();
    }
}
