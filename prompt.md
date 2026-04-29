Quiero implementar un chat de IA en el perfil del usuario donde el usuario pueda enviar
fotos de recetas (con texto opcional) y la IA devuelva los macronutrientes de la receta.

# CONTEXTO DEL PROYECTO

Proyecto en c:\Users\javier.herrera\Desktop\TFG.FITTRACKER

- Backend: Spring Boot 4.0.3, Java 21, MySQL, JPA, Firebase Admin SDK 9.4.2,
  Spring Security, Bucket4j para rate limiting, Lombok. Arquitectura HEXAGONAL.
- Frontend: React Native + Expo Router 6, NativeWind (tailwind), Zustand, axios,
  Firebase Web SDK. Auth basada en Bearer token de Firebase.
- Auth: FirebaseAuthFilter ya pone el uid de Firebase en Authentication.getName().

Patrón hexagonal a respetar (mira el módulo `actividadDiaria` como plantilla exacta):
gymapp/src/main/java/com/gymapp/modules/<modulo>/
├── domain/model/<X>.java                      (POJO con Lombok @Data @Builder)
├── domain/outport/<X>RepositoryPort.java      (interfaz)
├── application/<X>Service.java                 (lógica + ownership checks)
├── application/dto/<X>Request.java + Response.java
├── infrastructure/input/<X>Controller.java
├── infrastructure/mapper/<X>Mapper.java
├── infrastructure/output/jpa/<X>JpaEntity.java + <X>JpaRepository.java
└── infrastructure/output/adapter/<X>PersistenceAdapter.java

# DECISIONES YA TOMADAS

1. Imagen → subir a Firebase Storage (usar firebase-admin que ya está en pom.xml).
   La URL pública resultante se manda a OpenAI y se guarda en BD para el historial.
2. Persistir historial COMPLETO de mensajes por usuario (chat real, no solo último).
3. Permitir mensaje de texto adicional del usuario junto con la imagen ("¿es apto
   para volumen?", "¿qué porción es?", etc.). El texto es opcional.
4. Rate limit: 5 llamadas/día por usuario (extender RateLimitFilter o aplicarlo
   solo en este endpoint).

# BACKEND A IMPLEMENTAR

Nuevo módulo: `modules/analisisNutricional/`

Entidad de dominio `AnalisisNutricional`:
- id (Integer)
- usuarioId (String, uid Firebase)
- fechaCreacion (LocalDateTime)
- fotoUrl (String, URL pública Firebase Storage)
- mensajeUsuario (String, opcional)
- respuestaIa (String, mensaje libre del modelo para mostrar en el chat)
- nombrePlato (String)
- proteinas (Float, gramos)
- carbohidratos (Float, gramos)
- grasas (Float, gramos)
- calorias (Integer, kcal)
- ingredientes (String, JSON serializado o tabla aparte — elige lo más simple)
- confianza (Float 0-1, autoevaluación del modelo)

Endpoints (`/api/analisis-nutricional`):
- POST `/`     → multipart/form-data: `imagen` (file) + `mensaje` (string opcional)
                Sube imagen a Firebase Storage, llama a OpenAI, persiste, devuelve Response.
- GET  `/usuario/{usuarioId}` → historial ordenado por fechaCreacion DESC.
                Verificar `authentication.getName().equals(usuarioId)` (FORBIDDEN si no).
- DELETE `/{id}` → solo el dueño puede borrar.

Cliente OpenAI (clase `OpenAiVisionClient` en application/):
- Usar `RestClient` de Spring (no añadir dependencias nuevas).
- Endpoint: POST https://api.openai.com/v1/chat/completions
- Modelo: gpt-4.1-mini (configurable en application.properties).
- Header: Authorization: Bearer ${openai.api.key}
- Body con:
  - `messages`: system "Eres un nutricionista experto. Analiza la receta de la imagen
    y devuelve los macronutrientes estimados." + user con array de content:
      [{"type":"text","text":<mensajeUsuario o "Analiza esta receta">},
       {"type":"image_url","image_url":{"url":<fotoUrl>,"detail":"high"}}]
  - `response_format` con JSON Schema strict:
    {
      "type":"json_schema",
      "json_schema":{
        "name":"AnalisisReceta",
        "strict":true,
        "schema":{
          "type":"object",
          "additionalProperties":false,
          "required":["nombrePlato","proteinas","carbohidratos","grasas",
                      "calorias","ingredientes","confianza","resumen"],
          "properties":{
            "nombrePlato":{"type":"string"},
            "proteinas":{"type":"number"},
            "carbohidratos":{"type":"number"},
            "grasas":{"type":"number"},
            "calorias":{"type":"integer"},
            "ingredientes":{"type":"array","items":{"type":"string"}},
            "confianza":{"type":"number"},
            "resumen":{"type":"string"}
          }
        }
      }
    }

Configuración:
- application.properties:
    openai.api.key=${OPENAI_API_KEY}
    openai.model=gpt-4.1-mini
    openai.base-url=https://api.openai.com/v1
    firebase.storage.bucket=<el bucket que ya use el proyecto>
- Añadir variable de entorno OPENAI_API_KEY (no commitear). Documentar en README si existe.

Rate limiting:
- Extender RateLimitFilter o crear un interceptor específico para este endpoint:
  5 POST/día por usuarioId. Devolver 429 con mensaje claro.

Schema de BD:
- Crear tabla `analisis_nutricional` con FK a `usuarios(firebase_uid)`.
- Para `ingredientes`: usar columna TEXT con JSON serializado (más simple que tabla aparte).

Manejo de errores:
- Si OpenAI falla → 502 con mensaje "El análisis no está disponible ahora mismo".
- Si la imagen es inválida (>20MB, formato no soportado) → 400.
- Si supera rate limit → 429.
- Loggear errores en GlobalExceptionHandler.

# FRONTEND A IMPLEMENTAR

Estado actual: gymapp/reacnative-frontend/app/usuario/index.tsx está casi vacío
(solo tiene un placeholder).

Crear:
- `app/usuario/chat-nutricion.tsx` → pantalla del chat.
- Botón en `index.tsx` que navegue a `chat-nutricion`.
- `api/analisisNutricionalApi.ts` → wrappers axios siguiendo el patrón de api/client.ts.

Pantalla del chat:
- FlatList invertida (más reciente abajo) con burbujas:
  - Burbuja del usuario: foto enviada (thumbnail) + texto opcional.
  - Burbuja IA: tarjeta con nombrePlato, ingredientes, y grid 2x2 de macros
    (proteínas, carbos, grasas, calorías) + resumen + confianza.
- Input inferior con: botón cámara/galería (expo-image-picker, AÑADIR a package.json)
  y campo de texto opcional + botón enviar.
- Al enviar: FormData con `imagen` (Blob/uri) + `mensaje`, header Authorization
  con el token del store de Zustand.
- Al cargar la pantalla: GET historial y poblar la lista.
- Loading state mientras la IA procesa (puede tardar 5-15s).
- Manejo de error 429 con mensaje "Has llegado al límite diario de 5 análisis".

Estilo: NativeWind, paleta del proyecto (#4F46E5 indigo como en el header existente).

# QUÉ HACER PRIMERO

1. Confirma que tengo OPENAI_API_KEY disponible (pregúntame si no).
2. Empieza por el backend: módulo completo + tests manuales con Postman/curl.
3. Después el frontend.
4. NO hagas commits hasta que yo lo pida.
5. Plantea con TodoWrite los pasos antes de empezar a tocar código.

# BASE DE DATOS

ddl-auto está en `validate` (application.yaml:11), así que la tabla DEBE crearse
a mano. Añade el siguiente bloque al final de
gymapp/src/main/resources/db.migration/gym_appDB.sql:

-- 14. TABLA DE ANÁLISIS NUTRICIONAL (Chat IA: foto de receta -> macros)
CREATE TABLE IF NOT EXISTS analisis_nutricional (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id VARCHAR(255) NOT NULL,
    foto_url VARCHAR(500) NOT NULL,
    mensaje_usuario TEXT,
    nombre_plato VARCHAR(150),
    proteinas FLOAT,
    carbohidratos FLOAT,
    grasas FLOAT,
    calorias INT,
    ingredientes TEXT,
    confianza FLOAT,
    resumen TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_usuario_fecha (usuario_id, fecha_creacion DESC)
);

Avísame antes de codear si la tabla ya está creada en MySQL o si tengo que
ejecutar el script. Si está pendiente, ejecútalo tú primero o dime que lo haga.
