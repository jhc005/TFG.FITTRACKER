package com.gymapp.modules.documentoEntrenador.domain.outport;

import com.gymapp.modules.documentoEntrenador.domain.model.DocumentoEntrenador;

import java.util.List;

public interface DocumentoEntrenadorRepositoryPort {
    List<DocumentoEntrenador> findByEntrenadorId(String entrenadorId);
    DocumentoEntrenador save(DocumentoEntrenador documento);
    void delete(Integer id);
}
