package com.gymapp.modules.actividadDiaria.domain.outport;

import java.util.List;

import com.gymapp.modules.actividadDiaria.domain.model.ActividadDiaria;

public interface ActividadDiariaRepositoryPort {
    List<ActividadDiaria> findByUsuarioId(String usuarioId);
    java.util.Optional<ActividadDiaria> findById(Integer id);
    ActividadDiaria save(ActividadDiaria actividad);
    ActividadDiaria update(Integer id, ActividadDiaria actividad);
    void delete(Integer id);
}
