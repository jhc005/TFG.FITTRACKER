package com.gymapp.modules.documentoEntrenador.application;

import com.gymapp.modules.documentoEntrenador.domain.model.DocumentoEntrenador;
import com.gymapp.modules.documentoEntrenador.domain.outport.DocumentoEntrenadorRepositoryPort;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DocumentoEntrenadorService {

    private final DocumentoEntrenadorRepositoryPort documentoRepositoryPort;

    public List<DocumentoEntrenador> findByEntrenadorId(String entrenadorId) {
        return documentoRepositoryPort.findByEntrenadorId(entrenadorId);
    }

    public DocumentoEntrenador save(DocumentoEntrenador documento) {
        return documentoRepositoryPort.save(documento);
    }

    public void delete(Integer id) {
        documentoRepositoryPort.delete(id);
    }
}
