package com.gymapp.modules.analisisNutricional.infrastructure.output.adapter;

import com.gymapp.modules.analisisNutricional.domain.model.AnalisisNutricional;
import com.gymapp.modules.analisisNutricional.domain.outport.AnalisisNutricionalRepositoryPort;
import com.gymapp.modules.analisisNutricional.infrastructure.mapper.AnalisisNutricionalMapper;
import com.gymapp.modules.analisisNutricional.infrastructure.output.jpa.AnalisisNutricionalJpaEntity;
import com.gymapp.modules.analisisNutricional.infrastructure.output.jpa.AnalisisNutricionalJpaRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class AnalisisNutricionalPersistenceAdapter implements AnalisisNutricionalRepositoryPort {

    private final AnalisisNutricionalJpaRepository repository;
    private final AnalisisNutricionalMapper mapper;

    @Override
    public List<AnalisisNutricional> findByUsuarioIdOrderByFechaCreacionDesc(String usuarioId) {
        return repository.findByUsuarioIdOrderByFechaCreacionDesc(usuarioId).stream()
                .map(mapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public Optional<AnalisisNutricional> findById(Integer id) {
        return repository.findById(id).map(mapper::toDomain);
    }

    @Override
    public AnalisisNutricional save(AnalisisNutricional analisis) {
        AnalisisNutricionalJpaEntity entity = mapper.toJpaEntity(analisis);
        return mapper.toDomain(repository.save(entity));
    }

    @Override
    public void delete(Integer id) {
        repository.deleteById(id);
    }

    @Override
    public long countByUsuarioIdSince(String usuarioId, LocalDateTime desde) {
        return repository.countByUsuarioIdAndFechaCreacionAfter(usuarioId, desde);
    }
}
