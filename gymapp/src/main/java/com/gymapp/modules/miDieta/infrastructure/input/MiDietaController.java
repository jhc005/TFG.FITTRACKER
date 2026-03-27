package com.gymapp.modules.miDieta.infrastructure.input;

import com.gymapp.modules.miDieta.application.MiDietaService;
import com.gymapp.modules.miDieta.application.dto.MiDietaRequest;
import com.gymapp.modules.miDieta.application.dto.MiDietaResponse;
import com.gymapp.modules.miDieta.infrastructure.mapper.MiDietaMapper;
import com.gymapp.modules.miDieta.domain.model.MiDieta;
import com.gymapp.modules.receta.application.RecetaService;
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
@RequestMapping("/api/mi-dieta")
@RequiredArgsConstructor
public class MiDietaController {

    private final MiDietaService miDietaService;
    private final MiDietaMapper miDietaMapper;
    private final RecetaService recetaService;
    private final UsuarioEntrenadorService usuarioEntrenadorService;

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<MiDietaResponse>> findByUsuarioId(@PathVariable String usuarioId) {
        List<MiDietaResponse> response = miDietaService.findByUsuarioId(usuarioId)
                .stream().map(miDietaMapper::toResponse).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<MiDietaResponse> save(@Valid @RequestBody MiDietaRequest request,
                                                Authentication authentication) {
        String usuarioId = authentication.getName();

        // Verificar que la receta pertenece al entrenador vinculado a este usuario
        String entrenadorVinculado = usuarioEntrenadorService.findByUsuarioId(usuarioId)
                .map(v -> v.getEntrenadorId())
                .orElse(null);

        if (entrenadorVinculado == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        boolean recetaEsDelEntrenador = recetaService.findById(request.getRecetaId())
                .map(r -> entrenadorVinculado.equals(r.getEntrenadorId()))
                .orElse(false);

        if (!recetaEsDelEntrenador) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        MiDieta domain = miDietaMapper.toDomain(request);
        MiDieta saved = miDietaService.save(domain);
        return ResponseEntity.status(HttpStatus.CREATED).body(miDietaMapper.toResponse(saved));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id, Authentication authentication) {
        boolean esPropio = miDietaService.findById(id)
                .map(d -> d.getUsuarioId().equals(authentication.getName()))
                .orElse(false);
        if (!esPropio) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        miDietaService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
