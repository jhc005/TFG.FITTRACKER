package com.gymapp.modules.analisisNutricional.domain.outport;

import com.gymapp.modules.analisisNutricional.domain.model.AnalisisNutricional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface AnalisisNutricionalRepositoryPort {
    List<AnalisisNutricional> findByUsuarioIdOrderByFechaCreacionDesc(String usuarioId);
    Optional<AnalisisNutricional> findById(Integer id);
    AnalisisNutricional save(AnalisisNutricional analisis);
    void delete(Integer id);
    long countByUsuarioIdSince(String usuarioId, LocalDateTime desde);
}
