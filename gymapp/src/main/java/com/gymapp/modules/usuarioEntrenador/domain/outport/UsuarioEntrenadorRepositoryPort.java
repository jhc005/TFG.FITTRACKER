package com.gymapp.modules.usuarioEntrenador.domain.outport;

import com.gymapp.modules.usuarioEntrenador.domain.model.UsuarioEntrenador;

import java.util.List;
import java.util.Optional;

public interface UsuarioEntrenadorRepositoryPort {
    Optional<UsuarioEntrenador> findById(Integer id);
    UsuarioEntrenador save(UsuarioEntrenador vinculo);
    List<UsuarioEntrenador> findByEntrenadorId(String entrenadorId);
    Optional<UsuarioEntrenador> findByUsuarioId(String usuarioId);
    boolean existsByUsuarioId(String usuarioId);
    void delete(Integer id);
}
