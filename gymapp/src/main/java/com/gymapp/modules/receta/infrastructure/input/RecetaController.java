package com.gymapp.modules.receta.infrastructure.input;

import com.gymapp.modules.enums.ObjetivoReceta;
import com.gymapp.modules.receta.application.RecetaService;
import com.gymapp.modules.receta.application.dto.RecetaRequest;
import com.gymapp.modules.receta.application.dto.RecetaResponse;
import com.gymapp.modules.receta.infrastructure.mapper.RecetaMapper;
import com.gymapp.modules.receta.domain.model.Receta;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/recetas")
@RequiredArgsConstructor
public class RecetaController {

    private final RecetaService recetaService;
    private final RecetaMapper recetaMapper;

    @GetMapping("/mis-recetas")
    public ResponseEntity<List<RecetaResponse>> findMisRecetas(Authentication authentication) {
        List<RecetaResponse> response = recetaService.findByEntrenadorId(authentication.getName())
                .stream().map(recetaMapper::toResponse).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/entrenador/{entrenadorId}")
    public ResponseEntity<List<RecetaResponse>> findByEntrenador(@PathVariable String entrenadorId,
                                                                  Authentication authentication) {
        boolean esEntrenador = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ENTRENADOR"));
        List<RecetaResponse> response = recetaService
                .findByEntrenadorIdForRequester(entrenadorId, authentication.getName(), esEntrenador)
                .stream().map(recetaMapper::toResponse).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<RecetaResponse> findById(@PathVariable Integer id) {
        return recetaService.findById(id)
                .map(recetaMapper::toResponse)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/objetivo/{objetivo}")
    public ResponseEntity<List<RecetaResponse>> findByObjetivo(@PathVariable ObjetivoReceta objetivo) {
        List<RecetaResponse> response = recetaService.findByObjetivo(objetivo)
                .stream().map(recetaMapper::toResponse).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<RecetaResponse> save(@Valid @RequestBody RecetaRequest request,
                                               Authentication authentication) {
        Receta domain = recetaMapper.toDomain(request);
        domain.setEntrenadorId(authentication.getName());
        Receta saved = recetaService.save(domain);
        return ResponseEntity.status(HttpStatus.CREATED).body(recetaMapper.toResponse(saved));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RecetaResponse> update(@PathVariable Integer id,
                                                 @Valid @RequestBody RecetaRequest request,
                                                 Authentication authentication) {
        Receta domain = recetaMapper.toDomain(request);
        Receta updated = recetaService.updateIfOwner(id, domain, authentication.getName());
        return ResponseEntity.ok(recetaMapper.toResponse(updated));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id, Authentication authentication) {
        recetaService.deleteIfOwner(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
