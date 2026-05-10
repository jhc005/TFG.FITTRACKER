package com.gymapp.modules.analisisNutricional.infrastructure.input;

import com.gymapp.modules.analisisNutricional.application.AnalisisNutricionalService;
import com.gymapp.modules.analisisNutricional.application.dto.AnalisisNutricionalResponse;
import com.gymapp.modules.analisisNutricional.domain.model.AnalisisNutricional;
import com.gymapp.modules.analisisNutricional.infrastructure.mapper.AnalisisNutricionalMapper;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/analisis-nutricional")
@RequiredArgsConstructor
public class AnalisisNutricionalController {

    private final AnalisisNutricionalService service;
    private final AnalisisNutricionalMapper mapper;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AnalisisNutricionalResponse> analizar(
            @RequestParam("imagen") MultipartFile imagen,
            @RequestParam(value = "mensaje", required = false) String mensaje,
            Authentication authentication) {

        AnalisisNutricional saved = service.analizar(imagen, mensaje, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(mapper.toResponse(saved));
    }

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<AnalisisNutricionalResponse>> historial(
            @PathVariable String usuarioId,
            Authentication authentication) {

        if (!authentication.getName().equals(usuarioId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        List<AnalisisNutricionalResponse> response = service.historial(usuarioId).stream()
                .map(mapper::toResponse)
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Integer id,
            Authentication authentication) {

        service.deleteIfOwner(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
