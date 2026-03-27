package com.gymapp.modules.rutina.domain.output;

import java.util.List;
import java.util.Optional;

import com.gymapp.modules.rutina.domain.model.Rutina;

public interface RutinaRepositoryPort {
    Optional<Rutina> findById(Integer id);
    List<Rutina> findAll();
    List<Rutina> findByEntrenadorId(String entrenadorId);
    Rutina save(Rutina rutina);
    Rutina update(Integer id, Rutina rutina);
    void delete(Integer id);
}
