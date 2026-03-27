package com.gymapp.modules.rutina.infrastructure.input;

import com.gymapp.modules.rutina.application.RutinaService;
import com.gymapp.modules.rutina.application.dto.RutinaRequest;
import com.gymapp.modules.rutina.application.dto.RutinaResponse;
import com.gymapp.modules.rutina.domain.model.Rutina;
import com.gymapp.modules.rutina.infrastructure.mapper.RutinaMapper;
import com.gymapp.modules.usuarioEntrenador.application.UsuarioEntrenadorService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/rutinas")
@RequiredArgsConstructor
public class RutinaController {

    private final RutinaService rutinaService;
    private final RutinaMapper rutinaMapper;
    private final UsuarioEntrenadorService usuarioEntrenadorService;

    @GetMapping("/{id}")
    public ResponseEntity<RutinaResponse> findById(@PathVariable Integer id) {
        return rutinaService.findById(id)
                .map(rutinaMapper::toResponse)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Entrenador: lista sus propias rutinas
    @GetMapping("/mis-rutinas")
    public ResponseEntity<List<RutinaResponse>> findMisRutinas(Authentication authentication) {
        List<RutinaResponse> response = rutinaService.findByEntrenadorId(authentication.getName())
                .stream().map(rutinaMapper::toResponse).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    // Usuario/Entrenador: rutinas de un entrenador — verifica vínculo si es usuario
    @GetMapping("/entrenador/{entrenadorId}")
    public ResponseEntity<List<RutinaResponse>> findByEntrenador(@PathVariable String entrenadorId,
                                                                  Authentication authentication) {
        if (!puedeVerContenido(entrenadorId, authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        List<RutinaResponse> response = rutinaService.findByEntrenadorId(entrenadorId)
                .stream().map(rutinaMapper::toResponse).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<RutinaResponse> save(@Valid @RequestBody RutinaRequest request,
                                               Authentication authentication) {
        Rutina domain = rutinaMapper.toDomain(request);
        domain.setCreadoPor(authentication.getName());
        Rutina saved = rutinaService.save(domain);
        return ResponseEntity.status(HttpStatus.CREATED).body(rutinaMapper.toResponse(saved));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RutinaResponse> update(@PathVariable Integer id,
                                                 @Valid @RequestBody RutinaRequest request,
                                                 Authentication authentication) {
        boolean esPropio = rutinaService.findById(id)
                .map(r -> r.getCreadoPor().equals(authentication.getName()))
                .orElse(false);
        if (!esPropio) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        Rutina domain = rutinaMapper.toDomain(request);
        domain.setCreadoPor(authentication.getName());
        Rutina updated = rutinaService.update(id, domain);
        return ResponseEntity.ok(rutinaMapper.toResponse(updated));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id, Authentication authentication) {
        boolean esPropio = rutinaService.findById(id)
                .map(r -> r.getCreadoPor().equals(authentication.getName()))
                .orElse(false);
        if (!esPropio) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        rutinaService.delete(id);
        return ResponseEntity.noContent().build();
    }

    private boolean puedeVerContenido(String entrenadorId, Authentication authentication) {
        boolean esEntrenador = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ENTRENADOR"));
        if (esEntrenador) {
            return authentication.getName().equals(entrenadorId);
        }
        return usuarioEntrenadorService.findByUsuarioId(authentication.getName())
                .map(v -> v.getEntrenadorId().equals(entrenadorId))
                .orElse(false);
    }
}
