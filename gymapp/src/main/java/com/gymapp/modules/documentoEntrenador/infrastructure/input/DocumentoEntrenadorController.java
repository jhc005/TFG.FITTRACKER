package com.gymapp.modules.documentoEntrenador.infrastructure.input;

import com.gymapp.modules.documentoEntrenador.application.DocumentoEntrenadorService;
import com.gymapp.modules.documentoEntrenador.application.dto.DocumentoEntrenadorRequest;
import com.gymapp.modules.documentoEntrenador.application.dto.DocumentoEntrenadorResponse;
import com.gymapp.modules.documentoEntrenador.domain.model.DocumentoEntrenador;
import com.gymapp.modules.documentoEntrenador.infrastructure.mapper.DocumentoEntrenadorMapper;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/documentos-entrenador")
@RequiredArgsConstructor
public class DocumentoEntrenadorController {

    private final DocumentoEntrenadorService documentoEntrenadorService;
    private final DocumentoEntrenadorMapper documentoEntrenadorMapper;

    // Entrenador: lista sus propios documentos
    @GetMapping("/mis-documentos")
    public ResponseEntity<List<DocumentoEntrenadorResponse>> findMisDocumentos(Authentication authentication) {
        List<DocumentoEntrenadorResponse> response = documentoEntrenadorService
                .findByEntrenadorId(authentication.getName())
                .stream().map(documentoEntrenadorMapper::toResponse).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    // Entrenador: sube un nuevo documento
    @PostMapping
    public ResponseEntity<DocumentoEntrenadorResponse> save(@Valid @RequestBody DocumentoEntrenadorRequest request,
                                                            Authentication authentication) {
        DocumentoEntrenador domain = documentoEntrenadorMapper.toDomain(request);
        DocumentoEntrenador saved = documentoEntrenadorService.saveForEntrenador(domain, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(documentoEntrenadorMapper.toResponse(saved));
    }

    // Entrenador: elimina uno de sus documentos
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id, Authentication authentication) {
        documentoEntrenadorService.deleteIfOwner(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
