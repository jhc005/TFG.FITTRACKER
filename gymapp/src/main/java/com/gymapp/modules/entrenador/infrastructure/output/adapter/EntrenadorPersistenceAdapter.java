package com.gymapp.modules.entrenador.infrastructure.output.adapter;

import com.gymapp.modules.entrenador.domain.model.Entrenador;
import com.gymapp.modules.entrenador.domain.outport.EntrenadorRepositoryPort;
import com.gymapp.modules.entrenador.infrastructure.mapper.EntrenadorMapper;
import com.gymapp.modules.entrenador.infrastructure.output.jpa.EntrenadorJpaRepository;
import com.gymapp.modules.enums.EstadoEntrenador;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class EntrenadorPersistenceAdapter implements EntrenadorRepositoryPort {

    private final EntrenadorJpaRepository repository;
    private final EntrenadorMapper mapper;

    @Override
    public Optional<Entrenador> findById(String id) {
        return repository.findById(id).map(mapper::toDomain);
    }

    @Override
    public Optional<Entrenador> findByCodigoAcceso(String codigo) {
        return repository.findByCodigoAcceso(codigo).map(mapper::toDomain);
    }

    @Override
    public List<Entrenador> findAll() {
        return repository.findAll().stream()
                .map(mapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public List<Entrenador> findByEstado(EstadoEntrenador estado) {
        return repository.findByEstado(estado).stream()
                .map(mapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public Entrenador save(Entrenador entrenador) {
        return mapper.toDomain(repository.save(mapper.toJpaEntity(entrenador)));
    }

    @Override
    public Entrenador update(String id, Entrenador entrenador) {
        if (!repository.existsById(id)) throw new NoSuchElementException("Entrenador no encontrado con id: " + id);
        entrenador.setId(id);
        return mapper.toDomain(repository.save(mapper.toJpaEntity(entrenador)));
    }

    @Override
    public boolean existsById(String id) {
        return repository.existsById(id);
    }
}
