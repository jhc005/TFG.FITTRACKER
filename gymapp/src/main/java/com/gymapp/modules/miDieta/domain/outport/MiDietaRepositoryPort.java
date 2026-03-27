package com.gymapp.modules.miDieta.domain.outport;

import java.util.List;
import java.util.Optional;

import com.gymapp.modules.miDieta.domain.model.MiDieta;

public interface MiDietaRepositoryPort {
    Optional<MiDieta> findById(Integer id);
    List<MiDieta> findByUsuarioId(String usuarioId);
    MiDieta save(MiDieta miDieta);
    void delete(Integer id);
}
