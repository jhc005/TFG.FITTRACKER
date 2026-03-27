package com.gymapp.modules.usuarioEntrenador.infrastructure.output.adapter;

import com.gymapp.modules.usuarioEntrenador.domain.model.UsuarioEntrenador;
import com.gymapp.modules.usuarioEntrenador.domain.outport.UsuarioEntrenadorRepositoryPort;
import com.gymapp.modules.usuarioEntrenador.infrastructure.output.jpa.UsuarioEntrenadorJpaEntity;
import com.gymapp.modules.usuarioEntrenador.infrastructure.output.jpa.UsuarioEntrenadorJpaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class UsuarioEntrenadorPersistenceAdapter implements UsuarioEntrenadorRepositoryPort {

    private final UsuarioEntrenadorJpaRepository repository;

    @Override
    public Optional<UsuarioEntrenador> findById(Integer id) {
        return repository.findById(id).map(this::toDomain);
    }

    @Override
    public UsuarioEntrenador save(UsuarioEntrenador vinculo) {
        UsuarioEntrenadorJpaEntity entity = UsuarioEntrenadorJpaEntity.builder()
                .usuarioId(vinculo.getUsuarioId())
                .entrenadorId(vinculo.getEntrenadorId())
                .build();
        return toDomain(repository.save(entity));
    }

    @Override
    public List<UsuarioEntrenador> findByEntrenadorId(String entrenadorId) {
        return repository.findByEntrenadorId(entrenadorId).stream()
                .map(this::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public Optional<UsuarioEntrenador> findByUsuarioId(String usuarioId) {
        return repository.findByUsuarioId(usuarioId).map(this::toDomain);
    }

    @Override
    public boolean existsByUsuarioId(String usuarioId) {
        return repository.existsByUsuarioId(usuarioId);
    }

    @Override
    public void delete(Integer id) {
        repository.deleteById(id);
    }

    private UsuarioEntrenador toDomain(UsuarioEntrenadorJpaEntity entity) {
        return UsuarioEntrenador.builder()
                .id(entity.getId())
                .usuarioId(entity.getUsuarioId())
                .entrenadorId(entity.getEntrenadorId())
                .fechaVinculacion(entity.getFechaVinculacion())
                .build();
    }
}
