package com.gymapp.modules.receta.infrastructure.output.adapter;

import com.gymapp.modules.enums.ObjetivoReceta;
import com.gymapp.modules.receta.domain.model.Receta;
import com.gymapp.modules.receta.domain.outport.RecetaRepositoryPort;
import com.gymapp.modules.receta.infrastructure.mapper.RecetaMapper;
import com.gymapp.modules.receta.infrastructure.output.jpa.RecetaJpaEntity;
import com.gymapp.modules.receta.infrastructure.output.jpa.RecetaJpaRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class RecetaPersistenceAdapter implements RecetaRepositoryPort {

    private final RecetaJpaRepository repository;
    private final RecetaMapper mapper;

    @Override
    public Optional<Receta> findById(Integer id) {
        return repository.findById(id).map(mapper::toDomain);
    }

    @Override
    public List<Receta> findAll() {
        return repository.findAll().stream()
                .map(mapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public List<Receta> findByObjetivo(ObjetivoReceta objetivo) {
        return repository.findByObjetivoApto(objetivo).stream()
                .map(mapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public List<Receta> findByEntrenadorId(String entrenadorId) {
        return repository.findByEntrenadorId(entrenadorId).stream()
                .map(mapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public Receta save(Receta receta) {
        RecetaJpaEntity entity = mapper.toJpaEntity(receta);
        return mapper.toDomain(repository.save(entity));
    }

    @Override
    public Receta update(Integer id, Receta receta) {
        if (!repository.existsById(id)) throw new NoSuchElementException("Receta no encontrada con id: " + id);
        receta.setId(id);
        RecetaJpaEntity entity = mapper.toJpaEntity(receta);
        return mapper.toDomain(repository.save(entity));
    }

    @Override
    public void delete(Integer id) {
        repository.deleteById(id);
    }
}
