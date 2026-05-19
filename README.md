# FitTracker — Memoria de Defensa Técnica (TFG)

**FitTracker** es una plataforma móvil de gestión *fitness* que conecta a **entrenadores personales** con sus **clientes**. El entrenador gestiona ejercicios, rutinas, recetas y el plan de dieta semanal de cada cliente y consulta su progreso; el cliente consulta lo que su entrenador le ha asignado, registra sus series de entrenamiento y dispone de un **asistente de nutrición con IA** que estima los macronutrientes de un plato a partir de una foto.

El sistema se compone de una **API REST en Spring Boot** y una **aplicación móvil en React Native (Expo)**, con **Firebase** como proveedor de identidad y almacenamiento de imágenes, **PostgreSQL (Supabase)** como base de datos y la **API de visión de OpenAI** como motor del análisis nutricional.

---

## Índice

1. [Pitch y alcance](#1-pitch-y-alcance)
2. [Arquitectura general](#2-arquitectura-general)
3. [Stack tecnológico](#3-stack-tecnológico)
4. [Backend — Spring Boot](#4-backend--spring-boot)
   - [Arquitectura hexagonal](#41-arquitectura-hexagonal-ports--adapters)
   - [Módulos](#42-módulos-funcionales)
   - [Seguridad y autenticación](#43-seguridad-y-autenticación)
   - [Módulo de IA nutricional](#44-módulo-de-análisis-nutricional-con-ia)
   - [Cálculo de calorías](#45-cálculo-automático-de-calorías-objetivo)
   - [Gestión de errores](#46-gestión-centralizada-de-errores)
5. [Modelo de datos](#5-modelo-de-datos)
6. [Superficie de la API REST](#6-superficie-de-la-api-rest)
7. [Frontend — React Native](#7-frontend--react-native)
8. [Flujos principales](#8-flujos-principales)
9. [Decisiones técnicas defendibles](#9-decisiones-técnicas-defendibles)
10. [Puesta en marcha](#10-puesta-en-marcha)
11. [Limitaciones conocidas y trabajo futuro](#11-limitaciones-conocidas-y-trabajo-futuro)
12. [Posibles preguntas del tribunal](#12-posibles-preguntas-del-tribunal)

---

## 1. Pitch y alcance

El problema que resuelve: un entrenador personal necesita una herramienta para **planificar y supervisar a varios clientes a distancia** (rutinas, dieta, progreso) sin depender de hojas de cálculo o mensajería. FitTracker ofrece esa gestión centralizada con tres roles diferenciados (administrador, entrenador, usuario) y añade un valor diferencial: **estimación nutricional automática por imagen mediante IA**.

Funcionalidades implementadas:

- **Registro y autenticación** de usuarios y entrenadores; recuperación de contraseña.
- **Moderación de entrenadores**: un administrador aprueba/rechaza/deshabilita las cuentas de entrenador, que se registran con documentación acreditativa.
- **Vinculación cliente–entrenador** mediante un código de acceso único.
- **Gestión de contenido por el entrenador**: ejercicios, rutinas (con series y repeticiones por ejercicio), recetas y el plan de dieta semanal del cliente.
- **Panel del cliente**: perfil físico editable, rutinas asignadas con registro de series (peso × reps), plan de comidas semanal.
- **Asistente nutricional con IA**: el cliente envía una foto de un plato y recibe nombre, macronutrientes, calorías, ingredientes y un resumen, con límite de uso diario.
- **Subida de fotos** (perfil, recetas, análisis) desde cámara/galería a Firebase Storage.
- **Tema oscuro** (negro + acento rojo) en toda la app.

---

## 2. Arquitectura general

```
┌──────────────────────────────────────────────────────────────┐
│                React Native + Expo (Expo Router)              │
│                App móvil — Android / iOS / Web                │
│   Zustand (estado)   ·   Axios (HTTP)   ·   NativeWind (UI)   │
└───────────────┬──────────────────────────────┬────────────────┘
                │ HTTPS + Bearer (Firebase JWT) │ SDK cliente
                ▼                                ▼
┌──────────────────────────────────┐   ┌────────────────────────┐
│   Spring Boot 4 — API REST :8080 │   │   Firebase Auth        │
│                                  │   │   (identidad, JWT)     │
│  RateLimitFilter (Bucket4j)      │   └────────────────────────┘
│  FirebaseAuthFilter (verifica    │
│   el JWT con Firebase Admin SDK) │   ┌────────────────────────┐
│  Spring Security (roles)         │──▶│  Firebase Storage      │
│  Arquitectura hexagonal x módulo │   │  (fotos)               │
│  GlobalExceptionHandler          │   └────────────────────────┘
└───────────┬──────────────────────┘
            │ JDBC (Hikari, SSL)        ┌────────────────────────┐
            ▼                           │  OpenAI Vision API     │
┌──────────────────────────────────┐   │  (gpt-4.1-mini,        │
│  PostgreSQL 17 — Supabase        │   │   structured outputs)  │
│  (Session Pooler, eu-west-1)     │◀──┘ ── análisis de imagen ─┘
└──────────────────────────────────┘
```

**Separación de responsabilidades clave:** la identidad (credenciales, tokens) vive en Firebase; la base de datos relacional **no almacena contraseñas**, solo el perfil de negocio indexado por el UID de Firebase. Esto delega en un proveedor especializado toda la superficie de ataque de la autenticación.

---

## 3. Stack tecnológico

### Backend

| Tecnología | Versión | Uso |
|---|---|---|
| Java | 21 | Lenguaje (records, switch expressions, `var`) |
| Spring Boot | 4.0.3 | Framework (Web, Data JPA, Security, Validation) |
| Spring Security | 6.x | Autorización por endpoint y filtros |
| Hibernate / Spring Data JPA | — | ORM y repositorios |
| PostgreSQL | 17.6 (Supabase) | Base de datos relacional |
| HikariCP | — | Pool de conexiones (SSL, Session Pooler) |
| Firebase Admin SDK | 9.4.2 | Verificación de JWT y gestión de cuentas |
| Bucket4j | 8.10.1 | Rate limiting por IP (token bucket) |
| OpenAI API (REST) | gpt-4.1-mini | Visión: foto → macronutrientes |
| Lombok | — | Reducción de *boilerplate* |
| Jakarta Validation | — | Validación declarativa de DTOs |

### Frontend

| Tecnología | Versión | Uso |
|---|---|---|
| React Native | 0.81.5 | Framework móvil |
| Expo | 54 | Toolchain, build, APIs nativas |
| Expo Router | 6 | Navegación basada en ficheros |
| TypeScript | 5.9 | Tipado estático |
| NativeWind | 4 | Tailwind CSS en React Native |
| Zustand | 4.5 | Estado global (auth) |
| Axios | 1.x | Cliente HTTP |
| Firebase JS SDK | 12 | Login, registro, reset de contraseña |
| expo-image-picker | 17 | Selección de fotos (cámara/galería) |

---

## 4. Backend — Spring Boot

### 4.1. Arquitectura hexagonal (ports & adapters)

Cada módulo de negocio está estructurado siguiendo **arquitectura hexagonal**, aislando el dominio de la infraestructura:

```
módulo/
├── domain/
│   ├── model/           ← Entidad de dominio pura (sin anotaciones JPA)
│   └── outport/         ← Puerto de salida (interfaz del repositorio)
├── application/
│   ├── *Service.java    ← Lógica de negocio (orquesta el dominio)
│   └── dto/             ← Request / Response DTOs
└── infrastructure/
    ├── input/           ← Adaptador de entrada: Controller REST
    └── output/
        ├── jpa/         ← Entidad JPA + repositorio Spring Data
        ├── adapter/     ← Adaptador que implementa el outport
        └── mapper/      ← Conversión dominio ↔ JPA / DTO
```

**Por qué se defiende esta decisión:** el modelo de dominio no depende de Hibernate ni de Spring; el `Service` programa contra una interfaz (`...RepositoryPort`), no contra Spring Data. Esto permite testear la lógica de negocio con dobles del puerto y sustituir la persistencia sin tocar el dominio. El coste asumido es más *boilerplate* (entidad de dominio + entidad JPA + mapper), justificable como ejercicio académico de diseño limpio.

### 4.2. Módulos funcionales

Bajo `com.gymapp.modules` hay **14 módulos** más un paquete `enums` compartido:

| Módulo | Responsabilidad |
|---|---|
| `admin` | Moderación de entrenadores (aprobar / rechazar / habilitar) |
| `entrenador` | Perfil del entrenador, código de acceso, sus clientes |
| `usuario` | Perfil físico del cliente y recálculo de calorías |
| `usuarioEntrenador` | Relación cliente ↔ entrenador (vinculación) |
| `documentoEntrenador` | Documentos acreditativos del entrenador |
| `ejercicio` | Ejercicios creados por el entrenador |
| `rutina` | Rutinas de entrenamiento |
| `rutinaEjercicio` | Composición ejercicio-en-rutina (series × reps) |
| `registroEntrenamiento` | Historial de series del cliente (progreso) |
| `receta` | Recetas nutricionales del entrenador |
| `miDieta` | Plan de comidas semanal del cliente |
| `analisisNutricional` | Asistente IA: foto → macros |
| `imagen` | Subida genérica de imágenes a Firebase Storage |
| `auth` | Endpoint público de verificación previa a recuperar contraseña |
| `enums` | Enumerados compartidos (estados, tipos, días, roles) |

La configuración transversal vive en `com.gymapp.config`: `SecurityConfig`, `FirebaseAuthFilter`, `FirebaseConfig`, `RateLimitFilter`, `RoleDetectionService`, `GlobalExceptionHandler`.

### 4.3. Seguridad y autenticación

El backend **no gestiona contraseñas**. El flujo es *token-based* con Firebase:

1. El cliente se autentica contra **Firebase Auth** (SDK) y obtiene un **ID Token (JWT)**.
2. Cada petición lleva `Authorization: Bearer <JWT>`.
3. `RateLimitFilter` (Bucket4j) limita por IP: **5 req/min** en endpoints sensibles (`POST /api/vinculacion/vincularse`, `POST /api/entrenadores`, `POST /api/analisis-nutricional`) y **60 req/min** en el resto; responde `429` al exceder.
4. `FirebaseAuthFilter` extrae el token, lo **verifica con el Firebase Admin SDK** (`verifyIdToken`) y, con el UID, `RoleDetectionService` resuelve el rol **dinámicamente consultando la BD**:
   - existe en `admins` → `ROLE_ADMIN`
   - existe en `entrenadores` y estado `activo` → `ROLE_ENTRENADOR`
   - existe en `entrenadores` y estado no activo → `ROLE_PENDIENTE`
   - en cualquier otro caso → `ROLE_USUARIO`
5. `SecurityConfig` aplica autorización por endpoint y método HTTP (sesión *stateless*, CSRF desactivado por ser API sin cookies). Reglas destacadas:
   - `/api/admin/**` → `ADMIN`
   - escritura de contenido (`POST/PUT/DELETE` de ejercicios, rutinas, recetas) → `ENTRENADOR`
   - lectura de contenido → `USUARIO` o `ENTRENADOR`
   - `/api/usuarios/**`, `/api/registros/**`, `/api/analisis-nutricional/**`, `/api/vinculacion/**` → `USUARIO`
   - `POST /api/imagenes` → cualquier rol autenticado (incl. `PENDIENTE`, para el registro)
   - `POST /api/auth/verificar-entrenador` → **público** (`permitAll`)

**Punto técnico relevante (corrección de seguridad realizada):** el endpoint público de recuperación de contraseña lo consume un usuario **sin sesión** (no tiene token: ha olvidado la contraseña). El `FirebaseAuthFilter` rechazaba *toda* petición sin cabecera `Bearer` con un `401`, lo que **anulaba el `permitAll()`** y hacía que la recuperación de contraseña de entrenador devolviese siempre "el correo no existe". Se corrigió añadiendo `shouldNotFilter()` para excluir `/api/auth/**` del filtro, dejando que la decisión la tome `SecurityConfig`. En paralelo se robusteció el cliente para distinguir 404 (no existe), 403 (cuenta no activa) y fallo de red/servidor, en lugar de colapsarlo todo en "no existe".

Además, la autorización se refuerza con **comprobaciones de propiedad** dentro de los servicios/controladores: las operaciones sobre recursos propios comparan `authentication.getName()` (UID) con el propietario del recurso y devuelven `403` si no coincide (p. ej. editar perfil de entrenador, borrar un análisis, ver el historial de otro usuario).

### 4.4. Módulo de análisis nutricional con IA

Flujo de `POST /api/analisis-nutricional` (multipart):

1. **Rate limit de negocio**: máximo **5 análisis/día por usuario** (consulta a BD por fecha); si se supera → `429` con mensaje claro.
2. La imagen se sube a **Firebase Storage** y se obtiene una URL pública con token.
3. `OpenAiVisionClient` llama a `chat/completions` (modelo `gpt-4.1-mini`) con la URL de la imagen y un *prompt* de sistema de nutricionista.
4. Se fuerza la respuesta con **Structured Outputs** (`response_format: json_schema`, `strict: true`): el modelo **debe** devolver `nombrePlato`, `proteinas`, `carbohidratos`, `grasas`, `calorias`, `ingredientes[]`, `confianza` y `resumen`. Esto elimina el parseo frágil de texto libre.
5. El resultado se persiste en `analisis_nutricional` y se devuelve al cliente, que lo muestra como un chat.

Errores específicos (clave de OpenAI ausente, error HTTP, red, formato inesperado) se encapsulan en `OpenAiVisionException` y los traduce el `GlobalExceptionHandler` a `502` con un mensaje apto para el usuario, sin filtrar detalles internos.

### 4.5. Cálculo automático de calorías objetivo

Al actualizar el perfil físico, `UsuarioService` recalcula las calorías objetivo con la fórmula de **Harris-Benedict revisada**: TMB según sexo, multiplicada por el factor de actividad (1.2 sedentario → 1.9 muy activo) y ajustada según objetivo (`definicion` −300 kcal, `volumen` +300 kcal). Es lógica de negocio en el servidor, no en el cliente, para garantizar consistencia.

### 4.6. Gestión centralizada de errores

`GlobalExceptionHandler` (`@RestControllerAdvice`) mapea excepciones a códigos HTTP coherentes y respuestas JSON `{ "error": "..." }`:

| Excepción | HTTP |
|---|---|
| `AccessDeniedException` | 403 |
| `NoSuchElementException` | 404 |
| `IllegalArgumentException` | 400 |
| `MaxUploadSizeExceededException` | 400 |
| `RateLimitExcedidoException` | 429 |
| `OpenAiVisionException` | 502 |
| `StorageUploadException` | 502 |

---

## 5. Modelo de datos

PostgreSQL, 12 tablas. El esquema se aplica desde `src/main/resources/db.migration/gym_appDB.sql` y Hibernate arranca con `ddl-auto: validate` (valida, no modifica). Las PK de `admins`, `entrenadores` y `usuarios` son el **UID de Firebase** (`VARCHAR`), lo que sincroniza identidad y negocio sin tabla de credenciales.

```
admins (id=UID, nombre, foto_url, fecha_registro)
   ▲
   │ aprobado_por
entrenadores (id=UID, nombre, foto_url, codigo_acceso UNIQUE,
              estado{pendiente|activo|rechazado}, fechas)
   │
   ├─< documentos_entrenador (tipo{titulacion|certificacion|dni|otro}, url)
   ├─< ejercicios (nombre, video_url, descripcion)
   ├─< rutinas (nombre, nivel 1–5, es_personalizada, creado_por)
   │      └─< rutina_ejercicios (rutina_id, ejercicio_id, series, repeticiones)
   ├─< recetas (tipo, objetivo_apto, macros, calorias_totales, foto_url)
   └─< usuario_entrenador  >── usuarios
                                  (id=UID, nombre, peso, altura, edad,
                                   sexo, actividad_diaria, objetivo,
                                   calorias_objetivo)
                                     ├─< mi_dieta (receta_id, dia_semana)
                                     ├─< registros_entrenamiento
                                     │     (ejercicio_id, peso_levantado, repeticiones)
                                     └─< analisis_nutricional
                                           (foto_url, macros, ingredientes,
                                            confianza, resumen)
```

Integridad: claves foráneas con `ON DELETE CASCADE` (borrar un entrenador limpia su contenido) o `SET NULL` (`aprobado_por`); `UNIQUE(usuario_id, entrenador_id)` impide vínculos duplicados; índice `(usuario_id, fecha_creacion DESC)` para el historial de IA.

> Nota: la antigua tabla `actividad_diaria` (pasos/km/calorías) se eliminó en un *refactor*; el nivel de actividad es ahora una columna del usuario, no una entidad propia.

---

## 6. Superficie de la API REST

Agrupada por recurso (acceso según `SecurityConfig`):

| Recurso | Operaciones principales | Acceso |
|---|---|---|
| `/api/auth/verificar-entrenador` | Verificación previa al reset de contraseña | Público |
| `/api/admin/entrenadores` | Listar / detalle / aprobar / rechazar / (des)habilitar | ADMIN |
| `/api/entrenadores` | Registro, perfil, edición propia, sus clientes y sus registros | USUARIO (alta) / ENTRENADOR |
| `/api/vinculacion` | `vincularse`, `mi-entrenador`, desvincular | USUARIO |
| `/api/ejercicios` | CRUD de ejercicios | ENTRENADOR (escritura) / lectura USUARIO+ENTRENADOR |
| `/api/rutinas` | CRUD de rutinas | ENTRENADOR (escritura) / lectura USUARIO+ENTRENADOR |
| `/api/rutina-ejercicios` | Composición de la rutina (series/reps) | ENTRENADOR (escritura) / lectura |
| `/api/recetas` | CRUD de recetas | ENTRENADOR (escritura) / lectura |
| `/api/mi-dieta` | Plan semanal del usuario | USUARIO + ENTRENADOR |
| `/api/registros` | Historial de entrenamiento del usuario | USUARIO |
| `/api/usuarios` | Perfil del usuario (recálculo de calorías) | USUARIO (propio) / ENTRENADOR (lectura) |
| `/api/analisis-nutricional` | Analizar foto, historial, borrar | USUARIO (propio) |
| `/api/imagenes` | Subida genérica de fotos | Cualquier rol autenticado |
| `/api/documentos-entrenador` | Subir/listar/borrar documentos | ENTRENADOR / PENDIENTE |

Todos los controladores derivan el propietario del recurso de `authentication.getName()` (UID del token), nunca de un parámetro manipulable por el cliente.

---

## 7. Frontend — React Native

### 7.1. Estructura de pantallas (Expo Router, *file-based routing*)

```
app/
├── _layout.tsx                       ← Layout raíz (header rojo, fondo negro)
├── index.tsx                         ← Login (selector Entrenador/Usuario)
├── recuperar-contrasena.tsx          ← Recuperar contraseña
├── pendiente.tsx                     ← Pantalla de entrenador no aprobado
├── codigo-entrenador.tsx             ← Introducir código tras registrarse
├── register/
│   ├── usuario.tsx                   ← Alta de cliente (2 pasos: cuenta + perfil)
│   └── entrenador.tsx                ← Alta de entrenador (+ documentos)
├── admin/
│   ├── index.tsx                     ← Dashboard admin (filtros, estados)
│   └── [id].tsx                      ← Detalle + acciones sobre entrenador
├── entrenador/
│   ├── index.tsx                     ← Perfil, código de acceso, clientes
│   └── cliente/
│       ├── [id].tsx                  ← Cliente (tabs Dieta/Rutinas/Progreso)
│       └── rutina/[rutinaId].tsx     ← Editar composición de rutina
└── usuario/
    ├── index.tsx                     ← Panel cliente (Perfil/Rutinas/Comidas)
    ├── rutina/[rutinaId].tsx         ← Detalle de rutina + registro de series
    └── chat-nutricion.tsx            ← Asistente IA (foto → macros)
```

### 7.2. Estado y capa de API

- **Zustand** (`store/store.ts`): un único *store* de auth (`token`, `rol`, `userId`, `clearAuth`).
- **Capa `api/`**: instancia Axios con `baseURL` configurable según entorno (emulador Android `10.0.2.2`, dispositivo físico IP LAN, iOS/web `localhost`), helper `withAuth(token)` que inyecta el `Bearer`, y un módulo por dominio (`authApi`, `adminApi`, `entrenadorApi`, `clienteApi`, `usuarioApi`, `vinculacionApi`, `analisisNutricionalApi`, `imagenApi`, `documentoApi`).
- **Detección de rol en el cliente** (`detectarRol`): tras el login se sondea `/api/admin/entrenadores`; según `200`/`403`/`401` y el modo elegido se decide la navegación a `/admin`, `/entrenador`, `/pendiente` o `/usuario`.

### 7.3. UI

- **NativeWind** (Tailwind) con un **tema oscuro** consistente: fondos negros, tarjetas/modales `neutral-900`, acento rojo. La escala `indigo` de Tailwind está remapeada a rojo, por lo que las clases `*-indigo-*` del código renderizan en rojo (decisión deliberada para no tocar 400+ usos).
- **Subida de fotos**: componente reutilizable `SelectorFoto` (cámara/galería con `expo-image-picker`); las imágenes se suben vía `POST /api/imagenes` a Firebase Storage y se guarda solo la URL. `Avatar` muestra foto circular con *fallback* a iniciales.

---

## 8. Flujos principales

**A. Autenticación y enrutado por rol**

```
Login (email+password) → Firebase → ID Token (JWT) + UID
   → app guarda token/uid en Zustand
   → detectarRol() sondea el backend
   → navega a /admin | /entrenador | /pendiente | /usuario
```

**B. Alta y moderación de entrenador**

```
register/entrenador → crea cuenta Firebase → POST /api/entrenadores
   (estado=pendiente, codigo_acceso generado) + sube documentos
   → entrenador ve /pendiente
   → ADMIN aprueba en /admin/[id] → estado=activo
   → en el siguiente login RoleDetectionService → ROLE_ENTRENADOR
```

**C. Vinculación cliente–entrenador**

```
Entrenador comparte su codigo_acceso (único)
   → usuario lo introduce en codigo-entrenador
   → POST /api/vinculacion/vincularse {codigoAcceso}
     valida: código existe + entrenador activo + no vinculado ya
   → fila en usuario_entrenador
   → el cliente aparece en la lista del entrenador y ve su contenido
```

**D. Asistente nutricional con IA**

```
usuario/chat-nutricion → foto del plato (cámara/galería)
   → POST /api/analisis-nutricional (multipart)
     límite 5/día → Firebase Storage → OpenAI Vision (JSON estricto)
   → persiste y devuelve nombre + macros + ingredientes + resumen
   → se muestra como mensaje de chat
```

**E. Recuperación de contraseña**

```
recuperar-contrasena (modo usuario)  → Firebase sendPasswordResetEmail directo
recuperar-contrasena (modo entrenador) → POST /api/auth/verificar-entrenador
     200 → envía email Firebase · 403 → cuenta no activa · 404 → no existe
     red/servidor → mensaje de error de conexión (no "no existe")
```

---

## 9. Decisiones técnicas defendibles

| Decisión | Justificación |
|---|---|
| **Firebase Auth** en vez de gestionar contraseñas | Externaliza credenciales, *reset*, *brute-force* a un proveedor robusto; la BD no guarda secretos. |
| **UID de Firebase como PK** de admins/entrenadores/usuarios | Sincroniza identidad y dominio sin tabla de mapeo; el propietario de un recurso es directamente `authentication.getName()`. |
| **Arquitectura hexagonal** | Dominio independiente de Hibernate/Spring; testeable y sustituible. Coste de *boilerplate* asumido como objetivo de diseño. |
| **PostgreSQL en Supabase** | BD gestionada gratuita con SSL, accesible desde despliegues externos; *Session Pooler* para limitar conexiones. |
| **`ddl-auto: validate` + script SQL** | El esquema es la fuente de verdad versionada; Hibernate valida pero no improvisa cambios destructivos. |
| **OpenAI Structured Outputs** (`json_schema strict`) | Garantiza una respuesta JSON con esquema fijo; elimina parseo frágil de lenguaje natural. |
| **Doble *rate limiting*** (Bucket4j por IP + límite diario por usuario en BD) | Protege endpoints sensibles ante abuso y controla el coste de la API de IA. |
| **`GlobalExceptionHandler`** | Respuestas de error uniformes y sin filtrar trazas internas al cliente. |
| **`shouldNotFilter` para `/api/auth/**`** | Un filtro de autenticación no debe cortar la respuesta de un endpoint público; la decisión de autorización es de Spring Security. |
| **Zustand** en vez de Redux | Estado de auth mínimo; menos *boilerplate*, API directa. |
| **Expo Router** | Enrutado por ficheros, *deep linking* y navegación tipada con poco código. |

---

## 10. Puesta en marcha

### Backend

Requisitos: **Java 21**, **Maven**, acceso a la BD PostgreSQL (Supabase) y credenciales de Firebase.

```bash
# 1. Esquema de BD: ejecutar gym_appDB.sql en el SQL Editor de Supabase
#    (o en una BD PostgreSQL local "gimnasio_app")

# 2. Credenciales fuera de git en gymapp/.env.properties:
#    SPRING_DATASOURCE_URL / USERNAME / PASSWORD
#    OPENAI_API_KEY

# 3. Firebase Admin: src/main/resources/firebase-service-account.json
#    (no incluido en el repo)

# 4. Arrancar
cd gymapp
./mvnw spring-boot:run        # API en http://localhost:8080
```

### Frontend

Requisitos: **Node.js**, **npm**, **Expo CLI**.

```bash
cd gymapp/reacnative-frontend
npm install

# Ajustar BASE_URL en api/client.ts según el entorno:
#   emulador Android → http://10.0.2.2:8080
#   iOS / web        → http://localhost:8080
#   dispositivo real → http://<IP_LAN_DE_TU_PC>:8080

npx expo start
```

---

## 11. Limitaciones conocidas y trabajo futuro

- **`BASE_URL` hardcodeada** en `api/client.ts`: debe ajustarse manualmente por entorno (mejorable con variables de entorno de Expo).
- **Sin tests automatizados** del lado backend más allá del *scaffolding* de Spring Boot; la arquitectura hexagonal está preparada para añadirlos sobre los `Service` con dobles del puerto.
- **Detección de rol por sondeo HTTP** en el cliente: funcional pero hace una petición extra; podría sustituirse por *custom claims* en el token de Firebase.
- **Coste de la IA**: mitigado con límite de 5/día por usuario; sin cuota global ni caché de resultados.
- **Sin paginación** en listados (historial, clientes); aceptable a la escala de un TFG.
- **`OpenAiVisionClient` registra la longitud de la API key** en el log al iniciar (no la key); conviene revisarlo antes de un despliegue real.

---

## 12. Posibles preguntas del tribunal

- *¿Por qué hexagonal si añade boilerplate?* — Para demostrar dominio independiente de la infraestructura y facilitar el testing; es una decisión consciente de diseño, no accidental.
- *¿Cómo evitas que un usuario vea datos de otro?* — El identificador del propietario sale del JWT verificado (`authentication.getName()`), nunca de un parámetro; los servicios comparan y devuelven 403.
- *¿Qué pasa si OpenAI falla o devuelve basura?* — Structured Outputs fuerza el esquema; los fallos se encapsulan y se traducen a un 502 con mensaje neutro; el límite diario acota el coste.
- *¿Por qué no guardas contraseñas?* — Se delega a Firebase Auth; el backend solo verifica tokens con el Admin SDK. Menos superficie de ataque.
- *¿Cómo se controla el abuso?* — Doble rate limiting: Bucket4j por IP en endpoints sensibles y un límite de negocio por usuario/día persistido en BD.
- *¿Por qué Supabase?* — PostgreSQL gestionado, gratuito y accesible vía SSL desde cualquier despliegue, sin administrar un servidor de BD propio.
```
