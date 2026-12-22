const pool = require("../config/db");

// GET /api/students
const getStudents = async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT e.*,
                   c.nombre AS ciclo_nombre,
                   c.precio AS ciclo_precio
            FROM estudiantes e
            LEFT JOIN (
                SELECT m.estudiante_id, ci.nombre, ci.precio
                FROM matriculas m
                JOIN ciclos ci ON m.ciclo_id = ci.id
                WHERE m.estado = 'Activa'
                ORDER BY m.id DESC
            ) c ON c.estudiante_id = e.id
            ORDER BY e.id
        `);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error al obtener estudiantes" });
    }
};

// GET /api/students/:id
const getStudentById = async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT * FROM estudiantes WHERE id = ?",
            [req.params.id]
        );
        if (rows.length === 0) {
            return res.status(404).json({ message: "Estudiante no encontrado" });
        }
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ message: "Error al buscar estudiante" });
    }
};

// POST /api/students
const createStudent = async (req, res) => {
    const name  = (req.body.name   || req.body.nombre   || "").trim();
    const email = (req.body.email  || req.body.correo   || "").trim();
    const dni   = (req.body.dni    || "").trim();
    const phone = (req.body.phone  || req.body.telefono || "999999999").trim();

    if (!name)  return res.status(400).json({ message: "El nombre es obligatorio" });
    if (!email) return res.status(400).json({ message: "El email es obligatorio" });
    if (!dni || !/^\d{8}$/.test(dni))
        return res.status(400).json({ message: "El DNI debe tener exactamente 8 dígitos" });

    try {
        const [result] = await pool.query(
            "INSERT INTO estudiantes (nombre, dni, email, telefono) VALUES (?, ?, ?, ?)",
            [name, dni, email, phone]
        );
        const [rows] = await pool.query("SELECT * FROM estudiantes WHERE id = ?", [result.insertId]);
        res.status(201).json({ message: "Estudiante registrado correctamente", student: rows[0] });
    } catch (err) {
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ message: "El DNI ya está registrado" });
        }
        console.error(err);
        res.status(500).json({ message: "Error al registrar estudiante" });
    }
};

// PUT /api/students/:id
const updateStudent = async (req, res) => {
    try {
        const [existing] = await pool.query("SELECT * FROM estudiantes WHERE id = ?", [req.params.id]);
        if (existing.length === 0)
            return res.status(404).json({ message: "Estudiante no encontrado" });

        const cur   = existing[0];
        const name  = (req.body.name   || req.body.nombre   || cur.nombre).trim();
        const email = (req.body.email  || req.body.correo   || cur.email).trim();
        const dni   = (req.body.dni    !== undefined ? req.body.dni : cur.dni).trim();
        const phone = (req.body.phone  || req.body.telefono || cur.telefono).trim();
        const estado = req.body.estado || req.body.status || cur.estado;

        if (dni && !/^\d{8}$/.test(dni))
            return res.status(400).json({ message: "El DNI debe tener exactamente 8 dígitos" });

        await pool.query(
            "UPDATE estudiantes SET nombre=?, email=?, dni=?, telefono=?, estado=? WHERE id=?",
            [name, email, dni, phone, estado, req.params.id]
        );
        const [rows] = await pool.query("SELECT * FROM estudiantes WHERE id = ?", [req.params.id]);
        res.json({ message: "Estudiante actualizado correctamente", student: rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error al actualizar estudiante" });
    }
};

// DELETE /api/students/:id
const deleteStudent = async (req, res) => {
    try {
        const [result] = await pool.query("DELETE FROM estudiantes WHERE id = ?", [req.params.id]);
        if (result.affectedRows === 0)
            return res.status(404).json({ message: "Estudiante no encontrado" });
        res.json({ message: "Estudiante eliminado correctamente" });
    } catch (err) {
        if (err.code === "ER_ROW_IS_REFERENCED_2")
            return res.status(409).json({ message: "No se puede eliminar: el estudiante tiene matrículas asociadas" });
        res.status(500).json({ message: "Error al eliminar estudiante" });
    }
};

module.exports = { getStudents, getStudentById, createStudent, updateStudent, deleteStudent };
