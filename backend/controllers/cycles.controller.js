const pool = require("../config/db");

// GET /api/cycles
const getCycles = async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM ciclos ORDER BY id");
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: "Error al obtener ciclos" });
    }
};

// GET /api/cycles/:id
const getCycleById = async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM ciclos WHERE id = ?", [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: "Ciclo no encontrado" });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ message: "Error al buscar ciclo" });
    }
};

// POST /api/cycles
const createCycle = async (req, res) => {
    const name    = (req.body.name   || req.body.nombre  || "").trim();
    const price   = Number(req.body.price  ?? req.body.precio ?? req.body.costo);
    const horario = (req.body.horario || "Lunes a viernes").trim();

    if (!name || !Number.isFinite(price) || price <= 0) {
        return res.status(400).json({ message: "Nombre y precio válido son obligatorios" });
    }

    try {
        const [result] = await pool.query(
            "INSERT INTO ciclos (nombre, precio, horario) VALUES (?, ?, ?)",
            [name, price, horario]
        );
        const [rows] = await pool.query("SELECT * FROM ciclos WHERE id = ?", [result.insertId]);
        res.status(201).json({ message: "Ciclo registrado correctamente", cycle: rows[0] });
    } catch (err) {
        res.status(500).json({ message: "Error al registrar ciclo" });
    }
};

// PUT /api/cycles/:id
const updateCycle = async (req, res) => {
    try {
        const [existing] = await pool.query("SELECT * FROM ciclos WHERE id = ?", [req.params.id]);
        if (existing.length === 0) return res.status(404).json({ message: "Ciclo no encontrado" });

        const cur     = existing[0];
        const name    = (req.body.name   || req.body.nombre  || cur.nombre).trim();
        const price   = req.body.price !== undefined ? Number(req.body.price) : (req.body.precio !== undefined ? Number(req.body.precio) : cur.precio);
        const horario = (req.body.horario || cur.horario).trim();
        const estado  = req.body.estado || req.body.status || cur.estado;

        if (!Number.isFinite(price) || price <= 0) {
            return res.status(400).json({ message: "El precio debe ser mayor que cero" });
        }

        await pool.query(
            "UPDATE ciclos SET nombre=?, precio=?, horario=?, estado=? WHERE id=?",
            [name, price, horario, estado, req.params.id]
        );

        const [rows] = await pool.query("SELECT * FROM ciclos WHERE id = ?", [req.params.id]);
        res.json({ message: "Ciclo actualizado correctamente", cycle: rows[0] });
    } catch (err) {
        res.status(500).json({ message: "Error al actualizar ciclo" });
    }
};

// DELETE /api/cycles/:id
const deleteCycle = async (req, res) => {
    try {
        const [result] = await pool.query("DELETE FROM ciclos WHERE id = ?", [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Ciclo no encontrado" });
        res.json({ message: "Ciclo eliminado correctamente" });
    } catch (err) {
        res.status(500).json({ message: "Error al eliminar ciclo" });
    }
};

module.exports = { getCycles, getCycleById, createCycle, updateCycle, deleteCycle };
