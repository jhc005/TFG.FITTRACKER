package com.gymapp.modules.entrenador.infrastructure.input;

import com.gymapp.modules.entrenador.application.EntrenadorService;
import com.gymapp.modules.entrenador.application.dto.EntrenadorRequest;
import com.gymapp.modules.entrenador.application.dto.EntrenadorResponse;
import com.gymapp.modules.entrenador.domain.model.Entrenador;
import com.gymapp.modules.entrenador.infrastructure.mapper.EntrenadorMapper;
import com.gymapp.modules.registroEntrenamiento.application.RegistroEntrenamientoService;
import com.gymapp.modules.registroEntrenamiento.application.dto.RegistroEntrenamientoResponse;
import com.gymapp.modules.registroEntrenamiento.infrastructure.mapper.RegistroEntrenamientoMapper;
import com.gymapp.modules.usuarioEntrenador.application.UsuarioEntrenadorService;
import com.gymapp.modules.usuarioEntrenador.application.dto.UsuarioEntrenadorResponse;
import com.gymapp.modules.usuarioEntrenador.domain.model.UsuarioEntrenador;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/entrenadores")
@RequiredArgsConstructor
public class EntrenadorController {

    private final EntrenadorService entrenadorService;
    private final EntrenadorMapper entrenadorMapper;
    private final UsuarioEntrenadorService usuarioEntrenadorService;
    private final RegistroEntrenamientoService registroEntrenamientoService;
    private final RegistroEntrenamientoMapper registroEntrenamientoMapper;

    // Registro de nuevo entrenador (queda en estado pendiente)
    @PostMapping
    public ResponseEntity<EntrenadorResponse> registrar(@Valid @RequestBody EntrenadorRequest request) {
        Entrenador domain = entrenadorMapper.toDomain(request);
        Entrenador saved = entrenadorService.save(domain);
        return ResponseEntity.status(HttpStatus.CREATED).body(entrenadorMapper.toResponse(saved));
    }

    @GetMapping("/{id}")
    public ResponseEntity<EntrenadorResponse> findById(@PathVariable String id) {
        return entrenadorService.findById(id)
                .map(entrenadorMapper::toResponse)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Entrenador: lista sus usuarios vinculados
    @GetMapping("/mis-usuarios")
    public ResponseEntity<List<UsuarioEntrenadorResponse>> getMisUsuarios(Authentication authentication) {
        List<UsuarioEntrenadorResponse> response = usuarioEntrenadorService
                .findByEntrenadorId(authentication.getName())
                .stream()
                .map(this::toVinculoResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    // Entrenador: ve los registros de entrenamiento de uno de sus usuarios
    @GetMapping("/mis-usuarios/{usuarioId}/registros")
    public ResponseEntity<List<RegistroEntrenamientoResponse>> getRegistrosDeUsuario(
            @PathVariable String usuarioId,
            Authentication authentication) {

        // Verificamos que ese usuario pertenece a este entrenador
        String entrenadorId = authentication.getName();
        boolean esUsuarioVinculado = usuarioEntrenadorService.findByEntrenadorId(entrenadorId)
                .stream().anyMatch(v -> v.getUsuarioId().equals(usuarioId));

        if (!esUsuarioVinculado) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        List<RegistroEntrenamientoResponse> response = registroEntrenamientoService
                .findByUsuarioId(usuarioId)
                .stream()
                .map(registroEntrenamientoMapper::toResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    private UsuarioEntrenadorResponse toVinculoResponse(UsuarioEntrenador v) {
        return UsuarioEntrenadorResponse.builder()
                .id(v.getId())
                .usuarioId(v.getUsuarioId())
                .entrenadorId(v.getEntrenadorId())
                .fechaVinculacion(v.getFechaVinculacion())
                .build();
    }
}
