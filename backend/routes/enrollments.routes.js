const express = require("express");
const router  = express.Router();
const { verifyToken, onlyAdmin } = require("../middleware/auth");
const {
    getEnrollments, getEnrollmentById, getEnrollmentsByStudent,
    createEnrollment, updateEnrollment, deleteEnrollment
} = require("../controllers/enrollments.controller");

router.get("/",                        verifyToken, getEnrollments);
router.get("/:id",                     verifyToken, getEnrollmentById);
router.get("/student/:studentId",      verifyToken, getEnrollmentsByStudent);
router.post("/",                       verifyToken, onlyAdmin, createEnrollment);
router.put("/:id",                     verifyToken, onlyAdmin, updateEnrollment);
router.delete("/:id",                  verifyToken, onlyAdmin, deleteEnrollment);

module.exports = router;

