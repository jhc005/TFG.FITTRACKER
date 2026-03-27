package com.gymapp.modules.receta.application;

import com.gymapp.modules.enums.ObjetivoReceta;
import com.gymapp.modules.receta.domain.model.Receta;
import com.gymapp.modules.receta.domain.outport.RecetaRepositoryPort;
import com.gymapp.modules.usuarioEntrenador.application.UsuarioEntrenadorService;

import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class RecetaService {

    private final RecetaRepositoryPort recetaRepositoryPort;
    private final UsuarioEntrenadorService usuarioEntrenadorService;

    public Optional<Receta> findById(Integer id) {
        return recetaRepositoryPort.findById(id);
    }

    public List<Receta> findAll() {
        return recetaRepositoryPort.findAll();
    }

    public List<Receta> findByObjetivo(ObjetivoReceta objetivo) {
        return recetaRepositoryPort.findByObjetivo(objetivo);
    }

    public List<Receta> findByEntrenadorId(String entrenadorId) {
        return recetaRepositoryPort.findByEntrenadorId(entrenadorId);
    }

    public List<Receta> findByEntrenadorIdForRequester(String entrenadorId, String requesterId, boolean esEntrenador) {
        if (esEntrenador) {
            if (!requesterId.equals(entrenadorId)) {
                throw new AccessDeniedException("Solo puedes ver tus propias recetas");
            }
        } else {
            String vinculado = usuarioEntrenadorService.findByUsuarioId(requesterId)
                    .map(v -> v.getEntrenadorId())
                    .orElseThrow(() -> new AccessDeniedException("No tienes entrenador vinculado"));
            if (!vinculado.equals(entrenadorId)) {
                throw new AccessDeniedException("No tienes acceso al contenido de este entrenador");
            }
        }
        return recetaRepositoryPort.findByEntrenadorId(entrenadorId);
    }

    public Receta save(Receta receta) {
        return recetaRepositoryPort.save(receta);
    }

    public Receta updateIfOwner(Integer id, Receta receta, String entrenadorId) {
        Receta existing = recetaRepositoryPort.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Receta no encontrada"));
        if (!existing.getEntrenadorId().equals(entrenadorId)) {
            throw new AccessDeniedException("No tienes permiso para modificar esta receta");
        }
        receta.setEntrenadorId(entrenadorId);
        return recetaRepositoryPort.update(id, receta);
    }

    public void deleteIfOwner(Integer id, String entrenadorId) {
        Receta existing = recetaRepositoryPort.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Receta no encontrada"));
        if (!existing.getEntrenadorId().equals(entrenadorId)) {
            throw new AccessDeniedException("No tienes permiso para eliminar esta receta");
        }
        recetaRepositoryPort.delete(id);
    }
}
