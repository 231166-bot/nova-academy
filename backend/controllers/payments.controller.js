const pool = require("../config/db");

// GET /api/payments
const getPayments = async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT p.*,
                   e.nombre AS estudiante_nombre,
                   e.dni    AS estudiante_dni,
                   c.nombre AS ciclo_nombre
            FROM pagos p
            JOIN matriculas m  ON p.matricula_id = m.id
            JOIN estudiantes e ON m.estudiante_id = e.id
            JOIN ciclos c      ON m.ciclo_id      = c.id
            ORDER BY p.id DESC
        `);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error al obtener pagos" });
    }
};

// GET /api/payments/:id
const getPaymentById = async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT p.*,
                   e.nombre AS estudiante_nombre,
                   e.dni    AS estudiante_dni,
                   c.nombre AS ciclo_nombre
            FROM pagos p
            JOIN matriculas m  ON p.matricula_id = m.id
            JOIN estudiantes e ON m.estudiante_id = e.id
            JOIN ciclos c      ON m.ciclo_id      = c.id
            WHERE p.id = ?
        `, [req.params.id]);

        if (rows.length === 0)
            return res.status(404).json({ message: "Pago no encontrado" });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ message: "Error al buscar pago" });
    }
};

// POST /api/payments
const createPayment = async (req, res) => {
    const matriculaId = req.body.matricula_id || req.body.fee || null;
    const montoVal    = Number(req.body.amount ?? req.body.monto);
    const metodoVal   = req.body.method || req.body.metodo;
    const fechaVal    = req.body.date   || req.body.fecha || new Date().toISOString().slice(0, 10);
    const refVal      = req.body.referencia || req.body.receipt || null;

    if (!matriculaId)
        return res.status(400).json({ message: "El ID de matrícula es obligatorio" });
    if (!Number.isFinite(montoVal) || montoVal <= 0)
        return res.status(400).json({ message: "El monto debe ser mayor que cero" });

    const validMethods = ["Efectivo", "Yape", "Plin"];
    if (!validMethods.includes(metodoVal))
        return res.status(400).json({ message: "Método de pago no válido (Efectivo, Yape, Plin)" });

    // Verificar que la matrícula existe
    const [matRows] = await pool.query("SELECT id FROM matriculas WHERE id = ? AND estado = 'Activa'", [matriculaId]);
    if (matRows.length === 0)
        return res.status(404).json({ message: "Matrícula no encontrada o no activa" });

    // Pagos en efectivo se aprueban automáticamente
    const estadoInicial = metodoVal === "Efectivo" ? "Aprobado" : "Pendiente";

    try {
        const [result] = await pool.query(
            "INSERT INTO pagos (matricula_id, monto, metodo, fecha, estado, referencia) VALUES (?, ?, ?, ?, ?, ?)",
            [matriculaId, montoVal, metodoVal, fechaVal, estadoInicial, refVal]
        );

        const [rows] = await pool.query(`
            SELECT p.*,
                   e.nombre AS estudiante_nombre,
                   c.nombre AS ciclo_nombre
            FROM pagos p
            JOIN matriculas m  ON p.matricula_id = m.id
            JOIN estudiantes e ON m.estudiante_id = e.id
            JOIN ciclos c      ON m.ciclo_id      = c.id
            WHERE p.id = ?
        `, [result.insertId]);

        res.status(201).json({ message: "Pago registrado correctamente", payment: rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error al registrar pago" });
    }
};

// PUT /api/payments/:id
const updatePayment = async (req, res) => {
    try {
        const [existing] = await pool.query("SELECT * FROM pagos WHERE id = ?", [req.params.id]);
        if (existing.length === 0)
            return res.status(404).json({ message: "Pago no encontrado" });

        const cur = existing[0];

        const montoVal  = req.body.amount  !== undefined ? Number(req.body.amount)
                        : req.body.monto   !== undefined ? Number(req.body.monto)
                        : cur.monto;
        const metodoVal = req.body.method  || req.body.metodo || cur.metodo;
        const fechaVal  = req.body.date    || req.body.fecha  || cur.fecha;
        const refVal    = req.body.referencia ?? req.body.receipt ?? cur.referencia;
        const estadoVal = req.body.status  || req.body.estado || cur.estado;

        const validMethods  = ["Efectivo", "Yape", "Plin"];
        const validStatuses = ["Pendiente", "Aprobado", "Rechazado", "Anulado"];

        if (!Number.isFinite(montoVal) || montoVal <= 0)
            return res.status(400).json({ message: "Monto inválido" });
        if (!validMethods.includes(metodoVal))
            return res.status(400).json({ message: "Método no válido" });
        if (!validStatuses.includes(estadoVal))
            return res.status(400).json({ message: "Estado no válido" });

        await pool.query(
            "UPDATE pagos SET monto=?, metodo=?, fecha=?, estado=?, referencia=? WHERE id=?",
            [montoVal, metodoVal, fechaVal, estadoVal, refVal, req.params.id]
        );

        const [rows] = await pool.query(`
            SELECT p.*,
                   e.nombre AS estudiante_nombre,
                   c.nombre AS ciclo_nombre
            FROM pagos p
            JOIN matriculas m  ON p.matricula_id = m.id
            JOIN estudiantes e ON m.estudiante_id = e.id
            JOIN ciclos c      ON m.ciclo_id      = c.id
            WHERE p.id = ?
        `, [req.params.id]);

        res.json({ message: "Pago actualizado correctamente", payment: rows[0] });
    } catch (err) {
        res.status(500).json({ message: "Error al actualizar pago" });
    }
};

// PATCH /api/payments/:id/cancel  — anular sin eliminar
const cancelPayment = async (req, res) => {
    try {
        const [existing] = await pool.query("SELECT * FROM pagos WHERE id = ?", [req.params.id]);
        if (existing.length === 0)
            return res.status(404).json({ message: "Pago no encontrado" });
        if (existing[0].estado === "Anulado")
            return res.status(400).json({ message: "El pago ya está anulado" });

        await pool.query("UPDATE pagos SET estado = 'Anulado' WHERE id = ?", [req.params.id]);

        const [rows] = await pool.query(`
            SELECT p.*,
                   e.nombre AS estudiante_nombre,
                   c.nombre AS ciclo_nombre
            FROM pagos p
            JOIN matriculas m  ON p.matricula_id = m.id
            JOIN estudiantes e ON m.estudiante_id = e.id
            JOIN ciclos c      ON m.ciclo_id      = c.id
            WHERE p.id = ?
        `, [req.params.id]);

        res.json({ message: "Pago anulado correctamente", payment: rows[0] });
    } catch (err) {
        res.status(500).json({ message: "Error al anular pago" });
    }
};

// DELETE /api/payments/:id
const deletePayment = async (req, res) => {
    try {
        const [result] = await pool.query("DELETE FROM pagos WHERE id = ?", [req.params.id]);
        if (result.affectedRows === 0)
            return res.status(404).json({ message: "Pago no encontrado" });
        res.json({ message: "Pago eliminado correctamente" });
    } catch (err) {
        res.status(500).json({ message: "Error al eliminar pago" });
    }
};

module.exports = { getPayments, getPaymentById, createPayment, updatePayment, cancelPayment, deletePayment };
