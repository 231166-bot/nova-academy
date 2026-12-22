// scripts/init-db.js
// Ejecutar una sola vez: node scripts/init-db.js
// Crea la base de datos, las tablas (alineadas con los controladores) y datos seed iniciales.

require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mysql  = require("mysql2/promise");
const bcrypt = require("bcryptjs");

async function init() {
    const dbName = process.env.DB_NAME || "nova_academy";

    // Conexión sin database para poder crearla si no existe
    const conn = await mysql.createConnection({
        host:     process.env.DB_HOST     || "localhost",
        port:     Number(process.env.DB_PORT) || 3306,
        user:     process.env.DB_USER     || "root",
        password: process.env.DB_PASSWORD || "",
        multipleStatements: true
    });

    console.log("🔌 Conectado a MySQL");

    // ── 1. Crear base de datos ──────────────────────────────
    await conn.query(`
        CREATE DATABASE IF NOT EXISTS \`${dbName}\`
        CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);
    await conn.query(`USE \`${dbName}\`;`);
    console.log(`🗄️  Base de datos: ${dbName}`);

    // ── 2. Crear tablas ─────────────────────────────────────
    await conn.query(`
        CREATE TABLE IF NOT EXISTS usuarios (
            id             INT AUTO_INCREMENT PRIMARY KEY,
            nombre         VARCHAR(120)               NOT NULL,
            email          VARCHAR(150)               NOT NULL UNIQUE,
            password       VARCHAR(255)               NOT NULL COMMENT 'Guardar únicamente hash bcrypt',
            rol            ENUM('admin','estudiante') NOT NULL DEFAULT 'estudiante',
            activo         TINYINT(1)                 NOT NULL DEFAULT 1,
            creado_en      DATETIME                   NOT NULL DEFAULT CURRENT_TIMESTAMP,
            actualizado_en DATETIME                   NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB;
    `);

    await conn.query(`
        CREATE TABLE IF NOT EXISTS ciclos (
            id          INT AUTO_INCREMENT PRIMARY KEY,
            nombre      VARCHAR(100)              NOT NULL UNIQUE,
            descripcion VARCHAR(255)              NULL,
            precio      DECIMAL(10,2)             NOT NULL,
            horario     VARCHAR(150)              NOT NULL DEFAULT 'Lunes a viernes',
            estado      ENUM('Activo','Inactivo') NOT NULL DEFAULT 'Activo',
            creado_en   DATETIME                  NOT NULL DEFAULT CURRENT_TIMESTAMP,
            CONSTRAINT chk_ciclos_precio CHECK (precio > 0)
        ) ENGINE=InnoDB;
    `);

    await conn.query(`
        CREATE TABLE IF NOT EXISTS estudiantes (
            id             INT AUTO_INCREMENT PRIMARY KEY,
            usuario_id     INT                       NULL UNIQUE,
            nombre         VARCHAR(120)              NOT NULL,
            dni            CHAR(8)                   NOT NULL UNIQUE,
            email          VARCHAR(150)              NOT NULL,
            telefono       VARCHAR(20)               NOT NULL DEFAULT '999999999',
            estado         ENUM('Activo','Inactivo') NOT NULL DEFAULT 'Activo',
            creado_en      DATETIME                  NOT NULL DEFAULT CURRENT_TIMESTAMP,
            actualizado_en DATETIME                  NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            CONSTRAINT fk_estudiantes_usuario
                FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
                ON DELETE SET NULL ON UPDATE CASCADE
        ) ENGINE=InnoDB;
    `);

    await conn.query(`
        CREATE TABLE IF NOT EXISTS matriculas (
            id              INT AUTO_INCREMENT PRIMARY KEY,
            estudiante_id   INT                                     NOT NULL,
            ciclo_id        INT                                     NOT NULL,
            costo_total     DECIMAL(10,2)                           NOT NULL,
            fecha_matricula DATE                                    NOT NULL,
            estado          ENUM('Activa','Finalizada','Anulada')   NOT NULL DEFAULT 'Activa',
            observacion     VARCHAR(255)                            NULL,
            creado_en       DATETIME                                NOT NULL DEFAULT CURRENT_TIMESTAMP,
            actualizado_en  DATETIME                                NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_matriculas_estudiante (estudiante_id),
            INDEX idx_matriculas_ciclo (ciclo_id),
            CONSTRAINT fk_matriculas_estudiante
                FOREIGN KEY (estudiante_id) REFERENCES estudiantes(id)
                ON UPDATE CASCADE,
            CONSTRAINT fk_matriculas_ciclo
                FOREIGN KEY (ciclo_id) REFERENCES ciclos(id)
                ON UPDATE CASCADE,
            CONSTRAINT chk_matriculas_costo CHECK (costo_total > 0)
        ) ENGINE=InnoDB;
    `);

    await conn.query(`
        CREATE TABLE IF NOT EXISTS pagos (
            id             INT AUTO_INCREMENT PRIMARY KEY,
            matricula_id   INT                                                NOT NULL,
            monto          DECIMAL(10,2)                                      NOT NULL,
            metodo         ENUM('Efectivo','Yape','Plin')                     NOT NULL,
            fecha          DATE                                               NOT NULL,
            estado         ENUM('Pendiente','Aprobado','Rechazado','Anulado') NOT NULL DEFAULT 'Pendiente',
            referencia     VARCHAR(255)                                       NULL,
            creado_en      DATETIME                                           NOT NULL DEFAULT CURRENT_TIMESTAMP,
            actualizado_en DATETIME                                           NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_pagos_matricula (matricula_id),
            INDEX idx_pagos_estado (estado),
            INDEX idx_pagos_fecha (fecha),
            CONSTRAINT fk_pagos_matricula
                FOREIGN KEY (matricula_id) REFERENCES matriculas(id)
                ON UPDATE CASCADE,
            CONSTRAINT chk_pagos_monto CHECK (monto > 0)
        ) ENGINE=InnoDB;
    `);

    await conn.query(`
        CREATE TABLE IF NOT EXISTS comprobantes (
            id             INT AUTO_INCREMENT PRIMARY KEY,
            pago_id        INT                                    NOT NULL,
            archivo_url    VARCHAR(500)                           NOT NULL,
            estado         ENUM('Pendiente','Aprobado','Rechazado') NOT NULL DEFAULT 'Pendiente',
            motivo_rechazo VARCHAR(255)                           NULL,
            revisado_por   INT                                    NULL,
            fecha_subida   DATETIME                               NOT NULL DEFAULT CURRENT_TIMESTAMP,
            fecha_revision DATETIME                               NULL,
            INDEX idx_comprobantes_pago (pago_id),
            INDEX idx_comprobantes_estado (estado),
            CONSTRAINT fk_comprobantes_pago
                FOREIGN KEY (pago_id) REFERENCES pagos(id)
                ON DELETE CASCADE ON UPDATE CASCADE,
            CONSTRAINT fk_comprobantes_revisor
                FOREIGN KEY (revisado_por) REFERENCES usuarios(id)
                ON DELETE SET NULL ON UPDATE CASCADE
        ) ENGINE=InnoDB;
    `);

    console.log("📋 Tablas verificadas/creadas");

    // ── 3. Seed usuarios ────────────────────────────────────
    const [existingUsers] = await conn.query("SELECT COUNT(*) AS total FROM usuarios");
    if (existingUsers[0].total === 0) {
        const adminHash  = await bcrypt.hash("admin123", 10);
        const alumnoHash = await bcrypt.hash("alumno123", 10);

        await conn.query(`
            INSERT INTO usuarios (nombre, email, password, rol) VALUES
            ('Administrador',        'admin@nova.edu',  ?, 'admin'),
            ('María Fernanda López', 'maria@nova.edu',  ?, 'estudiante'),
            ('Carlos Mendoza Ruiz',  'carlos@nova.edu', ?, 'estudiante'),
            ('Andrea Quispe Soto',   'andrea@nova.edu', ?, 'estudiante');
        `, [adminHash, alumnoHash, alumnoHash, alumnoHash]);

        console.log("👤 Usuarios seed insertados");
    } else {
        console.log("👤 Usuarios ya existen, omitiendo seed");
    }

    // ── 4. Seed ciclos ──────────────────────────────────────
    const [existingCycles] = await conn.query("SELECT COUNT(*) AS total FROM ciclos");
    if (existingCycles[0].total === 0) {
        await conn.query(`
            INSERT INTO ciclos (nombre, descripcion, precio, horario) VALUES
            ('Primera Opción', 'Preparación escolar y primera opción universitaria', 700.00, 'Lunes a viernes · Mañana'),
            ('Ordinario',      'Preparación integral examen ordinario',              600.00, 'Lunes a viernes · Tarde'),
            ('Intensivo',      'Repaso acelerado de alto rendimiento',               500.00, 'Lunes a sábado · Noche');
        `);
        console.log("📚 Ciclos seed insertados");
    } else {
        console.log("📚 Ciclos ya existen, omitiendo seed");
    }

    // ── 5. Seed estudiantes ─────────────────────────────────
    const [existingStudents] = await conn.query("SELECT COUNT(*) AS total FROM estudiantes");
    if (existingStudents[0].total === 0) {
        const [users] = await conn.query("SELECT id, email FROM usuarios WHERE rol = 'estudiante'");
        const userMap = {};
        users.forEach(u => { userMap[u.email] = u.id; });

        await conn.query(`
            INSERT INTO estudiantes (usuario_id, nombre, dni, email, telefono) VALUES
            (?, 'María Fernanda López', '71234567', 'maria@nova.edu',  '987654321'),
            (?, 'Carlos Mendoza Ruiz',  '72345678', 'carlos@nova.edu', '976543210'),
            (?, 'Andrea Quispe Soto',   '73456789', 'andrea@nova.edu', '965432187');
        `, [
            userMap["maria@nova.edu"]  || null,
            userMap["carlos@nova.edu"] || null,
            userMap["andrea@nova.edu"] || null
        ]);
        console.log("🎓 Estudiantes seed insertados");
    } else {
        console.log("🎓 Estudiantes ya existen, omitiendo seed");
    }

    // ── 6. Seed matrículas ──────────────────────────────────
    const [existingEnrollments] = await conn.query("SELECT COUNT(*) AS total FROM matriculas");
    if (existingEnrollments[0].total === 0) {
        const [students] = await conn.query("SELECT id, nombre FROM estudiantes ORDER BY id");
        const [cycles]   = await conn.query("SELECT id, nombre, precio FROM ciclos ORDER BY id");

        if (students.length > 0 && cycles.length > 0) {
            const fecha = new Date().toISOString().slice(0, 10);
            const sMap = {};
            students.forEach(s => { sMap[s.nombre] = s.id; });
            const cMap = {};
            cycles.forEach(c => { cMap[c.nombre] = c; });

            const s1 = sMap["María Fernanda López"] || students[0].id;
            const s2 = sMap["Carlos Mendoza Ruiz"]  || students[Math.min(1, students.length - 1)].id;
            const s3 = sMap["Andrea Quispe Soto"]   || students[Math.min(2, students.length - 1)].id;

            const c1 = cMap["Primera Opción"] || cycles[0];
            const c2 = cMap["Ordinario"]      || cycles[Math.min(1, cycles.length - 1)];
            const c3 = cMap["Intensivo"]      || cycles[Math.min(2, cycles.length - 1)];

            await conn.query(`
                INSERT INTO matriculas (estudiante_id, ciclo_id, costo_total, fecha_matricula, estado) VALUES
                (?, ?, ?, ?, 'Activa'),
                (?, ?, ?, ?, 'Activa'),
                (?, ?, ?, ?, 'Activa');
            `, [
                s1, c1.id, c1.precio, fecha,
                s2, c2.id, c2.precio, fecha,
                s3, c3.id, c3.precio, fecha
            ]);
            console.log("📝 Matrículas seed insertadas");
        }
    } else {
        console.log("📝 Matrículas ya existen, omitiendo seed");
    }

    // ── 7. Seed pagos ───────────────────────────────────────
    const [existingPayments] = await conn.query("SELECT COUNT(*) AS total FROM pagos");
    if (existingPayments[0].total === 0) {
        const [enrollments] = await conn.query("SELECT id FROM matriculas ORDER BY id");
        if (enrollments.length > 0) {
            const m1 = enrollments[0].id;
            const m2 = enrollments[Math.min(1, enrollments.length - 1)].id;
            const m3 = enrollments[Math.min(2, enrollments.length - 1)].id;

            await conn.query(`
                INSERT INTO pagos (matricula_id, monto, metodo, fecha, estado, referencia) VALUES
                (?, 200.00, 'Yape',     '2026-11-10', 'Aprobado',  'YAPE-001234'),
                (?, 300.00, 'Plin',     '2026-11-11', 'Pendiente', 'PLIN-005678'),
                (?, 250.00, 'Efectivo', '2026-11-12', 'Aprobado',  'Pago en caja'),
                (?, 400.00, 'Efectivo', '2026-11-12', 'Aprobado',  'Pago en caja'),
                (?, 100.00, 'Yape',     '2026-11-12', 'Pendiente', 'YAPE-009911');
            `, [m1, m2, m3, m2, m1]);
            console.log("💰 Pagos seed insertados");
        }
    } else {
        console.log("💰 Pagos ya existen, omitiendo seed");
    }

    await conn.end();
    console.log("\n✅ Inicialización completada. Ya puedes iniciar el servidor.");
    console.log("   Credenciales de prueba:");
    console.log("   admin@nova.edu / admin123  (rol: admin)");
    console.log("   maria@nova.edu / alumno123 (rol: estudiante)");
}

init().catch(err => {
    console.error("❌ Error en la inicialización:", err.message);
    process.exit(1);
});
