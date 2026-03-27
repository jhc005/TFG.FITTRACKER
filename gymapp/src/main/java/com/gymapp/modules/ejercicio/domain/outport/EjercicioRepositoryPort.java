package com.gymapp.modules.ejercicio.domain.outport;

import java.util.List;
import java.util.Optional;

import com.gymapp.modules.ejercicio.domain.model.Ejercicio;

public interface EjercicioRepositoryPort {
    Optional<Ejercicio> findById(Integer id);
    List<Ejercicio> findAll();
    List<Ejercicio> findByEntrenadorId(String entrenadorId);
    Ejercicio save(Ejercicio ejercicio);
    Ejercicio update(Integer id, Ejercicio ejercicio);
    void delete(Integer id);
}
