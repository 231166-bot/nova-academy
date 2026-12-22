const express = require("express");
const router  = express.Router();
const { verifyToken, onlyAdmin } = require("../middleware/auth");
const {
    getPayments, getPaymentById,
    createPayment, updatePayment, cancelPayment, deletePayment
} = require("../controllers/payments.controller");

router.get("/",              verifyToken, getPayments);
router.get("/:id",           verifyToken, getPaymentById);
router.post("/",             verifyToken, onlyAdmin, createPayment);
router.put("/:id",           verifyToken, onlyAdmin, updatePayment);
router.patch("/:id/cancel",  verifyToken, onlyAdmin, cancelPayment);
router.delete("/:id",        verifyToken, onlyAdmin, deletePayment);

module.exports = router;
