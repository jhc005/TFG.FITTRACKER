package com.gymapp.modules.entrenador.infrastructure.output.jpa;

import com.gymapp.modules.enums.EstadoEntrenador;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EntrenadorJpaRepository extends JpaRepository<EntrenadorJpaEntity, String> {
    List<EntrenadorJpaEntity> findByEstado(EstadoEntrenador estado);
    java.util.Optional<EntrenadorJpaEntity> findByCodigoAcceso(String codigoAcceso);
}
