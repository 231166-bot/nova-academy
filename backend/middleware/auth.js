const jwt = require("jsonwebtoken");

// Verificar que el token JWT sea válido
const verifyToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; // Bearer <token>

    if (!token) {
        return res.status(401).json({ message: "Acceso denegado: token no proporcionado" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // { id, email, rol }
        next();
    } catch (err) {
        return res.status(403).json({ message: "Token inválido o expirado" });
    }
};

// Solo administradores pueden acceder
const onlyAdmin = (req, res, next) => {
    if (req.user?.rol !== "admin") {
        return res.status(403).json({ message: "Acceso denegado: se requiere rol de administrador" });
    }
    next();
};

// Solo el propio estudiante o un admin puede acceder
const selfOrAdmin = (req, res, next) => {
    const { rol, id } = req.user || {};
    const targetId = Number(req.params.id);

    if (rol === "admin" || id === targetId) {
        return next();
    }
    return res.status(403).json({ message: "Acceso denegado" });
};

module.exports = { verifyToken, onlyAdmin, selfOrAdmin };

