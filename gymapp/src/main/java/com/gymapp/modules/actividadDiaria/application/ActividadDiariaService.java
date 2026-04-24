package com.gymapp.modules.actividadDiaria.application;

import com.gymapp.modules.actividadDiaria.domain.model.ActividadDiaria;
import com.gymapp.modules.actividadDiaria.domain.outport.ActividadDiariaRepositoryPort;

import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class ActividadDiariaService  {

    private final ActividadDiariaRepositoryPort actividadDiariaRepositoryPort;

    public List<ActividadDiaria> findByUsuarioId(String usuarioId) {
        return actividadDiariaRepositoryPort.findByUsuarioId(usuarioId);
    }

    public ActividadDiaria save(ActividadDiaria actividad) {
        return actividadDiariaRepositoryPort.save(actividad);
    }

    public ActividadDiaria update(Integer id, ActividadDiaria actividad) {
        return actividadDiariaRepositoryPort.update(id, actividad);
    }

    public void delete(Integer id) {
        actividadDiariaRepositoryPort.delete(id);
    }

    public ActividadDiaria saveForUser(ActividadDiaria actividad, String usuarioId) {
        actividad.setUsuarioId(usuarioId);
        return actividadDiariaRepositoryPort.save(actividad);
    }

    public ActividadDiaria updateIfOwner(Integer id, ActividadDiaria actividad, String usuarioId) {
        ActividadDiaria existing = actividadDiariaRepositoryPort.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Actividad diaria no encontrada"));
        if (!existing.getUsuarioId().equals(usuarioId)) {
            throw new AccessDeniedException("No tienes permiso para modificar este registro");
        }
        return actividadDiariaRepositoryPort.update(id, actividad);
    }

    public void deleteIfOwner(Integer id, String usuarioId) {
        ActividadDiaria existing = actividadDiariaRepositoryPort.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Actividad diaria no encontrada"));
        if (!existing.getUsuarioId().equals(usuarioId)) {
            throw new AccessDeniedException("No tienes permiso para eliminar este registro");
        }
        actividadDiariaRepositoryPort.delete(id);
    }
}
