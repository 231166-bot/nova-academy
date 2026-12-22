/**
 * NOVA Academy — Script de datos iniciales (seed)
 * Crea el usuario administrador y algunos datos de prueba.
 *
 * Uso:  node seed.js
 * Requisito: haber ejecutado schema.sql primero en MySQL.
 */

require("dotenv").config();
const bcrypt = require("bcryptjs");
const pool   = require("./config/db");

async function seed() {
    console.log("\n🌱  Iniciando seed de Nova Academy...\n");

    // ── 1. Usuario admin ─────────────────────────────────────────
    const adminEmail    = "admin@nova.edu";
    const adminPassword = "admin1234";
    const adminHash     = await bcrypt.hash(adminPassword, 10);

    await pool.query(`
        INSERT INTO usuarios (nombre, email, password, rol)
        VALUES ('Administrador', ?, ?, 'admin')
        ON DUPLICATE KEY UPDATE password = VALUES(password)
    `, [adminEmail, adminHash]);

    console.log("✅  Admin creado:");
    console.log(`   Email    : ${adminEmail}`);
    console.log(`   Password : ${adminPassword}`);

    // ── 2. Usuario estudiante de prueba ──────────────────────────
    const estudianteEmail    = "maria@nova.edu";
    const estudiantePassword = "est1234";
    const estudianteHash     = await bcrypt.hash(estudiantePassword, 10);

    const [userRes] = await pool.query(`
        INSERT INTO usuarios (nombre, email, password, rol)
        VALUES ('María Fernanda López', ?, ?, 'estudiante')
        ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)
    `, [estudianteEmail, estudianteHash]);

    const usuarioId = userRes.insertId;

    console.log("\n✅  Estudiante de prueba:");
    console.log(`   Email    : ${estudianteEmail}`);
    console.log(`   Password : ${estudiantePassword}`);

    // ── 3. Estudiante vinculado al usuario ───────────────────────
    await pool.query(`
        INSERT INTO estudiantes (usuario_id, nombre, dni, email, telefono)
        VALUES (?, 'María Fernanda López', '12345678', ?, '987654321')
        ON DUPLICATE KEY UPDATE usuario_id = VALUES(usuario_id)
    `, [usuarioId, estudianteEmail]);

    const [estRows] = await pool.query("SELECT id FROM estudiantes WHERE dni = '12345678'");
    const estudianteId = estRows[0]?.id;

    // ── 4. Segundo estudiante ────────────────────────────────────
    await pool.query(`
        INSERT INTO estudiantes (nombre, dni, email, telefono)
        VALUES ('Carlos Mendoza Ruiz', '87654321', 'carlos@nova.edu', '912345678')
        ON DUPLICATE KEY UPDATE nombre = VALUES(nombre)
    `);

    const [estRows2] = await pool.query("SELECT id FROM estudiantes WHERE dni = '87654321'");
    const estudianteId2 = estRows2[0]?.id;

    // ── 5. Obtener IDs de ciclos ─────────────────────────────────
    const [ciclos] = await pool.query("SELECT id, nombre FROM ciclos ORDER BY id");
    console.log("\n✅  Ciclos disponibles:", ciclos.map(c => `${c.id}:${c.nombre}`).join(", "));

    if (ciclos.length === 0) {
        console.error("\n❌  No hay ciclos. Ejecuta schema.sql primero.");
        process.exit(1);
    }

    const cicloId = ciclos[0].id; // Primera Opción
    const cicloId2 = ciclos[1]?.id || cicloId; // Ordinario

    // ── 6. Matrículas ────────────────────────────────────────────
    const fecha = new Date().toISOString().slice(0, 10);

    const [mat1] = await pool.query(`
        INSERT INTO matriculas (estudiante_id, ciclo_id, costo_total, fecha_matricula)
        VALUES (?, ?, 700.00, ?)
        ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)
    `, [estudianteId, cicloId, fecha]);

    const matriculaId1 = mat1.insertId;

    const [mat2] = await pool.query(`
        INSERT INTO matriculas (estudiante_id, ciclo_id, costo_total, fecha_matricula)
        VALUES (?, ?, 600.00, ?)
        ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)
    `, [estudianteId2, cicloId2, fecha]);

    const matriculaId2 = mat2.insertId;

    // ── 7. Pagos de prueba ───────────────────────────────────────
    await pool.query(`
        INSERT INTO pagos (matricula_id, monto, metodo, fecha, estado)
        VALUES (?, 200.00, 'Yape', ?, 'Aprobado')
    `, [matriculaId1, fecha]);

    await pool.query(`
        INSERT INTO pagos (matricula_id, monto, metodo, fecha, estado)
        VALUES (?, 300.00, 'Efectivo', ?, 'Aprobado')
    `, [matriculaId2, fecha]);

    console.log("\n✅  Matrículas y pagos de prueba creados.");
    console.log("\n🎉  Seed completado exitosamente!\n");
    console.log("   Puedes iniciar el servidor con:  npm run dev\n");
    process.exit(0);
}

seed().catch((err) => {
    console.error("\n❌  Error en seed:", err.message);
    process.exit(1);
});

