package com.gymapp.adminfx.util;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.MapperFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.gymapp.adminfx.config.AppConfig;
import com.gymapp.adminfx.service.ApiException;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;

/**
 * Cliente HTTP+JSON minimalista construido sobre {@link HttpClient} (incluido
 * en el JDK) y Jackson. Equivale al {@code apiClient} de Axios del frontend
 * React Native: añade el token Bearer y traduce los errores HTTP a
 * {@link ApiException} con su código de estado y el mensaje del backend.
 */
public final class HttpJson {

    private static final HttpClient CLIENT = HttpClient.newBuilder()
            .connectTimeout(AppConfig.HTTP_TIMEOUT)
            .build();

    public static final ObjectMapper MAPPER = new ObjectMapper()
            .registerModule(new JavaTimeModule())
            .configure(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS, false)
            // Los DTO usan campos públicos sin getters/setters.
            .setVisibility(com.fasterxml.jackson.annotation.PropertyAccessor.FIELD,
                    com.fasterxml.jackson.annotation.JsonAutoDetect.Visibility.ANY)
            .configure(MapperFeature.ACCEPT_CASE_INSENSITIVE_ENUMS, true);

    private HttpJson() {
    }

    // ── Backend (con Bearer) ────────────────────────────────────────────────

    /** GET autenticado que deserializa a {@code type}. */
    public static <T> T get(String path, String token, Class<T> type) {
        String body = exchange(authJson(path, token).GET().build());
        return parse(body, MAPPER.getTypeFactory().constructType(type));
    }

    /** GET autenticado que deserializa a un tipo genérico (listas). */
    public static <T> T get(String path, String token, TypeReference<T> type) {
        String body = exchange(authJson(path, token).GET().build());
        return parse(body, MAPPER.getTypeFactory().constructType(type));
    }

    /**
     * PUT autenticado sin cuerpo. No devuelve nada: solo valida que la
     * respuesta sea 2xx (los endpoints de aprobar/rechazar devuelven el
     * entrenador y los de habilitar/deshabilitar un 204 sin cuerpo).
     */
    public static void put(String path, String token) {
        exchange(authJson(path, token)
                .PUT(HttpRequest.BodyPublishers.noBody())
                .build());
    }

    // ── Firebase (sin Bearer) ───────────────────────────────────────────────

    /** POST de JSON sin autenticación (usado para el login de Firebase). */
    public static <T> T postNoAuth(String url, Object requestBody, Class<T> type) {
        try {
            HttpRequest req = HttpRequest.newBuilder(URI.create(url))
                    .timeout(AppConfig.HTTP_TIMEOUT)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(
                            MAPPER.writeValueAsString(requestBody), StandardCharsets.UTF_8))
                    .build();
            String body = exchange(req);
            return parse(body, MAPPER.getTypeFactory().constructType(type));
        } catch (com.fasterxml.jackson.core.JsonProcessingException e) {
            throw new ApiException(-1, "No se pudo serializar la petición", e);
        }
    }

    // ── Internos ────────────────────────────────────────────────────────────

    private static HttpRequest.Builder authJson(String path, String token) {
        HttpRequest.Builder b = HttpRequest.newBuilder(URI.create(AppConfig.BASE_URL + path))
                .timeout(AppConfig.HTTP_TIMEOUT)
                .header("Content-Type", "application/json");
        if (token != null && !token.isBlank()) {
            b.header("Authorization", "Bearer " + token);
        }
        return b;
    }

    /** Ejecuta la petición y devuelve el cuerpo si es 2xx; si no, lanza {@link ApiException}. */
    private static String exchange(HttpRequest request) {
        HttpResponse<String> response;
        try {
            response = CLIENT.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
        } catch (IOException e) {
            throw new ApiException(-1, "Error de conexión. Comprueba que el backend esté en marcha.", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ApiException(-1, "La petición fue interrumpida", e);
        }

        int code = response.statusCode();
        if (code >= 200 && code < 300) {
            return response.body();
        }
        throw new ApiException(code, extractMessage(response.body(), code));
    }

    /**
     * Extrae el mensaje de error legible. Soporta el formato de error de
     * Firebase ({@code error.message}) y el de Spring ({@code message}/{@code error}),
     * igual que {@code e.response.data.message} en RN.
     */
    private static String extractMessage(String body, int code) {
        if (body != null && !body.isBlank()) {
            try {
                JsonNode root = MAPPER.readTree(body);
                JsonNode firebase = root.path("error").path("message");
                if (firebase.isTextual()) return firebase.asText();
                if (root.path("message").isTextual() && !root.get("message").asText().isBlank()) {
                    return root.get("message").asText();
                }
                if (root.path("error").isTextual()) return root.get("error").asText();
            } catch (IOException ignored) {
                // cuerpo no-JSON: caemos al mensaje genérico
            }
        }
        return "Error del servidor (HTTP " + code + ")";
    }

    private static <T> T parse(String body, com.fasterxml.jackson.databind.JavaType type) {
        if (body == null || body.isBlank()) {
            return null;
        }
        try {
            return MAPPER.readValue(body, type);
        } catch (IOException e) {
            throw new ApiException(-1, "Respuesta del servidor no válida", e);
        }
    }
}
