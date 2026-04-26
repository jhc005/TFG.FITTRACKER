package com.gymapp.modules.miDieta.infrastructure.input;

import com.gymapp.modules.miDieta.application.MiDietaService;
import com.gymapp.modules.miDieta.application.dto.MiDietaRequest;
import com.gymapp.modules.miDieta.application.dto.MiDietaResponse;
import com.gymapp.modules.miDieta.infrastructure.mapper.MiDietaMapper;
import com.gymapp.modules.miDieta.domain.model.MiDieta;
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
    private final UsuarioEntrenadorService usuarioEntrenadorService;

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<MiDietaResponse>> findByUsuarioId(
            @PathVariable String usuarioId,
            Authentication authentication) {

        String callerId = authentication.getName();
        boolean esElPropio = callerId.equals(usuarioId);
        boolean esEntrenadorVinculado = !esElPropio && esEntrenadorDe(callerId, usuarioId);

        if (!esElPropio && !esEntrenadorVinculado) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        List<MiDietaResponse> response = miDietaService.findByUsuarioId(usuarioId)
                .stream().map(miDietaMapper::toResponse).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<MiDietaResponse> save(@Valid @RequestBody MiDietaRequest request,
                                                Authentication authentication) {
        String callerId = authentication.getName();
        boolean esEntrenador = esEntrenadorDe(callerId, request.getUsuarioId());

        // Si es el entrenador vinculado, usa el usuarioId del body; si es el propio usuario, usa su ID
        String targetUsuarioId = esEntrenador ? request.getUsuarioId() : callerId;

        MiDieta domain = miDietaMapper.toDomain(request);
        MiDieta saved = miDietaService.saveForUser(domain, targetUsuarioId);
        return ResponseEntity.status(HttpStatus.CREATED).body(miDietaMapper.toResponse(saved));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id, Authentication authentication) {
        String callerId = authentication.getName();
        miDietaService.deleteIfOwnerOrEntrenador(id, callerId);
        return ResponseEntity.noContent().build();
    }

    private boolean esEntrenadorDe(String entrenadorId, String usuarioId) {
        return usuarioEntrenadorService.findByUsuarioId(usuarioId)
                .map(v -> v.getEntrenadorId().equals(entrenadorId))
                .orElse(false);
    }
}
