package com.gymapp.modules.rutina.infrastructure.input;

import com.gymapp.modules.rutina.application.RutinaService;
import com.gymapp.modules.rutina.application.dto.RutinaRequest;
import com.gymapp.modules.rutina.application.dto.RutinaResponse;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rutinas")
@RequiredArgsConstructor
public class RutinaController {

    private final RutinaService rutinaService;

    @GetMapping("/{id}")
    public ResponseEntity<RutinaResponse> findById(@PathVariable Integer id) {
        return ResponseEntity.ok(rutinaService.findById(id));
    }

    @GetMapping("/mis-rutinas")
    public ResponseEntity<List<RutinaResponse>> findMisRutinas(Authentication authentication) {
        return ResponseEntity.ok(
                rutinaService.findMisRutinas(authentication.getName()));
    }

    @GetMapping("/entrenador/{entrenadorId}")
    public ResponseEntity<List<RutinaResponse>> findByEntrenador(
            @PathVariable String entrenadorId,
            Authentication authentication) {

        boolean esEntrenador = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ENTRENADOR"));

        return ResponseEntity.ok(
                rutinaService.findByEntrenadorForRequester(
                        entrenadorId,
                        authentication.getName(),
                        esEntrenador));
    }

    @PostMapping
    public ResponseEntity<RutinaResponse> save(
            @Valid @RequestBody RutinaRequest request,
            Authentication authentication) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(rutinaService.save(request, authentication.getName()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RutinaResponse> update(
            @PathVariable Integer id,
            @Valid @RequestBody RutinaRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                rutinaService.update(id, request, authentication.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Integer id,
            Authentication authentication) {

        rutinaService.delete(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}