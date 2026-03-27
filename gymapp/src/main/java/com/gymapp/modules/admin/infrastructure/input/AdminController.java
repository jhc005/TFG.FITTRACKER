package com.gymapp.modules.admin.infrastructure.input;

import com.google.firebase.auth.FirebaseAuthException;
import com.gymapp.modules.admin.application.AdminService;
import com.gymapp.modules.admin.application.dto.EntrenadorDetalleResponse;
import com.gymapp.modules.entrenador.application.dto.EntrenadorResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    // Listado de todos los entrenadores (activos, pendientes y rechazados)
    @GetMapping("/entrenadores")
    public ResponseEntity<List<EntrenadorResponse>> findAllEntrenadores() {
        return ResponseEntity.ok(adminService.findAllEntrenadores());
    }

    // Listado solo de entrenadores pendientes de validación
    @GetMapping("/entrenadores/pendientes")
    public ResponseEntity<List<EntrenadorResponse>> findEntrenadoresPendientes() {
        return ResponseEntity.ok(adminService.findEntrenadoresPendientes());
    }

    // Detalle completo de un entrenador con sus documentos
    @GetMapping("/entrenadores/{id}")
    public ResponseEntity<EntrenadorDetalleResponse> findEntrenadorDetalle(@PathVariable String id) {
        return ResponseEntity.ok(adminService.findEntrenadorDetalle(id));
    }

    // Aprobar entrenador: activa su cuenta en Firebase y cambia estado a 'activo'
    @PutMapping("/entrenadores/{id}/aprobar")
    public ResponseEntity<EntrenadorResponse> aprobar(@PathVariable String id,
                                                      Authentication authentication) throws FirebaseAuthException {
        String adminId = authentication.getName();
        return ResponseEntity.ok(adminService.aprobarEntrenador(id, adminId));
    }

    // Rechazar entrenador: deshabilita su cuenta en Firebase y cambia estado a 'rechazado'
    @PutMapping("/entrenadores/{id}/rechazar")
    public ResponseEntity<EntrenadorResponse> rechazar(@PathVariable String id) throws FirebaseAuthException {
        return ResponseEntity.ok(adminService.rechazarEntrenador(id));
    }

    // Deshabilitar cuenta de entrenador ya activo
    @PutMapping("/entrenadores/{id}/deshabilitar")
    public ResponseEntity<Void> deshabilitar(@PathVariable String id) throws FirebaseAuthException {
        adminService.deshabilitarEntrenador(id);
        return ResponseEntity.noContent().build();
    }

    // Volver a habilitar cuenta de entrenador
    @PutMapping("/entrenadores/{id}/habilitar")
    public ResponseEntity<Void> habilitar(@PathVariable String id) throws FirebaseAuthException {
        adminService.habilitarEntrenador(id);
        return ResponseEntity.noContent().build();
    }
}
