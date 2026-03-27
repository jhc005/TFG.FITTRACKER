package com.gymapp.modules.registroEntrenamiento.application;

import com.gymapp.modules.registroEntrenamiento.domain.model.RegistroEntrenamiento;
import com.gymapp.modules.registroEntrenamiento.domain.output.RegistroEntrenamientoRepositoryPort;
import com.gymapp.modules.usuarioEntrenador.application.UsuarioEntrenadorService;

import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class RegistroEntrenamientoService {

    private final RegistroEntrenamientoRepositoryPort registroEntrenamientoRepositoryPort;
    private final UsuarioEntrenadorService usuarioEntrenadorService;

    public Optional<RegistroEntrenamiento> findById(Integer id) {
        return registroEntrenamientoRepositoryPort.findById(id);
    }

    public List<RegistroEntrenamiento> findByUsuarioId(String usuarioId) {
        return registroEntrenamientoRepositoryPort.findByUsuarioId(usuarioId);
    }

    public List<RegistroEntrenamiento> findByUsuarioIdForEntrenador(String usuarioId, String entrenadorId) {
        boolean esUsuarioVinculado = usuarioEntrenadorService.findByEntrenadorId(entrenadorId)
                .stream().anyMatch(v -> v.getUsuarioId().equals(usuarioId));
        if (!esUsuarioVinculado) {
            throw new AccessDeniedException("Este usuario no está vinculado a tu cuenta");
        }
        return registroEntrenamientoRepositoryPort.findByUsuarioId(usuarioId);
    }

    public List<RegistroEntrenamiento> findByUsuarioIdAndEjercicioId(String usuarioId, Integer ejercicioId) {
        return registroEntrenamientoRepositoryPort.findByUsuarioIdAndEjercicioId(usuarioId, ejercicioId);
    }

    public RegistroEntrenamiento saveForUser(RegistroEntrenamiento registro, String usuarioId) {
        registro.setUsuarioId(usuarioId);
        return registroEntrenamientoRepositoryPort.save(registro);
    }

    public void deleteIfOwner(Integer id, String usuarioId) {
        RegistroEntrenamiento existing = registroEntrenamientoRepositoryPort.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Registro no encontrado"));
        if (!existing.getUsuarioId().equals(usuarioId)) {
            throw new AccessDeniedException("No tienes permiso para eliminar este registro");
        }
        registroEntrenamientoRepositoryPort.delete(id);
    }
}
