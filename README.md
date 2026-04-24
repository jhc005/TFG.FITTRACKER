# FitTracker — Trabajo de Fin de Grado

Plataforma de gestión fitness que conecta entrenadores personales con sus clientes. Permite a los entrenadores gestionar rutinas, planes de dieta y hacer seguimiento del progreso de sus clientes, todo a través de una aplicación móvil respaldada por una API REST.

> **Estado del proyecto:** En desarrollo activo. El backend está completamente implementado. El frontend móvil tiene el flujo de autenticación, el panel de administración y el panel del entrenador implementados; el panel del usuario está pendiente.

---

## Índice

1. [Arquitectura general](#arquitectura-general)
2. [Stack tecnológico](#stack-tecnológico)
3. [Backend — Spring Boot](#backend--spring-boot)
   - [Estructura de módulos](#estructura-de-módulos)
   - [Autenticación y seguridad](#autenticación-y-seguridad)
   - [API REST completa](#api-rest-completa)
   - [Base de datos](#base-de-datos)
4. [Frontend — React Native](#frontend--react-native)
   - [Estructura de pantallas](#estructura-de-pantallas)
   - [Gestión de estado](#gestión-de-estado)
   - [Capa de API](#capa-de-api)
5. [Flujo principal de la aplicación](#flujo-principal-de-la-aplicación)
6. [Roles de usuario](#roles-de-usuario)
7. [Estado actual y pendientes](#estado-actual-y-pendientes)

---

## Arquitectura general

```
┌─────────────────────────────────────────────────────┐
│              React Native (Expo)                    │
│         App móvil — iOS / Android / Web             │
└────────────────────┬────────────────────────────────┘
                     │ HTTP + Bearer Token (Firebase JWT)
┌────────────────────▼────────────────────────────────┐
│           Spring Boot 4.0 — API REST                │
│              Puerto 8080                            │
│                                                     │
│  Spring Security  ←→  Firebase Admin SDK            │
│  (valida JWT de Firebase en cada request)           │
└──────────────┬──────────────────┬───────────────────┘
               │                  │
┌──────────────▼──────┐   ┌───────▼──────────┐
│  MySQL 8            │   │  Firebase Auth   │
│  Base de datos      │   │  (usuarios/roles)│
└─────────────────────┘   └──────────────────┘
```

El backend sigue una **arquitectura hexagonal (ports & adapters)** por módulo:

```
módulo/
├── domain/
│   ├── model/          ← Entidad de dominio pura
│   └── outport/        ← Interfaz del repositorio
├── application/
│   ├── *Service.java   ← Lógica de negocio
│   └── dto/            ← Request/Response DTOs
└── infrastructure/
    ├── input/          ← Controller REST
    └── output/
        ├── jpa/        ← Entidad JPA + Repositorio Spring Data
        ├── adapter/    ← Adaptador que implementa el outport
        └── mapper/     ← Conversión dominio ↔ JPA
```

---

## Stack tecnológico

### Backend
| Tecnología | Versión | Uso |
|---|---|---|
| Java | 21 | Lenguaje |
| Spring Boot | 4.0.3 | Framework principal |
| Spring Security | — | Seguridad y autorización |
| Spring Data JPA | — | Persistencia |
| Hibernate | — | ORM |
| MySQL | 8 | Base de datos |
| Firebase Admin SDK | — | Validación de JWT |
| Lombok | — | Reducción de boilerplate |
| Jakarta Validation | — | Validación de requests |

### Frontend
| Tecnología | Versión | Uso |
|---|---|---|
| React Native | 0.81.5 | Framework móvil |
| Expo | 54 | Toolchain y build |
| Expo Router | — | Navegación basada en ficheros |
| NativeWind | — | Tailwind CSS en React Native |
| Firebase Auth (JS SDK) | — | Login email/password |
| Axios | — | Cliente HTTP |
| Zustand | — | Gestión de estado global |
| Expo Vector Icons | — | Iconografía (Ionicons) |

---

## Backend — Spring Boot

### Estructura de módulos

El backend está organizado en 12 módulos independientes dentro de `src/main/java/com/gymapp/modules/`:

```
modules/
├── admin/              ← Gestión de solicitudes de entrenadores
├── entrenador/         ← Perfil, código de acceso, clientes
├── usuario/            ← Perfil del cliente
├── usuarioEntrenador/  ← Relación cliente ↔ entrenador
├── receta/             ← Recetas nutricionales creadas por entrenadores
├── miDieta/            ← Plan semanal de alimentación del usuario
├── rutina/             ← Rutinas de entrenamiento
├── ejercicio/          ← Ejercicios individuales creados por entrenadores
├── rutinaEjercicio/    ← Composición ejercicio dentro de rutina (series×reps)
├── registroEntrenamiento/ ← Historial de sesiones del usuario
├── actividadDiaria/    ← Pasos, km y calorías diarias del usuario
├── documentoEntrenador/   ← Documentos de titulación del entrenador
└── enums/              ← Enumerados compartidos
```

#### Modelos de dominio principales

**Entrenador**
```
id (String — Firebase UID)
nombre, fotoUrl
codigoAcceso (String, 8 chars, único — generado automáticamente)
estado: pendiente | activo | rechazado
fechaSolicitud, fechaAprobacion, aprobadoPor
```

**Usuario**
```
id (String — Firebase UID)
nombre, fotoUrl
peso (Float), altura (Float), edad (Integer)
sexo: masculino | femenino
actividadDiaria: sedentario | ligero | moderado | activo | muy_activo
objetivo: volumen | definicion | mantenimiento
caloriasObjetivo (Integer)
fechaRegistro
```

**UsuarioEntrenador** (relación)
```
id, usuarioId, entrenadorId
fechaVinculacion
UNIQUE(usuarioId, entrenadorId) — un usuario solo puede tener un entrenador
```

**Receta**
```
id, entrenadorId, nombre
tipo: desayuno | comida | cena | snack
objetivoApto: volumen | definicion | ambos
proteinas, carbohidratos, grasas (Float), calorias_totales (Integer)
instrucciones, fotoUrl
```

**MiDieta**
```
id, usuarioId, recetaId
diaSemana: lunes | martes | miercoles | jueves | viernes | sabado | domingo
```

**Rutina**
```
id, nombre, nivel (1–5)
esPersonalizada (Boolean)
creadoPor (String — UID del entrenador o usuario)
```

**Ejercicio**
```
id, entrenadorId, nombre
videoUrl, descripcion
```

**RutinaEjercicio**
```
id, rutinaId, ejercicioId
series (Integer), repeticiones (Integer)
```

**RegistroEntrenamiento**
```
id, usuarioId, ejercicioId
pesoLevantado (Float), repeticiones (Integer)
fecha (auto — LocalDateTime)
```

**ActividadDiaria**
```
id, usuarioId
pasos (Integer), kmRecorridos (Float), caloriasGastadas (Integer)
fecha (auto — LocalDateTime)
```

---

### Autenticación y seguridad

La autenticación se basa en **Firebase Authentication**:

1. El cliente hace login con email/password en Firebase (SDK de cliente)
2. Firebase devuelve un **ID Token JWT**
3. El cliente incluye ese token en cada request: `Authorization: Bearer <token>`
4. Spring Security intercepta cada request y valida el JWT con el **Firebase Admin SDK**
5. El UID del token se convierte en el `principal` de Spring Security (`authentication.getName()`)
6. Los roles se resuelven en base a las colecciones de Firebase o lógica propia

**Control de acceso por endpoint:**
- `/api/admin/**` → solo rol `ADMIN`
- `/api/entrenadores/**` → rol `ENTRENADOR` (con comprobaciones de ownership)
- `/api/recetas/**`, `/api/ejercicios/**`, `/api/rutinas/**` → `ENTRENADOR`
- `/api/mi-dieta/**`, `/api/registros/**`, `/api/actividad-diaria/**` → `USUARIO`
- `/api/vinculacion/**` → `USUARIO`

---

### API REST completa

#### Admin — `/api/admin`
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/entrenadores` | Todos los entrenadores (activos, pendientes, rechazados) |
| GET | `/entrenadores/pendientes` | Solo entrenadores pendientes |
| GET | `/entrenadores/{id}` | Detalle con documentos adjuntos |
| PUT | `/entrenadores/{id}/aprobar` | Aprobar → activa cuenta Firebase + estado activo |
| PUT | `/entrenadores/{id}/rechazar` | Rechazar → deshabilita cuenta Firebase |
| PUT | `/entrenadores/{id}/deshabilitar` | Deshabilitar cuenta activa |
| PUT | `/entrenadores/{id}/habilitar` | Reactivar cuenta deshabilitada |

#### Entrenadores — `/api/entrenadores`
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/` | Registrar nuevo entrenador (estado: pendiente, genera codigoAcceso) |
| GET | `/{id}` | Perfil del entrenador por ID |
| GET | `/mis-usuarios` | Clientes vinculados al entrenador autenticado |
| GET | `/mis-usuarios/{usuarioId}/registros` | Registros de entrenamiento de un cliente |

#### Vinculación — `/api/vinculacion`
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/vincularse` | Usuario se vincula a un entrenador con su código de acceso |
| GET | `/mi-entrenador` | Entrenador vinculado al usuario autenticado |
| DELETE | `/{id}` | Desvincularse del entrenador |

#### Recetas — `/api/recetas`
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/mis-recetas` | Recetas del entrenador autenticado |
| GET | `/entrenador/{id}` | Recetas de un entrenador (con control de privacidad) |
| GET | `/{id}` | Receta por ID |
| GET | `/objetivo/{objetivo}` | Filtrar por objetivo (volumen/definicion/ambos) |
| POST | `/` | Crear receta (asigna entrenadorId automáticamente) |
| PUT | `/{id}` | Actualizar receta (solo si es propietario) |
| DELETE | `/{id}` | Eliminar receta (solo si es propietario) |

#### Dieta del usuario — `/api/mi-dieta`
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/usuario/{id}` | Plan semanal completo del usuario |
| POST | `/` | Asignar receta a un día de la semana |
| DELETE | `/{id}` | Quitar receta del plan |

#### Rutinas — `/api/rutinas`
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/mis-rutinas` | Rutinas creadas por el usuario autenticado |
| GET | `/{id}` | Rutina por ID |
| GET | `/entrenador/{id}` | Rutinas de un entrenador |
| POST | `/` | Crear rutina |
| PUT | `/{id}` | Actualizar rutina (solo si es creador) |
| DELETE | `/{id}` | Eliminar rutina (solo si es creador) |

#### Ejercicios — `/api/ejercicios`
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/mis-ejercicios` | Ejercicios del entrenador autenticado |
| GET | `/entrenador/{id}` | Ejercicios de un entrenador |
| GET | `/{id}` | Ejercicio por ID |
| POST | `/` | Crear ejercicio |
| PUT | `/{id}` | Actualizar ejercicio (solo si es propietario) |
| DELETE | `/{id}` | Eliminar ejercicio (solo si es propietario) |

#### Rutina–Ejercicio — `/api/rutina-ejercicios`
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/rutina/{id}` | Ejercicios que componen una rutina |
| POST | `/` | Añadir ejercicio a rutina (con series y repeticiones) |
| PUT | `/{id}` | Editar series/repeticiones de un ejercicio en la rutina |
| DELETE | `/{id}` | Quitar ejercicio de la rutina |

#### Registros de entrenamiento — `/api/registros`
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/usuario/{id}` | Historial completo del usuario |
| GET | `/usuario/{id}/ejercicio/{ejId}` | Historial de un ejercicio concreto |
| POST | `/` | Registrar sesión de entrenamiento |
| DELETE | `/{id}` | Eliminar registro |

#### Actividad diaria — `/api/actividad-diaria`
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/usuario/{id}` | Registros de actividad del usuario |
| POST | `/` | Registrar actividad del día |
| PUT | `/{id}` | Actualizar registro |
| DELETE | `/{id}` | Eliminar registro |

#### Documentos del entrenador — `/api/documentos-entrenador`
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/mis-documentos` | Documentos del entrenador autenticado |
| POST | `/` | Subir documento (titulacion, certificacion, dni, otro) |
| DELETE | `/{id}` | Eliminar documento (solo si es propietario) |

---

### Base de datos

- **Motor:** MySQL 8
- **Nombre:** `gimnasio_app`
- **Puerto:** 3306
- **Schema:** gestionado vía Flyway (fichero en `src/main/resources/db.migration/gym_appDB.sql`)
- **DDL auto:** `validate` (Hibernate valida el schema, no lo modifica)

---

## Frontend — React Native

### Estructura de pantallas

El frontend usa **Expo Router** con enrutado basado en ficheros:

```
app/
├── index.tsx                          ← Login
├── _layout.tsx                        ← Layout raíz
├── +not-found.tsx                     ← 404
├── admin/
│   ├── index.tsx                      ← Dashboard admin (lista entrenadores)
│   └── [id].tsx                       ← Detalle + acciones sobre entrenador
├── entrenador/
│   ├── index.tsx                      ← Dashboard entrenador (perfil + código + clientes)
│   └── cliente/
│       ├── [id].tsx                   ← Detalle cliente (tabs: Dieta / Rutinas / Progreso)
│       └── rutina/
│           └── [rutinaId].tsx         ← Detalle y edición de rutina
└── usuario/
    └── index.tsx                      ← Panel usuario (pendiente de implementar)
```

#### Pantallas implementadas

**Login (`/`)**
- Selector de modo: Entrenador / Usuario
- Autenticación con Firebase (email + password)
- Detección automática de rol admin consultando el backend
- Navegación al dashboard correspondiente según rol

**Dashboard Admin (`/admin`)**
- Resumen: solicitudes pendientes + entrenadores activos
- Lista filtrable: Todos / Pendientes / Activos / Rechazados
- Pull-to-refresh
- Tarjetas con avatar de iniciales, nombre, fecha y badge de estado

**Detalle Entrenador — solo admin (`/admin/[id]`)**
- Perfil completo con documentos adjuntos (abre URL al pulsar)
- Acciones contextuales según estado:
  - Pendiente → Aprobar / Rechazar
  - Activo → Deshabilitar
  - Rechazado → Habilitar
- Confirmación con Alert antes de cada acción destructiva

**Dashboard Entrenador (`/entrenador`)**
- Cabecera con nombre y avatar de iniciales
- Tarjeta con código de acceso resaltado y botón de copia al portapapeles
- Lista de clientes vinculados con pull-to-refresh
- Navegación al detalle de cada cliente al pulsar

**Detalle Cliente — solo entrenador (`/entrenador/cliente/[id]`)**
- Tres pestañas:
  - **Dieta:** Plan semanal lun–dom con recetas asignadas. Añadir (modal con selector de día + receta) y eliminar entradas
  - **Rutinas:** Lista de rutinas. Crear nueva (modal con nombre y nivel 1–5), eliminar, navegar al detalle
  - **Progreso:** Historial de registros de entrenamiento del cliente (solo lectura)
- Pull-to-refresh en todas las pestañas

**Detalle Rutina (`/entrenador/cliente/rutina/[rutinaId]`)**
- Nombre y nivel editables (icono lápiz en la cabecera)
- Lista de ejercicios con series × repeticiones
- Añadir ejercicio (modal con selector de ejercicio + series + reps)
- Editar series/repeticiones de un ejercicio
- Eliminar ejercicio de la rutina

**Panel Usuario (`/usuario`)** — _pendiente_

---

### Gestión de estado

Se usa **Zustand** con un único store de autenticación:

```typescript
// store/store.ts
interface AuthState {
  token: string | null;    // Firebase ID Token (JWT)
  rol: 'admin' | 'entrenador' | 'usuario' | null
  userId: string | null;   // Firebase UID = ID en backend
  setToken, setRol, setUserId, clearAuth
}
```

El token se incluye en cada llamada a la API como `Authorization: Bearer <token>`.

---

### Capa de API

```
api/
├── client.ts         ← Instancia Axios base (http://10.0.2.2:8080) + helper withAuth()
├── authApi.ts        ← signIn(), signOut(), detectarRol()
├── adminApi.ts       ← Endpoints de /api/admin/entrenadores
├── entrenadorApi.ts  ← getEntrenadorPerfil(), getMisUsuarios()
└── clienteApi.ts     ← Dieta, rutinas, ejercicios, registros del cliente
```

La URL base `http://10.0.2.2:8080` es la dirección del emulador Android para acceder al `localhost` de la máquina host. Para dispositivo físico o iOS hay que cambiarla por la IP local de la máquina.

---

## Flujo principal de la aplicación

```
Usuario abre la app
        │
        ▼
[Login] Introduce email + password
        │
        ▼
Firebase valida credenciales → devuelve ID Token + UID
        │
        ▼
Backend detecta rol:
  ┌─────┴──────────┬──────────────┐
  ▼                ▼              ▼
ADMIN          ENTRENADOR      USUARIO
  │                │              │
  ▼                ▼              ▼
/admin         /entrenador    /usuario
(gestión       (perfil,       (pendiente)
entrenadores)  código,
               clientes)
```

**Flujo de vinculación cliente–entrenador:**
```
Entrenador comparte su codigoAcceso (8 chars)
        │
        ▼
Usuario introduce el código en la app
        │
        ▼
POST /api/vinculacion/vincularse {codigoAcceso}
        │ Valida: código existe + entrenador activo + usuario no vinculado ya
        ▼
Se crea relación UsuarioEntrenador
El cliente aparece en la lista del entrenador
```

---

## Roles de usuario

| Rol | Descripción | Acceso |
|-----|-------------|--------|
| `admin` | Administrador de la plataforma | Panel admin: gestiona solicitudes de entrenadores |
| `entrenador` | Entrenador personal | Panel entrenador: gestiona clientes, rutinas, recetas |
| `usuario` | Cliente | Panel usuario: consulta su plan, registra progreso |

Los roles se detectan en el login probando el acceso a `/api/admin/entrenadores`:
- Si responde 200 → `admin`
- Si responde 403/401 → se usa el modo seleccionado por el usuario (entrenador/usuario)

---

## Estado actual y pendientes

### Implementado

- [x] Backend completo: todos los módulos, entidades, servicios y endpoints
- [x] Autenticación Firebase integrada en backend (Spring Security) y frontend
- [x] Panel de administración (lista, filtros, detalle, acciones)
- [x] Dashboard del entrenador (perfil, código de acceso, lista de clientes)
- [x] Detalle de cliente: tab Dieta (plan semanal CRUD), tab Rutinas (CRUD), tab Progreso
- [x] Detalle de rutina: composición de ejercicios con series/reps (CRUD completo)
- [x] Gestión de estado global con Zustand (token, rol, userId)
- [x] Diagrama E/R y diagrama de clases del dominio

### Pendiente de implementar

- [ ] **Panel del usuario** (`/usuario`): visualizar su plan de dieta semanal, sus rutinas asignadas, registrar sesiones de entrenamiento, ver historial de progreso
- [ ] **Gestión de recetas** en el panel del entrenador: crear, editar y eliminar recetas directamente desde la app (actualmente solo se usan para asignarlas a clientes)
- [ ] **Gestión de ejercicios** en el panel del entrenador: crear, editar y eliminar ejercicios (actualmente solo se usan al componer rutinas)
- [ ] **Registro de actividad diaria** del usuario: pasos, km, calorías
- [ ] **Vinculación desde la app del usuario**: introducir el código del entrenador para vincularse
- [ ] **Perfil editable** tanto para entrenadores como para usuarios
- [ ] **Registro de nuevas cuentas** desde la app (actualmente solo login)
- [ ] **Gestión de documentos** del entrenador desde la app

---

## Puesta en marcha local

### Backend

**Requisitos:** Java 21, Maven, MySQL 8

```bash
# 1. Crea la base de datos y aplica el schema
mysql -u root -p < gymapp/src/main/resources/db.migration/gym_appDB.sql

# 2. Configura las credenciales en application.yaml
# gymapp/src/main/resources/application.yaml
# → spring.datasource.username / password

# 3. Añade el fichero de credenciales de Firebase Admin SDK
# → src/main/resources/firebase-adminsdk.json  (no incluido en el repo)

# 4. Arranca el servidor
cd gymapp
mvn spring-boot:run
# API disponible en http://localhost:8080
```

### Frontend

**Requisitos:** Node.js, npm/yarn, Expo CLI

```bash
cd gymapp/reacnative-frontend
npm install

# Para emulador Android (URL por defecto en client.ts)
npx expo start --android

# Para dispositivo físico: cambia BASE_URL en api/client.ts
# por la IP local de tu máquina: http://<TU_IP>:8080
```
