package com.gymapp.modules.usuarioEntrenador.application;

import com.gymapp.modules.entrenador.application.EntrenadorService;
import com.gymapp.modules.entrenador.domain.model.Entrenador;
import com.gymapp.modules.enums.EstadoEntrenador;
import com.gymapp.modules.usuarioEntrenador.domain.model.UsuarioEntrenador;
import com.gymapp.modules.usuarioEntrenador.domain.outport.UsuarioEntrenadorRepositoryPort;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UsuarioEntrenadorService {

    private final UsuarioEntrenadorRepositoryPort repositoryPort;
    private final EntrenadorService entrenadorService;

    public Optional<UsuarioEntrenador> findById(Integer id) {
        return repositoryPort.findById(id);
    }

    public UsuarioEntrenador vincular(String usuarioId, String codigoAcceso) {
        Entrenador entrenador = entrenadorService.findByCodigoAcceso(codigoAcceso)
                .orElseThrow(() -> new RuntimeException("Código de acceso inválido"));

        if (entrenador.getEstado() != EstadoEntrenador.activo) {
            throw new RuntimeException("El entrenador no está activo");
        }

        if (repositoryPort.existsByUsuarioId(usuarioId)) {
            throw new RuntimeException("El usuario ya está vinculado a un entrenador");
        }

        UsuarioEntrenador vinculo = UsuarioEntrenador.builder()
                .usuarioId(usuarioId)
                .entrenadorId(entrenador.getId())
                .build();

        return repositoryPort.save(vinculo);
    }

    public List<UsuarioEntrenador> findByEntrenadorId(String entrenadorId) {
        return repositoryPort.findByEntrenadorId(entrenadorId);
    }

    public Optional<UsuarioEntrenador> findByUsuarioId(String usuarioId) {
        return repositoryPort.findByUsuarioId(usuarioId);
    }

    public void desvincularIfOwner(Integer id, String usuarioId) {
        UsuarioEntrenador existing = repositoryPort.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Vínculo no encontrado"));
        if (!existing.getUsuarioId().equals(usuarioId)) {
            throw new AccessDeniedException("No tienes permiso para eliminar este vínculo");
        }
        repositoryPort.delete(id);
    }
}
