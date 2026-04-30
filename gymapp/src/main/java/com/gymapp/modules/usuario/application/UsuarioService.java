package com.gymapp.modules.usuario.application;

import com.gymapp.modules.enums.SexoUsuario;
import com.gymapp.modules.usuario.application.dto.UsuarioRequest;
import com.gymapp.modules.usuario.application.dto.UsuarioResponse;
import com.gymapp.modules.usuario.domain.model.Usuario;
import com.gymapp.modules.usuario.domain.outport.UsuarioRepositoryPort;
import com.gymapp.modules.usuario.infrastructure.mapper.UsuarioMapper;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepositoryPort usuarioRepositoryPort;
    private final UsuarioMapper usuarioMapper;

    public List<UsuarioResponse> findAll() {
        return usuarioRepositoryPort.findAll()
                .stream()
                .map(usuarioMapper::toResponse)
                .toList();
    }

    public UsuarioResponse findById(String id) {
        Usuario usuario = usuarioRepositoryPort.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado con id: " + id));

        return usuarioMapper.toResponse(usuario);
    }

    public UsuarioResponse save(UsuarioRequest request) {
        Usuario domain = usuarioMapper.toDomain(request);
        Usuario saved = usuarioRepositoryPort.save(domain);
        return usuarioMapper.toResponse(saved);
    }

    public UsuarioResponse update(String id, UsuarioRequest request) {
        Usuario existing = usuarioRepositoryPort.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado con id: " + id));

        // Solo se aplican los campos editables por el usuario
        if (request.getNombre() != null && !request.getNombre().isBlank()) existing.setNombre(request.getNombre());
        if (request.getPeso() != null)             existing.setPeso(request.getPeso());
        if (request.getAltura() != null)           existing.setAltura(request.getAltura());
        if (request.getEdad() != null)             existing.setEdad(request.getEdad());
        if (request.getSexo() != null)             existing.setSexo(request.getSexo());
        if (request.getActividadDiaria() != null)  existing.setActividadDiaria(request.getActividadDiaria());
        if (request.getObjetivo() != null)         existing.setObjetivo(request.getObjetivo());
        existing.setFotoUrl(request.getFotoUrl());

        // Recalcular calorías objetivo automáticamente
        if (existing.getPeso() != null && existing.getAltura() != null &&
                existing.getEdad() != null && existing.getSexo() != null &&
                existing.getActividadDiaria() != null && existing.getObjetivo() != null) {
            existing.setCaloriasObjetivo(calcularCalorias(existing));
        }

        Usuario updated = usuarioRepositoryPort.update(id, existing);
        return usuarioMapper.toResponse(updated);
    }

    public void delete(String id) {
        usuarioRepositoryPort.delete(id);
    }

    private int calcularCalorias(Usuario u) {
        double bmr = (u.getSexo() == SexoUsuario.masculino)
                ? 88.36 + (13.4 * u.getPeso()) + (4.8 * u.getAltura()) - (5.7 * u.getEdad())
                : 447.6 + (9.25 * u.getPeso()) + (3.1 * u.getAltura()) - (4.3 * u.getEdad());

        double factor = switch (u.getActividadDiaria()) {
            case sedentario  -> 1.2;
            case ligero      -> 1.375;
            case moderado    -> 1.55;
            case activo      -> 1.725;
            case muy_activo  -> 1.9;
        };

        int ajuste = switch (u.getObjetivo()) {
            case definicion -> -300;
            case volumen    ->  300;
        };

        return (int) Math.round(bmr * factor) + ajuste;
    }
}