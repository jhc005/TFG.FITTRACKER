package com.gymapp.modules.analisisNutricional.application;

import com.gymapp.modules.analisisNutricional.application.dto.AnalisisIaResultado;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

@Slf4j
@Component
public class OpenAiVisionClient {

    private final RestClient restClient;
    private final ObjectMapper objectMapper;
    private final String apiKey;
    private final String model;

    public OpenAiVisionClient(
            ObjectMapper objectMapper,
            @Value("${openai.api.key}") String apiKey,
            @Value("${openai.model}") String model,
            @Value("${openai.base-url}") String baseUrl) {
        this.objectMapper = objectMapper;
        this.apiKey = apiKey;
        this.model = model;
        this.restClient = RestClient.builder().baseUrl(baseUrl).build();
        log.info("OpenAI client inicializado. Key cargada: {} (longitud {})",
                (apiKey == null || apiKey.isBlank()) ? "NO" : "SI",
                apiKey == null ? 0 : apiKey.length());
    }

    public AnalisisIaResultado analizarReceta(String imagenUrl, String mensajeUsuario) {
        ObjectNode body = construirBody(imagenUrl, mensajeUsuario);

        String json;
        try {
            json = restClient.post()
                    .uri("/chat/completions")
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .onStatus(HttpStatusCode::isError, (req, resp) -> {
                        String errorBody = new String(resp.getBody().readAllBytes());
                        log.error("OpenAI devolvió {}: {}", resp.getStatusCode(), errorBody);
                        throw new OpenAiVisionException("OpenAI error: " + resp.getStatusCode());
                    })
                    .body(String.class);
        } catch (HttpClientErrorException | HttpServerErrorException e) {
            log.error("Error HTTP de OpenAI", e);
            throw new OpenAiVisionException("OpenAI error: " + e.getMessage(), e);
        } catch (ResourceAccessException e) {
            log.error("Error de red con OpenAI", e);
            throw new OpenAiVisionException("No se pudo contactar con OpenAI", e);
        }

        return parsearResultado(json);
    }

    private ObjectNode construirBody(String imagenUrl, String mensajeUsuario) {
        ObjectNode root = objectMapper.createObjectNode();
        root.put("model", model);

        ArrayNode messages = root.putArray("messages");

        ObjectNode systemMsg = messages.addObject();
        systemMsg.put("role", "system");
        systemMsg.put("content",
                "Eres un nutricionista experto. Analiza la receta de la imagen y devuelve los " +
                "macronutrientes estimados de UNA porción individual. Si la imagen no contiene " +
                "comida, devuelve nombrePlato='No es comida' y todos los valores numéricos a 0. " +
                "El campo 'resumen' debe ser una respuesta amigable de 1-2 frases para el chat. " +
                "El campo 'confianza' es tu autoevaluación entre 0 y 1.");

        ObjectNode userMsg = messages.addObject();
        userMsg.put("role", "user");
        ArrayNode userContent = userMsg.putArray("content");

        ObjectNode textPart = userContent.addObject();
        textPart.put("type", "text");
        textPart.put("text", (mensajeUsuario == null || mensajeUsuario.isBlank())
                ? "Analiza esta receta y dame los macronutrientes."
                : mensajeUsuario);

        ObjectNode imagePart = userContent.addObject();
        imagePart.put("type", "image_url");
        ObjectNode imageUrlObj = imagePart.putObject("image_url");
        imageUrlObj.put("url", imagenUrl);
        imageUrlObj.put("detail", "high");

        root.set("response_format", construirResponseFormat());
        return root;
    }

    private ObjectNode construirResponseFormat() {
        ObjectNode responseFormat = objectMapper.createObjectNode();
        responseFormat.put("type", "json_schema");

        ObjectNode jsonSchema = responseFormat.putObject("json_schema");
        jsonSchema.put("name", "AnalisisReceta");
        jsonSchema.put("strict", true);

        ObjectNode schema = jsonSchema.putObject("schema");
        schema.put("type", "object");
        schema.put("additionalProperties", false);

        ArrayNode required = schema.putArray("required");
        required.add("nombrePlato");
        required.add("proteinas");
        required.add("carbohidratos");
        required.add("grasas");
        required.add("calorias");
        required.add("ingredientes");
        required.add("confianza");
        required.add("resumen");

        ObjectNode properties = schema.putObject("properties");
        properties.putObject("nombrePlato").put("type", "string");
        properties.putObject("proteinas").put("type", "number");
        properties.putObject("carbohidratos").put("type", "number");
        properties.putObject("grasas").put("type", "number");
        properties.putObject("calorias").put("type", "integer");

        ObjectNode ingredientes = properties.putObject("ingredientes");
        ingredientes.put("type", "array");
        ingredientes.putObject("items").put("type", "string");

        properties.putObject("confianza").put("type", "number");
        properties.putObject("resumen").put("type", "string");

        return responseFormat;
    }

    private AnalisisIaResultado parsearResultado(String responseJson) {
        try {
            JsonNode root = objectMapper.readTree(responseJson);
            String content = root.path("choices").path(0).path("message").path("content").asString("");
            if (content.isBlank()) {
                throw new OpenAiVisionException("OpenAI devolvió respuesta vacía");
            }
            return objectMapper.readValue(content, AnalisisIaResultado.class);
        } catch (JacksonException e) {
            log.error("No se pudo parsear la respuesta de OpenAI: {}", responseJson, e);
            throw new OpenAiVisionException("Respuesta de OpenAI con formato inesperado", e);
        }
    }

    public static class OpenAiVisionException extends RuntimeException {
        public OpenAiVisionException(String message) { super(message); }
        public OpenAiVisionException(String message, Throwable cause) { super(message, cause); }
    }
}
