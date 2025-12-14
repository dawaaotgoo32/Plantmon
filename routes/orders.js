const express = require("express");
const authGuard = require("../middlewares/authGuard");
const requireRoles = require("../middlewares/roleGuard");
const ctrl = require("../controllers/order"); 

const router = express.Router();
router.post("/", authGuard, ctrl.create);
router.get("/me", authGuard, ctrl.getMyOrders);
router.get("/:id", authGuard, ctrl.getById);
router.get("/:id/shipments", authGuard, ctrl.getOrderShipments);
router.patch("/:id", authGuard, requireRoles(3), ctrl.update);
router.delete("/:id", authGuard, requireRoles(3), ctrl.remove);

module.exports = router;