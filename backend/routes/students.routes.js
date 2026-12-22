const express = require("express");
const router  = express.Router();
const { verifyToken, onlyAdmin } = require("../middleware/auth");
const {
    getStudents, getStudentById,
    createStudent, updateStudent, deleteStudent
} = require("../controllers/students.controller");

router.get("/",     verifyToken, getStudents);
router.get("/:id",  verifyToken, getStudentById);
router.post("/",    verifyToken, onlyAdmin, createStudent);
router.put("/:id",  verifyToken, onlyAdmin, updateStudent);
router.delete("/:id", verifyToken, onlyAdmin, deleteStudent);

module.exports = router;
