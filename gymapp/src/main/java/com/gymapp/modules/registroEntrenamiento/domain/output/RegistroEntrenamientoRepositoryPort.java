package com.gymapp.modules.registroEntrenamiento.domain.output;

import java.util.List;
import java.util.Optional;

import com.gymapp.modules.registroEntrenamiento.domain.model.RegistroEntrenamiento;

public interface RegistroEntrenamientoRepositoryPort {
    Optional<RegistroEntrenamiento> findById(Integer id);
    List<RegistroEntrenamiento> findByUsuarioId(String usuarioId);
    List<RegistroEntrenamiento> findByUsuarioIdAndEjercicioId(String usuarioId, Integer ejercicioId);
    RegistroEntrenamiento save(RegistroEntrenamiento registro);
    void delete(Integer id);
}
