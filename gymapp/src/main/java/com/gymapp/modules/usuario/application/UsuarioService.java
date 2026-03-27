package com.gymapp.modules.usuario.application;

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
        Usuario domain = usuarioMapper.toDomain(request);
        Usuario updated = usuarioRepositoryPort.update(id, domain);
        return usuarioMapper.toResponse(updated);
    }

    public void delete(String id) {
        usuarioRepositoryPort.delete(id);
    }
}