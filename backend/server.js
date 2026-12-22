require("dotenv").config();
const express = require("express");
const cors    = require("cors");

const authRoutes       = require("./routes/auth.routes");
const studentsRoutes   = require("./routes/students.routes");
const cyclesRoutes     = require("./routes/cycles.routes");
const paymentsRoutes   = require("./routes/payments.routes");
const enrollmentsRoutes = require("./routes/enrollments.routes");

// Iniciar conexión a MySQL
require("./config/db");

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Middlewares ──────────────────────────────────────────────
app.use(cors({
    origin: true, // Refleja dinámicamente el origen de la solicitud (localhost:5173, 5174, etc.)
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

// ── Ruta raíz ────────────────────────────────────────────────
app.get("/", (req, res) => {
    res.json({ message: "NOVA Academy API v3 — MySQL + JWT", version: "3.0.0" });
});

// ── Health check ─────────────────────────────────────────────
app.get("/api/health", (req, res) => {
    res.json({ status: "OK", message: "Servidor funcionando correctamente", db: "MySQL" });
});

// ── Rutas ────────────────────────────────────────────────────
app.use("/api/auth",        authRoutes);
app.use("/api/students",   studentsRoutes);
app.use("/api/cycles",     cyclesRoutes);
app.use("/api/payments",   paymentsRoutes);
app.use("/api/enrollments", enrollmentsRoutes);

// ── 404 handler ───────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ message: "Ruta no encontrada" });
});

// ── Error handler ─────────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error("Error no controlado:", err);
    res.status(500).json({ message: "Error interno del servidor" });
});

// ── Iniciar servidor ─────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`\n🚀 NOVA Academy API v3: http://localhost:${PORT}`);
    console.log(`   Base de datos: MySQL — ${process.env.DB_NAME}`);
    console.log(`   Autenticación: JWT (${process.env.JWT_EXPIRES_IN})\n`);
});
