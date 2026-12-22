const express = require("express");
const router  = express.Router();
const { verifyToken, onlyAdmin } = require("../middleware/auth");
const {
    getCycles, getCycleById,
    createCycle, updateCycle, deleteCycle
} = require("../controllers/cycles.controller");

// GET ciclos es público para el catálogo y la página de inicio
router.get("/",     getCycles);
router.get("/:id",  getCycleById);
router.post("/",    verifyToken, onlyAdmin, createCycle);
router.put("/:id",  verifyToken, onlyAdmin, updateCycle);
router.delete("/:id", verifyToken, onlyAdmin, deleteCycle);

module.exports = router;
