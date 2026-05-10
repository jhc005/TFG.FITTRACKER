package com.gymapp.modules.analisisNutricional.infrastructure.mapper;

import com.gymapp.modules.analisisNutricional.application.dto.AnalisisNutricionalResponse;
import com.gymapp.modules.analisisNutricional.domain.model.AnalisisNutricional;
import com.gymapp.modules.analisisNutricional.infrastructure.output.jpa.AnalisisNutricionalJpaEntity;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import tools.jackson.core.JacksonException;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.util.Collections;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class AnalisisNutricionalMapper {

    private final ObjectMapper objectMapper;

    public AnalisisNutricional toDomain(AnalisisNutricionalJpaEntity entity) {
        if (entity == null) return null;
        return AnalisisNutricional.builder()
                .id(entity.getId())
                .usuarioId(entity.getUsuarioId())
                .fotoUrl(entity.getFotoUrl())
                .mensajeUsuario(entity.getMensajeUsuario())
                .nombrePlato(entity.getNombrePlato())
                .proteinas(entity.getProteinas())
                .carbohidratos(entity.getCarbohidratos())
                .grasas(entity.getGrasas())
                .calorias(entity.getCalorias())
                .ingredientes(entity.getIngredientes())
                .confianza(entity.getConfianza())
                .resumen(entity.getResumen())
                .fechaCreacion(entity.getFechaCreacion())
                .build();
    }

    public AnalisisNutricionalJpaEntity toJpaEntity(AnalisisNutricional domain) {
        if (domain == null) return null;
        return AnalisisNutricionalJpaEntity.builder()
                .id(domain.getId())
                .usuarioId(domain.getUsuarioId())
                .fotoUrl(domain.getFotoUrl())
                .mensajeUsuario(domain.getMensajeUsuario())
                .nombrePlato(domain.getNombrePlato())
                .proteinas(domain.getProteinas())
                .carbohidratos(domain.getCarbohidratos())
                .grasas(domain.getGrasas())
                .calorias(domain.getCalorias())
                .ingredientes(domain.getIngredientes())
                .confianza(domain.getConfianza())
                .resumen(domain.getResumen())
                .fechaCreacion(domain.getFechaCreacion())
                .build();
    }

    public AnalisisNutricionalResponse toResponse(AnalisisNutricional domain) {
        if (domain == null) return null;
        return AnalisisNutricionalResponse.builder()
                .id(domain.getId())
                .usuarioId(domain.getUsuarioId())
                .fotoUrl(domain.getFotoUrl())
                .mensajeUsuario(domain.getMensajeUsuario())
                .nombrePlato(domain.getNombrePlato())
                .proteinas(domain.getProteinas())
                .carbohidratos(domain.getCarbohidratos())
                .grasas(domain.getGrasas())
                .calorias(domain.getCalorias())
                .ingredientes(deserializarIngredientes(domain.getIngredientes()))
                .confianza(domain.getConfianza())
                .resumen(domain.getResumen())
                .fechaCreacion(domain.getFechaCreacion())
                .build();
    }

    private List<String> deserializarIngredientes(String json) {
        if (json == null || json.isBlank()) return Collections.emptyList();
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {});
        } catch (JacksonException e) {
            log.warn("No se pudieron deserializar ingredientes: {}", json);
            return Collections.emptyList();
        }
    }
}
