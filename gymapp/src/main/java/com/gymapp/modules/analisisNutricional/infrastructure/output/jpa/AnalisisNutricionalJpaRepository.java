package com.gymapp.modules.analisisNutricional.infrastructure.output.jpa;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface AnalisisNutricionalJpaRepository extends JpaRepository<AnalisisNutricionalJpaEntity, Integer> {
    List<AnalisisNutricionalJpaEntity> findByUsuarioIdOrderByFechaCreacionDesc(String usuarioId);
    long countByUsuarioIdAndFechaCreacionAfter(String usuarioId, LocalDateTime desde);
}
