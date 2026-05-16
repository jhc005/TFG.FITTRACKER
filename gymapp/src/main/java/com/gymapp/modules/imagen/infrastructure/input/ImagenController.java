package com.gymapp.modules.imagen.infrastructure.input;

import com.gymapp.modules.analisisNutricional.application.FirebaseStorageService;
import com.gymapp.modules.analisisNutricional.application.FirebaseStorageService.StorageUploadException;
import com.gymapp.modules.imagen.application.dto.ImagenResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * Subida genérica de imágenes (fotos de perfil, recetas, ...). Reutiliza el
 * mismo almacenamiento que el análisis nutricional: guarda el fichero en
 * Firebase Storage y devuelve su URL pública para que el cliente la envíe
 * luego en el campo fotoUrl del recurso correspondiente.
 */
@Slf4j
@RestController
@RequestMapping("/api/imagenes")
@RequiredArgsConstructor
public class ImagenController {

    private final FirebaseStorageService storageService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ImagenResponse> subir(
            @RequestParam("imagen") MultipartFile imagen,
            Authentication authentication) {

        try {
            String url = storageService.subirImagen(imagen, "imagenes", authentication.getName());
            return ResponseEntity.status(HttpStatus.CREATED).body(new ImagenResponse(url));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        } catch (StorageUploadException e) {
            log.error("No se pudo subir la imagen al almacenamiento", e);
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY).build();
        }
    }
}
