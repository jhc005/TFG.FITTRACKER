package com.gymapp.modules.rutinaEjercicio.infrastructure.input;

import com.gymapp.modules.rutinaEjercicio.application.RutinaEjercicioService;
import com.gymapp.modules.rutinaEjercicio.application.dto.RutinaEjercicioRequest;
import com.gymapp.modules.rutinaEjercicio.application.dto.RutinaEjercicioResponse;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rutina-ejercicios")
@RequiredArgsConstructor
public class RutinaEjercicioController {

    private final RutinaEjercicioService rutinaEjercicioService;

    @GetMapping("/rutina/{rutinaId}")
    public ResponseEntity<List<RutinaEjercicioResponse>> findByRutinaId(@PathVariable Integer rutinaId) {
        return ResponseEntity.ok(rutinaEjercicioService.findByRutinaId(rutinaId));
    }

    @PostMapping
    public ResponseEntity<RutinaEjercicioResponse> save(@Valid @RequestBody RutinaEjercicioRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(rutinaEjercicioService.save(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RutinaEjercicioResponse> update(
            @PathVariable Integer id,
            @Valid @RequestBody RutinaEjercicioRequest request) {

        return ResponseEntity.ok(rutinaEjercicioService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        rutinaEjercicioService.delete(id);
        return ResponseEntity.noContent().build();
    }
}