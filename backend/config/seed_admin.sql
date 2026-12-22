-- ============================================================
-- NOVA Academy | Versión 3  — USUARIO ADMIN INICIAL
-- Ejecutar DESPUÉS de schema.sql
-- Genera el hash bcrypt de 'admin1234' con 10 rondas
-- ============================================================

-- Si no puedes ejecutar node seed.js, puedes insertar un usuario
-- con password pre-hasheado aquí:
-- Hash bcrypt de 'admin1234' (10 rondas):
INSERT INTO usuarios (nombre, email, password, rol)
VALUES (
  'Administrador',
  'admin@nova.edu',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh.i',
  'admin'
)
ON DUPLICATE KEY UPDATE password = VALUES(password);

-- Verifica el usuario:
SELECT id, nombre, email, rol, creado_en FROM usuarios;

