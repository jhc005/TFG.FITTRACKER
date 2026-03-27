package com.gymapp.modules.documentoEntrenador.application;

import com.gymapp.modules.documentoEntrenador.domain.model.DocumentoEntrenador;
import com.gymapp.modules.documentoEntrenador.domain.outport.DocumentoEntrenadorRepositoryPort;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class DocumentoEntrenadorService {

    private final DocumentoEntrenadorRepositoryPort documentoRepositoryPort;

    public List<DocumentoEntrenador> findByEntrenadorId(String entrenadorId) {
        return documentoRepositoryPort.findByEntrenadorId(entrenadorId);
    }

    public DocumentoEntrenador saveForEntrenador(DocumentoEntrenador documento, String entrenadorId) {
        documento.setEntrenadorId(entrenadorId);
        return documentoRepositoryPort.save(documento);
    }

    public void deleteIfOwner(Integer id, String entrenadorId) {
        DocumentoEntrenador existing = documentoRepositoryPort.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Documento no encontrado"));
        if (!existing.getEntrenadorId().equals(entrenadorId)) {
            throw new AccessDeniedException("No tienes permiso para eliminar este documento");
        }
        documentoRepositoryPort.delete(id);
    }
}
