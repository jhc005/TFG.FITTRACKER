package com.gymapp.modules.documentoEntrenador.domain.outport;

import com.gymapp.modules.documentoEntrenador.domain.model.DocumentoEntrenador;

import java.util.List;
import java.util.Optional;

public interface DocumentoEntrenadorRepositoryPort {
    Optional<DocumentoEntrenador> findById(Integer id);
    List<DocumentoEntrenador> findByEntrenadorId(String entrenadorId);
    DocumentoEntrenador save(DocumentoEntrenador documento);
    void delete(Integer id);
}
