package com.gymapp.modules.miDieta.application;

import com.gymapp.modules.miDieta.domain.model.MiDieta;
import com.gymapp.modules.miDieta.domain.outport.MiDietaRepositoryPort;
import com.gymapp.modules.receta.application.RecetaService;
import com.gymapp.modules.usuarioEntrenador.application.UsuarioEntrenadorService;

import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class MiDietaService {

    private final MiDietaRepositoryPort miDietaRepositoryPort;
    private final UsuarioEntrenadorService usuarioEntrenadorService;
    private final RecetaService recetaService;

    public Optional<MiDieta> findById(Integer id) {
        return miDietaRepositoryPort.findById(id);
    }

    public List<MiDieta> findByUsuarioId(String usuarioId) {
        return miDietaRepositoryPort.findByUsuarioId(usuarioId);
    }

    public MiDieta saveForUser(MiDieta miDieta, String usuarioId) {
        String entrenadorVinculado = usuarioEntrenadorService.findByUsuarioId(usuarioId)
                .map(v -> v.getEntrenadorId())
                .orElseThrow(() -> new AccessDeniedException("No tienes entrenador vinculado"));

        boolean recetaEsDelEntrenador = recetaService.findById(miDieta.getRecetaId())
                .map(r -> entrenadorVinculado.equals(r.getEntrenadorId()))
                .orElse(false);

        if (!recetaEsDelEntrenador) {
            throw new AccessDeniedException("La receta no pertenece a tu entrenador");
        }

        miDieta.setUsuarioId(usuarioId);
        return miDietaRepositoryPort.save(miDieta);
    }

    public void deleteIfOwner(Integer id, String usuarioId) {
        MiDieta existing = miDietaRepositoryPort.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Entrada de dieta no encontrada"));
        if (!existing.getUsuarioId().equals(usuarioId)) {
            throw new AccessDeniedException("No tienes permiso para eliminar esta entrada de dieta");
        }
        miDietaRepositoryPort.delete(id);
    }

    public void deleteIfOwnerOrEntrenador(Integer id, String callerId) {
        MiDieta existing = miDietaRepositoryPort.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Entrada de dieta no encontrada"));

        boolean esOwner = existing.getUsuarioId().equals(callerId);
        boolean esEntrenadorVinculado = !esOwner && usuarioEntrenadorService
                .findByUsuarioId(existing.getUsuarioId())
                .map(v -> v.getEntrenadorId().equals(callerId))
                .orElse(false);

        if (!esOwner && !esEntrenadorVinculado) {
            throw new AccessDeniedException("No tienes permiso para eliminar esta entrada de dieta");
        }
        miDietaRepositoryPort.delete(id);
    }
}
