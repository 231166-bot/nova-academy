const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

// POST /api/auth/login
const login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email y contraseña son obligatorios" });
    }

    try {
        const [rows] = await pool.query(
            "SELECT * FROM usuarios WHERE email = ? AND activo = 1",
            [email.trim().toLowerCase()]
        );

        if (rows.length === 0) {
            return res.status(401).json({ message: "Credenciales incorrectas" });
        }

        const user = rows[0];
        const valid = await bcrypt.compare(password, user.password);

        if (!valid) {
            return res.status(401).json({ message: "Credenciales incorrectas" });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, rol: user.rol, nombre: user.nombre },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
        );

        return res.json({
            message: "Sesión iniciada correctamente",
            token,
            user: {
                id: user.id,
                nombre: user.nombre,
                email: user.email,
                rol: user.rol
            }
        });

    } catch (err) {
        console.error("Error en login:", err);
        res.status(500).json({ message: "Error interno del servidor" });
    }
};

// POST /api/auth/register  (registro de estudiantes / e-commerce)
const register = async (req, res) => {
    const { nombre, email, password, dni = "", telefono = "999999999" } = req.body;
    const rol = "estudiante"; // El registro público siempre asigna rol estudiante

    if (!nombre || !email || !password) {
        return res.status(400).json({ message: "Nombre, email y contraseña son obligatorios" });
    }

    try {
        const cleanEmail = email.trim().toLowerCase();
        const [existing] = await pool.query(
            "SELECT id FROM usuarios WHERE email = ?",
            [cleanEmail]
        );

        if (existing.length > 0) {
            return res.status(409).json({ message: "El correo electrónico ya se encuentra registrado" });
        }

        const cleanDni = dni.trim() || String(Math.floor(10000000 + Math.random() * 90000000));

        if (dni.trim()) {
            const [existingDni] = await pool.query(
                "SELECT id FROM estudiantes WHERE dni = ?",
                [cleanDni]
            );
            if (existingDni.length > 0) {
                return res.status(409).json({ message: "El DNI ingresado ya está registrado" });
            }
        }

        const hash = await bcrypt.hash(password, 10);

        const [result] = await pool.query(
            "INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)",
            [nombre.trim(), cleanEmail, hash, rol]
        );

        const userId = result.insertId;

        // Crear perfil de estudiante enlazado
        try {
            await pool.query(
                "INSERT INTO estudiantes (usuario_id, nombre, dni, email, telefono) VALUES (?, ?, ?, ?, ?)",
                [userId, nombre.trim(), cleanDni, cleanEmail, telefono.trim() || "999999999"]
            );
        } catch (studentErr) {
            console.warn("Aviso al crear perfil estudiante:", studentErr.message);
        }

        // Generar JWT para login directo
        const token = jwt.sign(
            { id: userId, email: cleanEmail, rol, nombre: nombre.trim() },
            process.env.JWT_SECRET || "secreto_super_seguro_jwt_2026",
            { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
        );

        res.status(201).json({
            message: "Cuenta creada exitosamente",
            token,
            user: { id: userId, nombre: nombre.trim(), email: cleanEmail, rol }
        });

    } catch (err) {
        console.error("Error en register:", err);
        res.status(500).json({ message: "Error interno del servidor al registrarse" });
    }
};

// GET /api/auth/me  — devuelve el usuario autenticado
const me = async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT id, nombre, email, rol, creado_en FROM usuarios WHERE id = ?",
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: "Usuario no encontrado" });
        }

        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ message: "Error interno del servidor" });
    }
};

module.exports = { login, register, me };

