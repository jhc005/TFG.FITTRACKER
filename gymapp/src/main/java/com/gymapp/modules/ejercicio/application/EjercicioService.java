package com.gymapp.modules.ejercicio.application;

import com.gymapp.modules.ejercicio.domain.model.Ejercicio;
import com.gymapp.modules.ejercicio.domain.outport.EjercicioRepositoryPort;
import com.gymapp.modules.usuarioEntrenador.application.UsuarioEntrenadorService;

import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class EjercicioService {

    private final EjercicioRepositoryPort ejercicioRepositoryPort;
    private final UsuarioEntrenadorService usuarioEntrenadorService;

    public Optional<Ejercicio> findById(Integer id) {
        return ejercicioRepositoryPort.findById(id);
    }

    public List<Ejercicio> findAll() {
        return ejercicioRepositoryPort.findAll();
    }

    public List<Ejercicio> findByEntrenadorId(String entrenadorId) {
        return ejercicioRepositoryPort.findByEntrenadorId(entrenadorId);
    }

    public List<Ejercicio> findByEntrenadorIdForRequester(String entrenadorId, String requesterId, boolean esEntrenador) {
        if (esEntrenador) {
            if (!requesterId.equals(entrenadorId)) {
                throw new AccessDeniedException("Solo puedes ver tus propios ejercicios");
            }
        } else {
            String vinculado = usuarioEntrenadorService.findByUsuarioId(requesterId)
                    .map(v -> v.getEntrenadorId())
                    .orElseThrow(() -> new AccessDeniedException("No tienes entrenador vinculado"));
            if (!vinculado.equals(entrenadorId)) {
                throw new AccessDeniedException("No tienes acceso al contenido de este entrenador");
            }
        }
        return ejercicioRepositoryPort.findByEntrenadorId(entrenadorId);
    }

    public Ejercicio save(Ejercicio ejercicio) {
        return ejercicioRepositoryPort.save(ejercicio);
    }

    public Ejercicio updateIfOwner(Integer id, Ejercicio ejercicio, String entrenadorId) {
        Ejercicio existing = ejercicioRepositoryPort.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Ejercicio no encontrado"));
        if (!existing.getEntrenadorId().equals(entrenadorId)) {
            throw new AccessDeniedException("No tienes permiso para modificar este ejercicio");
        }
        ejercicio.setEntrenadorId(entrenadorId);
        return ejercicioRepositoryPort.update(id, ejercicio);
    }

    public void deleteIfOwner(Integer id, String entrenadorId) {
        Ejercicio existing = ejercicioRepositoryPort.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Ejercicio no encontrado"));
        if (!existing.getEntrenadorId().equals(entrenadorId)) {
            throw new AccessDeniedException("No tienes permiso para eliminar este ejercicio");
        }
        ejercicioRepositoryPort.delete(id);
    }
}
