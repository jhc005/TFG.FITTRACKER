package com.gymapp.modules.analisisNutricional.application;

import com.gymapp.modules.analisisNutricional.application.dto.AnalisisIaResultado;
import com.gymapp.modules.analisisNutricional.domain.model.AnalisisNutricional;
import com.gymapp.modules.analisisNutricional.domain.outport.AnalisisNutricionalRepositoryPort;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;

@Slf4j
@Service
@RequiredArgsConstructor
public class AnalisisNutricionalService {

    private static final int LIMITE_DIARIO = 5;

    private final AnalisisNutricionalRepositoryPort repository;
    private final FirebaseStorageService storageService;
    private final OpenAiVisionClient openAiClient;
    private final ObjectMapper objectMapper;

    public AnalisisNutricional analizar(MultipartFile imagen, String mensajeUsuario, String usuarioId) {
        long usadosHoy = repository.countByUsuarioIdSince(usuarioId, inicioDelDia());
        if (usadosHoy >= LIMITE_DIARIO) {
            throw new RateLimitExcedidoException(
                    "Has llegado al límite diario de " + LIMITE_DIARIO + " análisis. Inténtalo mañana."
            );
        }

        String fotoUrl = storageService.subirImagenAnalisis(imagen, usuarioId);
        AnalisisIaResultado resultado = openAiClient.analizarReceta(fotoUrl, mensajeUsuario);

        AnalisisNutricional analisis = AnalisisNutricional.builder()
                .usuarioId(usuarioId)
                .fotoUrl(fotoUrl)
                .mensajeUsuario(mensajeUsuario)
                .nombrePlato(resultado.getNombrePlato())
                .proteinas(resultado.getProteinas())
                .carbohidratos(resultado.getCarbohidratos())
                .grasas(resultado.getGrasas())
                .calorias(resultado.getCalorias())
                .ingredientes(serializarIngredientes(resultado.getIngredientes()))
                .confianza(resultado.getConfianza())
                .resumen(resultado.getResumen())
                .build();

        return repository.save(analisis);
    }

    public List<AnalisisNutricional> historial(String usuarioId) {
        return repository.findByUsuarioIdOrderByFechaCreacionDesc(usuarioId);
    }

    public void deleteIfOwner(Integer id, String usuarioId) {
        AnalisisNutricional existing = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Análisis no encontrado"));
        if (!existing.getUsuarioId().equals(usuarioId)) {
            throw new AccessDeniedException("No tienes permiso para eliminar este análisis");
        }
        repository.delete(id);
    }

    private String serializarIngredientes(List<String> ingredientes) {
        if (ingredientes == null || ingredientes.isEmpty()) return "[]";
        try {
            return objectMapper.writeValueAsString(ingredientes);
        } catch (JacksonException e) {
            log.warn("No se pudieron serializar ingredientes", e);
            return "[]";
        }
    }

    private LocalDateTime inicioDelDia() {
        return LocalDateTime.now().toLocalDate().atStartOfDay();
    }

    public static class RateLimitExcedidoException extends RuntimeException {
        public RateLimitExcedidoException(String message) { super(message); }
    }
}
