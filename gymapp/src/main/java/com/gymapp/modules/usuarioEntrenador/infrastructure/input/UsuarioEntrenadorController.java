package com.gymapp.modules.usuarioEntrenador.infrastructure.input;

import com.gymapp.modules.usuarioEntrenador.application.UsuarioEntrenadorService;
import com.gymapp.modules.usuarioEntrenador.application.dto.UsuarioEntrenadorResponse;
import com.gymapp.modules.usuarioEntrenador.application.dto.VincularseRequest;
import com.gymapp.modules.usuarioEntrenador.domain.model.UsuarioEntrenador;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/vinculacion")
@RequiredArgsConstructor
public class UsuarioEntrenadorController {

    private final UsuarioEntrenadorService usuarioEntrenadorService;

    // Usuario se vincula a su entrenador mediante el código
    @PostMapping("/vincularse")
    public ResponseEntity<UsuarioEntrenadorResponse> vincularse(
            @Valid @RequestBody VincularseRequest request,
            Authentication authentication) {
        String usuarioId = authentication.getName();
        UsuarioEntrenador vinculo = usuarioEntrenadorService.vincular(usuarioId, request.getCodigoAcceso());
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(vinculo));
    }

    // Usuario consulta con qué entrenador está vinculado
    @GetMapping("/mi-entrenador")
    public ResponseEntity<UsuarioEntrenadorResponse> getMiEntrenador(Authentication authentication) {
        return usuarioEntrenadorService.findByUsuarioId(authentication.getName())
                .map(this::toResponse)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Usuario se desvincula de su entrenador
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> desvincular(@PathVariable Integer id, Authentication authentication) {
        boolean esPropio = usuarioEntrenadorService.findById(id)
                .map(v -> v.getUsuarioId().equals(authentication.getName()))
                .orElse(false);
        if (!esPropio) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        usuarioEntrenadorService.desvincular(id);
        return ResponseEntity.noContent().build();
    }

    private UsuarioEntrenadorResponse toResponse(UsuarioEntrenador domain) {
        return UsuarioEntrenadorResponse.builder()
                .id(domain.getId())
                .usuarioId(domain.getUsuarioId())
                .entrenadorId(domain.getEntrenadorId())
                .fechaVinculacion(domain.getFechaVinculacion())
                .build();
    }
}
