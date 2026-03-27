package com.gymapp.modules.ejercicio.infrastructure.output.jpa;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EjercicioJpaRepository extends JpaRepository<EjercicioJpaEntity, Integer> {
    List<EjercicioJpaEntity> findByEntrenadorId(String entrenadorId);
}
