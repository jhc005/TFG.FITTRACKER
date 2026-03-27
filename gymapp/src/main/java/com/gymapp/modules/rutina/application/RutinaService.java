package com.gymapp.modules.rutina.application;

import com.gymapp.modules.rutina.application.dto.RutinaRequest;
import com.gymapp.modules.rutina.application.dto.RutinaResponse;
import com.gymapp.modules.rutina.domain.model.Rutina;
import com.gymapp.modules.rutina.domain.output.RutinaRepositoryPort;
import com.gymapp.modules.rutina.infrastructure.mapper.RutinaMapper;
import com.gymapp.modules.usuarioEntrenador.application.UsuarioEntrenadorService;

import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class RutinaService {

    private final RutinaRepositoryPort rutinaRepositoryPort;
    private final UsuarioEntrenadorService usuarioEntrenadorService;
    private final RutinaMapper rutinaMapper;

    public RutinaResponse findById(Integer id) {
        Rutina rutina = rutinaRepositoryPort.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Rutina no encontrada"));

        return rutinaMapper.toResponse(rutina);
    }

    public List<RutinaResponse> findMisRutinas(String entrenadorId) {
        return rutinaRepositoryPort.findByEntrenadorId(entrenadorId)
                .stream()
                .map(rutinaMapper::toResponse)
                .toList();
    }

    public List<RutinaResponse> findByEntrenadorForRequester(
            String entrenadorId,
            String requesterId,
            boolean esEntrenador) {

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

        return rutinaRepositoryPort.findByEntrenadorId(entrenadorId)
                .stream()
                .map(rutinaMapper::toResponse)
                .toList();
    }

    public RutinaResponse save(RutinaRequest request, String entrenadorId) {
        Rutina domain = rutinaMapper.toDomain(request);
        domain.setCreadoPor(entrenadorId);

        Rutina saved = rutinaRepositoryPort.save(domain);
        return rutinaMapper.toResponse(saved);
    }

    public RutinaResponse update(Integer id, RutinaRequest request, String entrenadorId) {
        Rutina existing = rutinaRepositoryPort.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Rutina no encontrada"));

        if (!existing.getCreadoPor().equals(entrenadorId)) {
            throw new AccessDeniedException("No tienes permiso para modificar esta rutina");
        }

        Rutina domain = rutinaMapper.toDomain(request);
        domain.setCreadoPor(entrenadorId);

        Rutina updated = rutinaRepositoryPort.update(id, domain);
        return rutinaMapper.toResponse(updated);
    }

    public void delete(Integer id, String entrenadorId) {
        Rutina existing = rutinaRepositoryPort.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Rutina no encontrada"));

        if (!existing.getCreadoPor().equals(entrenadorId)) {
            throw new AccessDeniedException("No tienes permiso para eliminar esta rutina");
        }

        rutinaRepositoryPort.delete(id);
    }
}
