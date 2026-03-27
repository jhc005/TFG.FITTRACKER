package com.gymapp.modules.entrenador.infrastructure.mapper;

import com.gymapp.modules.entrenador.application.dto.EntrenadorRequest;
import com.gymapp.modules.entrenador.application.dto.EntrenadorResponse;
import com.gymapp.modules.entrenador.domain.model.Entrenador;
import com.gymapp.modules.entrenador.infrastructure.output.jpa.EntrenadorJpaEntity;
import com.gymapp.modules.enums.EstadoEntrenador;
import org.springframework.stereotype.Component;

@Component
public class EntrenadorMapper {

    public Entrenador toDomain(EntrenadorRequest request) {
        if (request == null) return null;

        return Entrenador.builder()
                .id(request.getId())
                .nombre(request.getNombre())
                .fotoUrl(request.getFotoUrl())
                .estado(EstadoEntrenador.pendiente)
                .build();
    }

    public EntrenadorResponse toResponse(Entrenador domain) {
        if (domain == null) return null;

        return EntrenadorResponse.builder()
                .id(domain.getId())
                .nombre(domain.getNombre())
                .fotoUrl(domain.getFotoUrl())
                .codigoAcceso(domain.getCodigoAcceso())
                .estado(domain.getEstado())
                .fechaSolicitud(domain.getFechaSolicitud())
                .fechaAprobacion(domain.getFechaAprobacion())
                .aprobadoPor(domain.getAprobadoPor())
                .build();
    }

    public Entrenador toDomain(EntrenadorJpaEntity entity) {
        if (entity == null) return null;

        return Entrenador.builder()
                .id(entity.getId())
                .nombre(entity.getNombre())
                .fotoUrl(entity.getFotoUrl())
                .codigoAcceso(entity.getCodigoAcceso())
                .estado(entity.getEstado())
                .fechaSolicitud(entity.getFechaSolicitud())
                .fechaAprobacion(entity.getFechaAprobacion())
                .aprobadoPor(entity.getAprobadoPor())
                .build();
    }

    public EntrenadorJpaEntity toJpaEntity(Entrenador domain) {
        if (domain == null) return null;

        return EntrenadorJpaEntity.builder()
                .id(domain.getId())
                .nombre(domain.getNombre())
                .fotoUrl(domain.getFotoUrl())
                .codigoAcceso(domain.getCodigoAcceso())
                .estado(domain.getEstado())
                .fechaSolicitud(domain.getFechaSolicitud())
                .fechaAprobacion(domain.getFechaAprobacion())
                .aprobadoPor(domain.getAprobadoPor())
                .build();
    }
}
