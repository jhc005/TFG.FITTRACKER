package com.gymapp.config;

import com.gymapp.modules.analisisNutricional.application.AnalisisNutricionalService.RateLimitExcedidoException;
import com.gymapp.modules.analisisNutricional.application.FirebaseStorageService.StorageUploadException;
import com.gymapp.modules.analisisNutricional.application.OpenAiVisionClient.OpenAiVisionException;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.util.Map;
import java.util.NoSuchElementException;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, String>> handleAccessDenied(AccessDeniedException ex) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler(NoSuchElementException.class)
    public ResponseEntity<Map<String, String>> handleNotFound(NoSuchElementException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleBadRequest(IllegalArgumentException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, String>> handleMaxSize(MaxUploadSizeExceededException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", "La imagen supera el tamaño máximo permitido"));
    }

    @ExceptionHandler(RateLimitExcedidoException.class)
    public ResponseEntity<Map<String, String>> handleRateLimit(RateLimitExcedidoException ex) {
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                .body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler(OpenAiVisionException.class)
    public ResponseEntity<Map<String, String>> handleOpenAi(OpenAiVisionException ex) {
        log.error("Fallo en OpenAI Vision", ex);
        return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                .body(Map.of("error", "El análisis no está disponible ahora mismo. Inténtalo en unos minutos."));
    }

    @ExceptionHandler(StorageUploadException.class)
    public ResponseEntity<Map<String, String>> handleStorageUpload(StorageUploadException ex) {
        log.error("Fallo en almacenamiento de imágenes", ex);
        return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                .body(Map.of("error", "No se pudo guardar la imagen. Revisa la configuración de Firebase Storage."));
    }
}
