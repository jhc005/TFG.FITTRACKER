package com.gymapp.modules.admin.application;

import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.UserRecord;
import com.gymapp.modules.admin.application.dto.EntrenadorDetalleResponse;
import com.gymapp.modules.documentoEntrenador.application.DocumentoEntrenadorService;
import com.gymapp.modules.documentoEntrenador.application.dto.DocumentoEntrenadorResponse;
import com.gymapp.modules.documentoEntrenador.infrastructure.mapper.DocumentoEntrenadorMapper;
import com.gymapp.modules.entrenador.application.EntrenadorService;
import com.gymapp.modules.entrenador.application.dto.EntrenadorResponse;
import com.gymapp.modules.entrenador.domain.model.Entrenador;
import com.gymapp.modules.entrenador.infrastructure.mapper.EntrenadorMapper;
import com.gymapp.modules.enums.EstadoEntrenador;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final EntrenadorService entrenadorService;
    private final EntrenadorMapper entrenadorMapper;
    private final DocumentoEntrenadorService documentoService;
    private final DocumentoEntrenadorMapper documentoMapper;

    public List<EntrenadorResponse> findAllEntrenadores() {
        return entrenadorService.findAll().stream()
                .map(entrenadorMapper::toResponse)
                .collect(Collectors.toList());
    }

    public List<EntrenadorResponse> findEntrenadoresPendientes() {
        return entrenadorService.findByEstado(EstadoEntrenador.pendiente).stream()
                .map(entrenadorMapper::toResponse)
                .collect(Collectors.toList());
    }

    public EntrenadorDetalleResponse findEntrenadorDetalle(String entrenadorId) {
        Entrenador entrenador = entrenadorService.findById(entrenadorId)
                .orElseThrow(() -> new RuntimeException("Entrenador no encontrado"));

        List<DocumentoEntrenadorResponse> documentos = documentoService.findByEntrenadorId(entrenadorId).stream()
                .map(documentoMapper::toResponse)
                .collect(Collectors.toList());

        return EntrenadorDetalleResponse.builder()
                .id(entrenador.getId())
                .nombre(entrenador.getNombre())
                .fotoUrl(entrenador.getFotoUrl())
                .estado(entrenador.getEstado())
                .fechaSolicitud(entrenador.getFechaSolicitud())
                .fechaAprobacion(entrenador.getFechaAprobacion())
                .aprobadoPor(entrenador.getAprobadoPor())
                .documentos(documentos)
                .build();
    }

    public EntrenadorResponse aprobarEntrenador(String entrenadorId, String adminId) throws FirebaseAuthException {
        Entrenador entrenador = entrenadorService.findById(entrenadorId)
                .orElseThrow(() -> new RuntimeException("Entrenador no encontrado"));

        entrenador.setEstado(EstadoEntrenador.activo);
        entrenador.setFechaAprobacion(LocalDateTime.now());
        entrenador.setAprobadoPor(adminId);

        habilitarCuentaFirebase(entrenadorId);

        return entrenadorMapper.toResponse(entrenadorService.update(entrenadorId, entrenador));
    }

    public EntrenadorResponse rechazarEntrenador(String entrenadorId) throws FirebaseAuthException {
        Entrenador entrenador = entrenadorService.findById(entrenadorId)
                .orElseThrow(() -> new RuntimeException("Entrenador no encontrado"));

        entrenador.setEstado(EstadoEntrenador.rechazado);

        deshabilitarCuentaFirebase(entrenadorId);

        return entrenadorMapper.toResponse(entrenadorService.update(entrenadorId, entrenador));
    }

    public void deshabilitarEntrenador(String entrenadorId) throws FirebaseAuthException {
        if (!entrenadorService.existsById(entrenadorId)) {
            throw new RuntimeException("Entrenador no encontrado");
        }
        deshabilitarCuentaFirebase(entrenadorId);
    }

    public void habilitarEntrenador(String entrenadorId) throws FirebaseAuthException {
        if (!entrenadorService.existsById(entrenadorId)) {
            throw new RuntimeException("Entrenador no encontrado");
        }
        habilitarCuentaFirebase(entrenadorId);
    }

    private void deshabilitarCuentaFirebase(String uid) throws FirebaseAuthException {
        UserRecord.UpdateRequest request = new UserRecord.UpdateRequest(uid).setDisabled(true);
        FirebaseAuth.getInstance().updateUser(request);
    }

    private void habilitarCuentaFirebase(String uid) throws FirebaseAuthException {
        UserRecord.UpdateRequest request = new UserRecord.UpdateRequest(uid).setDisabled(false);
        FirebaseAuth.getInstance().updateUser(request);
    }
}
