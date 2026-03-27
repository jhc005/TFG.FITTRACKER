package com.gymapp.modules.documentoEntrenador.infrastructure.output.adapter;

import com.gymapp.modules.documentoEntrenador.domain.model.DocumentoEntrenador;
import com.gymapp.modules.documentoEntrenador.domain.outport.DocumentoEntrenadorRepositoryPort;
import com.gymapp.modules.documentoEntrenador.infrastructure.mapper.DocumentoEntrenadorMapper;
import com.gymapp.modules.documentoEntrenador.infrastructure.output.jpa.DocumentoEntrenadorJpaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class DocumentoEntrenadorPersistenceAdapter implements DocumentoEntrenadorRepositoryPort {

    private final DocumentoEntrenadorJpaRepository repository;
    private final DocumentoEntrenadorMapper mapper;

    @Override
    public Optional<DocumentoEntrenador> findById(Integer id) {
        return repository.findById(id).map(mapper::toDomain);
    }

    @Override
    public List<DocumentoEntrenador> findByEntrenadorId(String entrenadorId) {
        return repository.findByEntrenadorId(entrenadorId).stream()
                .map(mapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public DocumentoEntrenador save(DocumentoEntrenador documento) {
        return mapper.toDomain(repository.save(mapper.toJpaEntity(documento)));
    }

    @Override
    public void delete(Integer id) {
        repository.deleteById(id);
    }
}
