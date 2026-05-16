package com.gymapp.modules.analisisNutricional.application;

import com.google.cloud.storage.BlobInfo;
import com.google.firebase.cloud.StorageClient;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Component
public class FirebaseStorageService {

    private static final long MAX_BYTES = 20L * 1024 * 1024;
    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg", "image/jpg", "image/png", "image/webp", "image/heic", "image/heif"
    );

    private final String bucketName;

    public FirebaseStorageService(@Value("${firebase.storage.bucket}") String bucketName) {
        this.bucketName = bucketName;
    }

    public String subirImagenAnalisis(MultipartFile file, String usuarioId) {
        return subirImagen(file, "analisis-nutricional", usuarioId);
    }

    /**
     * Sube una imagen genérica (perfiles, recetas, ...) al bucket de Firebase
     * y devuelve su URL pública con token de descarga.
     *
     * @param carpeta carpeta lógica dentro del bucket (p. ej. "perfiles")
     * @param ownerId identificador del propietario (uid) para aislar rutas
     */
    public String subirImagen(MultipartFile file, String carpeta, String ownerId) {
        validar(file);

        String contentType = file.getContentType();
        String extension = extraerExtension(file.getOriginalFilename(), contentType);
        String objectName = String.format("%s/%s/%s%s",
                carpeta, ownerId, UUID.randomUUID(), extension);

        String downloadToken = UUID.randomUUID().toString();
        Map<String, String> metadata = new HashMap<>();
        metadata.put("firebaseStorageDownloadTokens", downloadToken);

        BlobInfo blobInfo = BlobInfo.newBuilder(bucketName, objectName)
                .setContentType(contentType)
                .setMetadata(metadata)
                .build();

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            log.error("No se pudo leer la imagen", e);
            throw new IllegalArgumentException("No se pudo leer la imagen subida");
        }

        try {
            StorageClient.getInstance().bucket(bucketName)
                    .getStorage()
                    .create(blobInfo, bytes);
        } catch (RuntimeException e) {
            log.error("Fallo al subir la imagen al bucket '{}'", bucketName, e);
            throw new StorageUploadException("No se pudo subir la imagen al almacenamiento", e);
        }

        String objectEncoded = URLEncoder.encode(objectName, StandardCharsets.UTF_8);
        return String.format(
                "https://firebasestorage.googleapis.com/v0/b/%s/o/%s?alt=media&token=%s",
                bucketName, objectEncoded, downloadToken
        );
    }

    private void validar(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("La imagen es obligatoria");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new IllegalArgumentException("La imagen supera el tamaño máximo de 20MB");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType.toLowerCase())) {
            throw new IllegalArgumentException("Formato de imagen no soportado. Usa JPG, PNG, WEBP o HEIC.");
        }
    }

    public static class StorageUploadException extends RuntimeException {
        public StorageUploadException(String message, Throwable cause) { super(message, cause); }
    }

    private String extraerExtension(String filename, String contentType) {
        if (filename != null && filename.contains(".")) {
            return filename.substring(filename.lastIndexOf('.')).toLowerCase();
        }
        return switch (contentType) {
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            case "image/heic", "image/heif" -> ".heic";
            default -> ".jpg";
        };
    }
}
