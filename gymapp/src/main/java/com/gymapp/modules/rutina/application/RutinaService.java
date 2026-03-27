package com.gymapp.modules.rutina.application;

import com.gymapp.modules.rutina.domain.model.Rutina;
import com.gymapp.modules.rutina.domain.output.RutinaRepositoryPort;
import com.gymapp.modules.usuarioEntrenador.application.UsuarioEntrenadorService;

import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class RutinaService {

    private final RutinaRepositoryPort rutinaRepositoryPort;
    private final UsuarioEntrenadorService usuarioEntrenadorService;

    public Optional<Rutina> findById(Integer id) {
        return rutinaRepositoryPort.findById(id);
    }

    public List<Rutina> findAll() {
        return rutinaRepositoryPort.findAll();
    }

    public List<Rutina> findByEntrenadorId(String entrenadorId) {
        return rutinaRepositoryPort.findByEntrenadorId(entrenadorId);
    }

    public List<Rutina> findByEntrenadorIdForRequester(String entrenadorId, String requesterId, boolean esEntrenador) {
        if (esEntrenador) {
            if (!requesterId.equals(entrenadorId)) {
                throw new AccessDeniedException("Solo puedes ver tus propias rutinas");
            }
        } else {
            String vinculado = usuarioEntrenadorService.findByUsuarioId(requesterId)
                    .map(v -> v.getEntrenadorId())
                    .orElseThrow(() -> new AccessDeniedException("No tienes entrenador vinculado"));
            if (!vinculado.equals(entrenadorId)) {
                throw new AccessDeniedException("No tienes acceso al contenido de este entrenador");
            }
        }
        return rutinaRepositoryPort.findByEntrenadorId(entrenadorId);
    }

    public Rutina save(Rutina rutina) {
        return rutinaRepositoryPort.save(rutina);
    }

    public Rutina updateIfOwner(Integer id, Rutina rutina, String entrenadorId) {
        Rutina existing = rutinaRepositoryPort.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Rutina no encontrada"));
        if (!existing.getCreadoPor().equals(entrenadorId)) {
            throw new AccessDeniedException("No tienes permiso para modificar esta rutina");
        }
        rutina.setCreadoPor(entrenadorId);
        return rutinaRepositoryPort.update(id, rutina);
    }

    public void deleteIfOwner(Integer id, String entrenadorId) {
        Rutina existing = rutinaRepositoryPort.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Rutina no encontrada"));
        if (!existing.getCreadoPor().equals(entrenadorId)) {
            throw new AccessDeniedException("No tienes permiso para eliminar esta rutina");
        }
        rutinaRepositoryPort.delete(id);
    }
}
