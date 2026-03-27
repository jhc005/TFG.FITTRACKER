package com.gymapp.modules.ejercicio.infrastructure.input;

import com.gymapp.modules.ejercicio.application.EjercicioService;
import com.gymapp.modules.ejercicio.application.dto.EjercicioRequest;
import com.gymapp.modules.ejercicio.application.dto.EjercicioResponse;
import com.gymapp.modules.ejercicio.infrastructure.mapper.EjercicioMapper;
import com.gymapp.modules.ejercicio.domain.model.Ejercicio;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/ejercicios")
@RequiredArgsConstructor
public class EjercicioController {

    private final EjercicioService ejercicioService;
    private final EjercicioMapper ejercicioMapper;

    @GetMapping("/mis-ejercicios")
    public ResponseEntity<List<EjercicioResponse>> findMisEjercicios(Authentication authentication) {
        List<EjercicioResponse> response = ejercicioService.findByEntrenadorId(authentication.getName())
                .stream().map(ejercicioMapper::toResponse).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/entrenador/{entrenadorId}")
    public ResponseEntity<List<EjercicioResponse>> findByEntrenador(@PathVariable String entrenadorId,
                                                                     Authentication authentication) {
        boolean esEntrenador = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ENTRENADOR"));
        List<EjercicioResponse> response = ejercicioService
                .findByEntrenadorIdForRequester(entrenadorId, authentication.getName(), esEntrenador)
                .stream().map(ejercicioMapper::toResponse).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<EjercicioResponse> findById(@PathVariable Integer id) {
        return ejercicioService.findById(id)
                .map(ejercicioMapper::toResponse)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<EjercicioResponse> save(@Valid @RequestBody EjercicioRequest request,
                                                   Authentication authentication) {
        Ejercicio domain = ejercicioMapper.toDomain(request);
        domain.setEntrenadorId(authentication.getName());
        Ejercicio saved = ejercicioService.save(domain);
        return ResponseEntity.status(HttpStatus.CREATED).body(ejercicioMapper.toResponse(saved));
    }

    @PutMapping("/{id}")
    public ResponseEntity<EjercicioResponse> update(@PathVariable Integer id,
                                                     @Valid @RequestBody EjercicioRequest request,
                                                     Authentication authentication) {
        Ejercicio domain = ejercicioMapper.toDomain(request);
        Ejercicio updated = ejercicioService.updateIfOwner(id, domain, authentication.getName());
        return ResponseEntity.ok(ejercicioMapper.toResponse(updated));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id, Authentication authentication) {
        ejercicioService.deleteIfOwner(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
