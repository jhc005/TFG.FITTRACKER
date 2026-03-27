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

    @PostMapping("/vincularse")
    public ResponseEntity<UsuarioEntrenadorResponse> vincularse(
            @Valid @RequestBody VincularseRequest request,
            Authentication authentication) {
        UsuarioEntrenador vinculo = usuarioEntrenadorService.vincular(authentication.getName(), request.getCodigoAcceso());
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(vinculo));
    }

    @GetMapping("/mi-entrenador")
    public ResponseEntity<UsuarioEntrenadorResponse> getMiEntrenador(Authentication authentication) {
        return usuarioEntrenadorService.findByUsuarioId(authentication.getName())
                .map(this::toResponse)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> desvincular(@PathVariable Integer id, Authentication authentication) {
        usuarioEntrenadorService.desvincularIfOwner(id, authentication.getName());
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
