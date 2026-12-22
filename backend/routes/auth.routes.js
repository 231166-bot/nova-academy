const express = require("express");
const router  = express.Router();
const { login, register, me } = require("../controllers/auth.controller");
const { verifyToken, onlyAdmin } = require("../middleware/auth");

// POST /api/auth/login  — público
router.post("/login", login);

// POST /api/auth/register — público para estudiantes
router.post("/register", register);

// GET /api/auth/me — cualquier usuario autenticado
router.get("/me", verifyToken, me);

module.exports = router;

