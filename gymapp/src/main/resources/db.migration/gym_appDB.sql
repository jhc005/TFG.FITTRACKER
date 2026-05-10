-- 1. CREACIÓN DE LA BASE DE DATOS
CREATE DATABASE IF NOT EXISTS gimnasio_app;
USE gimnasio_app;

-- 2. TABLA DE ADMINS (Solo gestionan la aprobación de entrenadores)
CREATE TABLE IF NOT EXISTS admins (
    id VARCHAR(255) PRIMARY KEY, -- UID de Firebase
    nombre VARCHAR(100) NOT NULL,
    foto_url VARCHAR(255),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. TABLA DE ENTRENADORES (Requieren aprobación de un admin)
CREATE TABLE IF NOT EXISTS entrenadores (
    id VARCHAR(255) PRIMARY KEY, -- UID de Firebase
    nombre VARCHAR(100) NOT NULL,
    foto_url VARCHAR(255),
    codigo_acceso VARCHAR(20) UNIQUE NOT NULL,
    estado ENUM('pendiente', 'activo', 'rechazado') DEFAULT 'pendiente',
    fecha_solicitud TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_aprobacion TIMESTAMP NULL,
    aprobado_por VARCHAR(255),
    FOREIGN KEY (aprobado_por) REFERENCES admins(id) ON DELETE SET NULL
);

-- 4. TABLA DE DOCUMENTOS DEL ENTRENADOR (Acreditaciones que sube al registrarse)
CREATE TABLE IF NOT EXISTS documentos_entrenador (
    id INT AUTO_INCREMENT PRIMARY KEY,
    entrenador_id VARCHAR(255) NOT NULL,
    tipo ENUM('titulacion', 'certificacion', 'dni', 'otro') NOT NULL,
    url VARCHAR(255) NOT NULL,
    fecha_subida TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (entrenador_id) REFERENCES entrenadores(id) ON DELETE CASCADE
);

-- 5. TABLA DE USUARIOS (Sincronizada con Firebase Auth)
CREATE TABLE IF NOT EXISTS usuarios (
    id VARCHAR(255) PRIMARY KEY, -- El UID que viene de Firebase
    nombre VARCHAR(100) NOT NULL,
    foto_url VARCHAR(255),
    peso FLOAT,
    altura FLOAT,
    edad INT,
    sexo ENUM('masculino', 'femenino', 'otro'),
    actividad_diaria ENUM('sedentario', 'ligero', 'moderado', 'activo', 'muy_activo'),
    objetivo ENUM('volumen', 'definicion'),
    calorias_objetivo INT,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. TABLA DE VINCULACIÓN USUARIO-ENTRENADOR
CREATE TABLE IF NOT EXISTS usuario_entrenador (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id VARCHAR(255) NOT NULL,
    entrenador_id VARCHAR(255) NOT NULL,
    fecha_vinculacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (entrenador_id) REFERENCES entrenadores(id) ON DELETE CASCADE,
    UNIQUE KEY uq_usuario_entrenador (usuario_id, entrenador_id)
);

-- 7. TABLA DE EJERCICIOS (Gestionado por entrenadores, visible para sus usuarios)
CREATE TABLE IF NOT EXISTS ejercicios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    entrenador_id VARCHAR(255),
    nombre VARCHAR(100) NOT NULL,
    video_url VARCHAR(255),
    descripcion TEXT,
    FOREIGN KEY (entrenador_id) REFERENCES entrenadores(id) ON DELETE CASCADE
);

-- 8. TABLA DE RUTINAS (Creadas por entrenadores)
CREATE TABLE IF NOT EXISTS rutinas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    nivel INT CHECK (nivel BETWEEN 1 AND 5),
    es_personalizada BOOLEAN DEFAULT FALSE,
    creado_por VARCHAR(255),
    FOREIGN KEY (creado_por) REFERENCES entrenadores(id) ON DELETE CASCADE
);

-- 9. RELACIÓN RUTINAS - EJERCICIOS (Contenido de cada rutina)
CREATE TABLE IF NOT EXISTS rutina_ejercicios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    rutina_id INT,
    ejercicio_id INT,
    series INT DEFAULT 3,
    repeticiones INT DEFAULT 12,
    FOREIGN KEY (rutina_id) REFERENCES rutinas(id) ON DELETE CASCADE,
    FOREIGN KEY (ejercicio_id) REFERENCES ejercicios(id) ON DELETE CASCADE
);

-- 10. REGISTRO DE ENTRENAMIENTOS (Progreso del usuario)
CREATE TABLE IF NOT EXISTS registros_entrenamiento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id VARCHAR(255),
    ejercicio_id INT,
    peso_levantado FLOAT,
    repeticiones INT,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (ejercicio_id) REFERENCES ejercicios(id) ON DELETE CASCADE
);

-- 11. TABLA DE RECETAS (Gestionadas por entrenadores, visibles para sus usuarios)
CREATE TABLE IF NOT EXISTS recetas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    entrenador_id VARCHAR(255),
    nombre VARCHAR(100) NOT NULL,
    tipo ENUM('desayuno', 'comida', 'cena', 'snack'),
    objetivo_apto ENUM('volumen', 'definicion', 'ambos'),
    proteinas FLOAT,
    carbohidratos FLOAT,
    grasas FLOAT,
    calorias_totales INT,
    instrucciones TEXT,
    foto_url VARCHAR(255),
    FOREIGN KEY (entrenador_id) REFERENCES entrenadores(id) ON DELETE CASCADE
);

-- 12. TABLA "MI DIETA" (Planificación semanal del usuario)
CREATE TABLE IF NOT EXISTS mi_dieta (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id VARCHAR(255),
    receta_id INT,
    dia_semana ENUM('lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (receta_id) REFERENCES recetas(id) ON DELETE CASCADE
);

-- 13. TABLA DE ACTIVIDAD DIARIA (Pasos y calorías del usuario)
CREATE TABLE IF NOT EXISTS actividad_diaria (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id VARCHAR(255),
    pasos INT DEFAULT 0,
    km_recorridos FLOAT DEFAULT 0,
    calorias_gastadas INT DEFAULT 0,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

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
