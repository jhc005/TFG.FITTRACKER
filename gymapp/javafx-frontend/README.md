# FitTracker · Panel de administración (JavaFX)

Cliente de escritorio que replica **únicamente el panel de administración** de
la app React Native (`gymapp/reacnative-frontend`, pantallas `app/admin/`).
No incluye ninguna otra funcionalidad (entrenador, usuario, etc.).

## Funcionalidades

- **Login** con email y contraseña contra Firebase (REST Identity Toolkit) y
  verificación del rol admin (`GET /api/admin/entrenadores`).
- **Lista de entrenadores** con resumen de conteos, filtros
  Todos / Pendientes / Activos / Rechazados (por defecto *Pendientes*),
  recarga y cierre de sesión.
- **Detalle de entrenador**: información, documentos (se abren en el navegador)
  y acciones según estado, con confirmación:
  - `pendiente` → Aprobar / Rechazar
  - `activo` → Deshabilitar
  - `rechazado` → Habilitar

## Requisitos

- **JDK 21** (mismo que el backend). JavaFX lo descarga Maven automáticamente.
- El **backend Spring Boot** debe estar corriendo en `http://localhost:8080`.
- Una cuenta de **administrador** existente: una fila en la tabla `admins`
  cuyo `id` sea el UID de Firebase de la cuenta con la que inicias sesión.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
mvn -f gymapp/javafx-frontend/pom.xml clean javafx:run
```

O desde la carpeta del proyecto:

```bash
cd gymapp/javafx-frontend
mvn clean javafx:run
```

## Configuración

`src/main/java/com/gymapp/adminfx/config/AppConfig.java`:

- `BASE_URL` — URL del backend (por defecto `http://localhost:8080`).
- `FIREBASE_API_KEY` — clave web pública del proyecto Firebase (la misma que
  usa el frontend React Native).

## Estructura

```
com.gymapp.adminfx
├── AdminApp                 punto de entrada + navegación
├── config/AppConfig         URLs y clave Firebase
├── session/Session          token en memoria
├── model/                   DTOs (Jackson)
├── service/                 AuthService, AdminApiService, ApiException
├── util/                    HttpJson, Fx (async/diálogos), Fmt (fechas)
└── view/                    LoginView, EntrenadoresListView,
                             EntrenadorDetailView + components/
```

## Nota sobre el comportamiento

El cliente reproduce el comportamiento del backend **tal cual está**. En
particular, los endpoints `deshabilitar` y `habilitar` solo cambian el estado
de la cuenta en Firebase y **no** persisten el `estado` en la base de datos
(mismo comportamiento que en la app React Native). No se ha modificado el
backend.
