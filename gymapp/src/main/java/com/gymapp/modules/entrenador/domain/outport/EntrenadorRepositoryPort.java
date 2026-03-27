package com.gymapp.modules.entrenador.domain.outport;

import com.gymapp.modules.entrenador.domain.model.Entrenador;
import com.gymapp.modules.enums.EstadoEntrenador;

import java.util.List;
import java.util.Optional;

public interface EntrenadorRepositoryPort {
    Optional<Entrenador> findById(String id);
    Optional<Entrenador> findByCodigoAcceso(String codigo);
    List<Entrenador> findAll();
    List<Entrenador> findByEstado(EstadoEntrenador estado);
    Entrenador save(Entrenador entrenador);
    Entrenador update(String id, Entrenador entrenador);
    boolean existsById(String id);
}
