package com.gymapp.modules.auth;

import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.UserRecord;
import com.gymapp.modules.entrenador.domain.outport.EntrenadorRepositoryPort;
import com.gymapp.modules.enums.EstadoEntrenador;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final EntrenadorRepositoryPort entrenadorRepositoryPort;

    /**
     * Verifica si un email pertenece a un entrenador con estado activo.
     * Público — no requiere token.
     * Respuestas:
     *   200  → entrenador activo, puede recibir email de recuperación
     *   403  → existe en la tabla entrenadores pero no está activo
     *   404  → no existe en Firebase o no está en la tabla de entrenadores
     */
    @PostMapping("/verificar-entrenador")
    public ResponseEntity<Void> verificarEntrenador(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().build();
        }

        UserRecord userRecord;
        try {
            userRecord = FirebaseAuth.getInstance().getUserByEmail(email.trim());
        } catch (FirebaseAuthException e) {
            return ResponseEntity.notFound().build();
        }

        var optEntrenador = entrenadorRepositoryPort.findById(userRecord.getUid());
        if (optEntrenador.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return optEntrenador.get().getEstado() == EstadoEntrenador.activo
                ? ResponseEntity.ok().build()
                : ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    }
}
