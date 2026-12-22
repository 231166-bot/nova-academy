-- ============================================================
-- NOVA Academy | Versión 3
-- MySQL 8.0+ | Base de datos, relaciones y datos iniciales
-- Ejecutar el script completo desde DBeaver.
-- ============================================================

CREATE DATABASE IF NOT EXISTS nova_academy
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE nova_academy;

-- ============================================================
-- 1. USUARIOS: autenticación y roles
-- ============================================================
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL COMMENT 'Guardar únicamente hash bcrypt',
  rol ENUM('admin', 'estudiante') NOT NULL DEFAULT 'estudiante',
  activo TINYINT(1) NOT NULL DEFAULT 1,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- 2. CICLOS: oferta académica y precio total por ciclo
-- ============================================================
CREATE TABLE IF NOT EXISTS ciclos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  descripcion VARCHAR(255) NULL,
  precio DECIMAL(10,2) NOT NULL,
  horario VARCHAR(150) NOT NULL DEFAULT 'Lunes a viernes',
  estado ENUM('Activo', 'Inactivo') NOT NULL DEFAULT 'Activo',
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_ciclos_precio CHECK (precio > 0)
) ENGINE=InnoDB;

-- ============================================================
-- 3. ESTUDIANTES: perfil del alumno
-- ============================================================
CREATE TABLE IF NOT EXISTS estudiantes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NULL UNIQUE,
  nombre VARCHAR(120) NOT NULL,
  dni CHAR(8) NOT NULL UNIQUE,
  email VARCHAR(150) NOT NULL,
  telefono VARCHAR(20) NOT NULL DEFAULT '999999999',
  estado ENUM('Activo', 'Inactivo') NOT NULL DEFAULT 'Activo',
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_estudiantes_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- 4. MATRICULAS: inscripción de un estudiante en un ciclo
-- El costo_total se conserva aunque luego cambie el precio del ciclo.
-- ============================================================
CREATE TABLE IF NOT EXISTS matriculas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  estudiante_id INT NOT NULL,
  ciclo_id INT NOT NULL,
  costo_total DECIMAL(10,2) NOT NULL,
  fecha_matricula DATE NOT NULL,
  estado ENUM('Activa', 'Finalizada', 'Anulada') NOT NULL DEFAULT 'Activa',
  observacion VARCHAR(255) NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_matriculas_estudiante
    FOREIGN KEY (estudiante_id) REFERENCES estudiantes(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_matriculas_ciclo
    FOREIGN KEY (ciclo_id) REFERENCES ciclos(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_matriculas_costo CHECK (costo_total > 0),
  INDEX idx_matriculas_estudiante (estudiante_id),
  INDEX idx_matriculas_ciclo (ciclo_id)
) ENGINE=InnoDB;

-- ============================================================
-- 5. PAGOS: permite varios abonos para una misma matrícula
-- El pago en efectivo queda aprobado; Yape/Plin puede quedar pendiente.
-- ============================================================
CREATE TABLE IF NOT EXISTS pagos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  matricula_id INT NOT NULL,
  monto DECIMAL(10,2) NOT NULL,
  metodo ENUM('Efectivo', 'Yape', 'Plin') NOT NULL,
  fecha DATE NOT NULL,
  estado ENUM('Pendiente', 'Aprobado', 'Rechazado', 'Anulado')
    NOT NULL DEFAULT 'Pendiente',
  referencia VARCHAR(255) NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_pagos_matricula
    FOREIGN KEY (matricula_id) REFERENCES matriculas(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_pagos_monto CHECK (monto > 0),
  INDEX idx_pagos_matricula (matricula_id),
  INDEX idx_pagos_estado (estado),
  INDEX idx_pagos_fecha (fecha)
) ENGINE=InnoDB;

-- ============================================================
-- 6. COMPROBANTES: evidencia y revisión de pagos digitales
-- Un pago puede tener más de un archivo/comprobante si se requiere.
-- ============================================================
CREATE TABLE IF NOT EXISTS comprobantes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pago_id INT NOT NULL,
  archivo_url VARCHAR(500) NOT NULL,
  estado ENUM('Pendiente', 'Aprobado', 'Rechazado')
    NOT NULL DEFAULT 'Pendiente',
  motivo_rechazo VARCHAR(255) NULL,
  revisado_por INT NULL,
  fecha_subida DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_revision DATETIME NULL,
  CONSTRAINT fk_comprobantes_pago
    FOREIGN KEY (pago_id) REFERENCES pagos(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_comprobantes_revisor
    FOREIGN KEY (revisado_por) REFERENCES usuarios(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_comprobantes_pago (pago_id),
  INDEX idx_comprobantes_estado (estado)
) ENGINE=InnoDB;

-- ============================================================
-- DATOS INICIALES: ciclos definidos para NOVA Academy
-- ============================================================
INSERT INTO ciclos (nombre, descripcion, precio, horario)
VALUES
  ('Primera Opción', 'Preparación preuniversitaria - Primera Opción', 700.00, 'Lunes a viernes'),
  ('Ordinario', 'Preparación preuniversitaria - Ciclo Ordinario', 600.00, 'Lunes a viernes'),
  ('Intensivo', 'Preparación preuniversitaria - Ciclo Intensivo', 500.00, 'Lunes a viernes')
ON DUPLICATE KEY UPDATE
  descripcion = VALUES(descripcion),
  precio = VALUES(precio),
  horario = VALUES(horario);

-- ============================================================
-- CONSULTA DE VERIFICACIÓN
-- ============================================================
SHOW TABLES;
SELECT id, nombre, precio, estado FROM ciclos ORDER BY id;
