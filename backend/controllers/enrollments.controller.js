const pool = require("../config/db");

// GET /api/enrollments
const getEnrollments = async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT m.*,
                   e.nombre AS estudiante_nombre,
                   e.dni    AS estudiante_dni,
                   e.email  AS estudiante_email,
                   c.nombre AS ciclo_nombre,
                   c.precio AS ciclo_precio,
                   COALESCE(p.pagado, 0) AS pagado,
                   (m.costo_total - COALESCE(p.pagado, 0)) AS saldo
            FROM matriculas m
            JOIN estudiantes e ON m.estudiante_id = e.id
            JOIN ciclos c      ON m.ciclo_id      = c.id
            LEFT JOIN (
                SELECT matricula_id, SUM(monto) AS pagado
                FROM pagos
                WHERE estado = 'Aprobado'
                GROUP BY matricula_id
            ) p ON p.matricula_id = m.id
            ORDER BY m.id DESC
        `);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error al obtener matrículas" });
    }
};

// GET /api/enrollments/:id
const getEnrollmentById = async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT m.*,
                   e.nombre AS estudiante_nombre,
                   e.dni    AS estudiante_dni,
                   c.nombre AS ciclo_nombre,
                   c.precio AS ciclo_precio,
                   COALESCE(p.pagado, 0) AS pagado,
                   (m.costo_total - COALESCE(p.pagado, 0)) AS saldo
            FROM matriculas m
            JOIN estudiantes e ON m.estudiante_id = e.id
            JOIN ciclos c      ON m.ciclo_id      = c.id
            LEFT JOIN (
                SELECT matricula_id, SUM(monto) AS pagado
                FROM pagos
                WHERE estado = 'Aprobado'
                GROUP BY matricula_id
            ) p ON p.matricula_id = m.id
            WHERE m.id = ?
        `, [req.params.id]);

        if (rows.length === 0)
            return res.status(404).json({ message: "Matrícula no encontrada" });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ message: "Error al buscar matrícula" });
    }
};

// GET /api/enrollments/student/:studentId — matrículas de un estudiante
const getEnrollmentsByStudent = async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT m.*,
                   c.nombre AS ciclo_nombre,
                   c.precio AS ciclo_precio,
                   COALESCE(p.pagado, 0) AS pagado,
                   (m.costo_total - COALESCE(p.pagado, 0)) AS saldo
            FROM matriculas m
            JOIN ciclos c     ON m.ciclo_id     = c.id
            LEFT JOIN (
                SELECT matricula_id, SUM(monto) AS pagado
                FROM pagos
                WHERE estado = 'Aprobado'
                GROUP BY matricula_id
            ) p ON p.matricula_id = m.id
            WHERE m.estudiante_id = ?
            ORDER BY m.id DESC
        `, [req.params.studentId]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: "Error al obtener matrículas del estudiante" });
    }
};

// POST /api/enrollments
const createEnrollment = async (req, res) => {
    const estudianteId = req.body.estudiante_id || req.body.student_id;
    const cicloId      = req.body.ciclo_id      || req.body.cycle_id;
    const fechaMatricula = req.body.fecha_matricula || new Date().toISOString().slice(0, 10);
    const observacion  = req.body.observacion || null;

    if (!estudianteId || !cicloId)
        return res.status(400).json({ message: "ID de estudiante y ciclo son obligatorios" });

    try {
        // Obtener precio del ciclo
        const [cicloRows] = await pool.query("SELECT precio FROM ciclos WHERE id = ? AND estado = 'Activo'", [cicloId]);
        if (cicloRows.length === 0)
            return res.status(404).json({ message: "Ciclo no encontrado o inactivo" });

        const costoTotal = Number(req.body.costo_total) || cicloRows[0].precio;

        const [result] = await pool.query(
            "INSERT INTO matriculas (estudiante_id, ciclo_id, costo_total, fecha_matricula, observacion) VALUES (?, ?, ?, ?, ?)",
            [estudianteId, cicloId, costoTotal, fechaMatricula, observacion]
        );

        const [rows] = await pool.query(`
            SELECT m.*, e.nombre AS estudiante_nombre, c.nombre AS ciclo_nombre
            FROM matriculas m
            JOIN estudiantes e ON m.estudiante_id = e.id
            JOIN ciclos c      ON m.ciclo_id      = c.id
            WHERE m.id = ?
        `, [result.insertId]);

        res.status(201).json({ message: "Matrícula registrada correctamente", enrollment: rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error al registrar matrícula" });
    }
};

// PUT /api/enrollments/:id
const updateEnrollment = async (req, res) => {
    try {
        const [existing] = await pool.query("SELECT * FROM matriculas WHERE id = ?", [req.params.id]);
        if (existing.length === 0)
            return res.status(404).json({ message: "Matrícula no encontrada" });

        const cur = existing[0];
        const estado      = req.body.estado      || cur.estado;
        const observacion = req.body.observacion !== undefined ? req.body.observacion : cur.observacion;
        const costoTotal  = req.body.costo_total !== undefined ? Number(req.body.costo_total) : cur.costo_total;

        const validStatuses = ["Activa", "Finalizada", "Anulada"];
        if (!validStatuses.includes(estado))
            return res.status(400).json({ message: "Estado no válido" });

        await pool.query(
            "UPDATE matriculas SET estado=?, observacion=?, costo_total=? WHERE id=?",
            [estado, observacion, costoTotal, req.params.id]
        );

        const [rows] = await pool.query(`
            SELECT m.*, e.nombre AS estudiante_nombre, c.nombre AS ciclo_nombre
            FROM matriculas m
            JOIN estudiantes e ON m.estudiante_id = e.id
            JOIN ciclos c      ON m.ciclo_id      = c.id
            WHERE m.id = ?
        `, [req.params.id]);

        res.json({ message: "Matrícula actualizada correctamente", enrollment: rows[0] });
    } catch (err) {
        res.status(500).json({ message: "Error al actualizar matrícula" });
    }
};

// DELETE /api/enrollments/:id
const deleteEnrollment = async (req, res) => {
    try {
        const [result] = await pool.query("DELETE FROM matriculas WHERE id = ?", [req.params.id]);
        if (result.affectedRows === 0)
            return res.status(404).json({ message: "Matrícula no encontrada" });
        res.json({ message: "Matrícula eliminada correctamente" });
    } catch (err) {
        if (err.code === "ER_ROW_IS_REFERENCED_2")
            return res.status(409).json({ message: "No se puede eliminar: la matrícula tiene pagos asociados" });
        res.status(500).json({ message: "Error al eliminar matrícula" });
    }
};

module.exports = {
    getEnrollments, getEnrollmentById, getEnrollmentsByStudent,
    createEnrollment, updateEnrollment, deleteEnrollment
};

