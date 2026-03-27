package com.gymapp.modules.documentoEntrenador.infrastructure.output.jpa;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DocumentoEntrenadorJpaRepository extends JpaRepository<DocumentoEntrenadorJpaEntity, Integer> {
    List<DocumentoEntrenadorJpaEntity> findByEntrenadorId(String entrenadorId);
}
