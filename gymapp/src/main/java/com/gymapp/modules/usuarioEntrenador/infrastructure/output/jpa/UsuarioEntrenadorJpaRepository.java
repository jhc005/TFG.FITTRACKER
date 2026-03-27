package com.gymapp.modules.usuarioEntrenador.infrastructure.output.jpa;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UsuarioEntrenadorJpaRepository extends JpaRepository<UsuarioEntrenadorJpaEntity, Integer> {
    List<UsuarioEntrenadorJpaEntity> findByEntrenadorId(String entrenadorId);
    Optional<UsuarioEntrenadorJpaEntity> findByUsuarioId(String usuarioId);
    boolean existsByUsuarioId(String usuarioId);
}
