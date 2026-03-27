package com.gymapp.modules.documentoEntrenador.infrastructure.mapper;

import com.gymapp.modules.documentoEntrenador.application.dto.DocumentoEntrenadorRequest;
import com.gymapp.modules.documentoEntrenador.application.dto.DocumentoEntrenadorResponse;
import com.gymapp.modules.documentoEntrenador.domain.model.DocumentoEntrenador;
import com.gymapp.modules.documentoEntrenador.infrastructure.output.jpa.DocumentoEntrenadorJpaEntity;
import org.springframework.stereotype.Component;

@Component
public class DocumentoEntrenadorMapper {

    public DocumentoEntrenador toDomain(DocumentoEntrenadorRequest request) {
        if (request == null) return null;

        return DocumentoEntrenador.builder()
                .entrenadorId(request.getEntrenadorId())
                .tipo(request.getTipo())
                .url(request.getUrl())
                .build();
    }

    public DocumentoEntrenadorResponse toResponse(DocumentoEntrenador domain) {
        if (domain == null) return null;

        return DocumentoEntrenadorResponse.builder()
                .id(domain.getId())
                .entrenadorId(domain.getEntrenadorId())
                .tipo(domain.getTipo())
                .url(domain.getUrl())
                .fechaSubida(domain.getFechaSubida())
                .build();
    }

    public DocumentoEntrenador toDomain(DocumentoEntrenadorJpaEntity entity) {
        if (entity == null) return null;

        return DocumentoEntrenador.builder()
                .id(entity.getId())
                .entrenadorId(entity.getEntrenadorId())
                .tipo(entity.getTipo())
                .url(entity.getUrl())
                .fechaSubida(entity.getFechaSubida())
                .build();
    }

    public DocumentoEntrenadorJpaEntity toJpaEntity(DocumentoEntrenador domain) {
        if (domain == null) return null;

        return DocumentoEntrenadorJpaEntity.builder()
                .id(domain.getId())
                .entrenadorId(domain.getEntrenadorId())
                .tipo(domain.getTipo())
                .url(domain.getUrl())
                .build();
    }
}
