const express = require("express");
const authGuard = require("../middlewares/authGuard");
const payments = require("../controllers/payment");

const router = express.Router();

router.post("/", authGuard, payments.create);

router.get("/order/:orderId", authGuard, payments.getByOrder);

router.get("/:id", authGuard, payments.getById);
router.patch("/:id", authGuard, payments.update);
router.delete("/:id", authGuard, payments.remove);

module.exports = router;