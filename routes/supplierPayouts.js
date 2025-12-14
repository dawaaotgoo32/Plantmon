const express = require("express");
const authGuard = require("../middlewares/authGuard");
const requireRoles = require("../middlewares/roleGuard");
const ctrl = require("../controllers/supplierPayout");

const router = express.Router();

// supplier (30) эсвэл admin (10): өөрийн payouts
router.get("/", authGuard, requireRoles(2, 3), ctrl.getMy);

// admin only CRUD
router.post("/", authGuard, requireRoles(3), ctrl.create);
router.get("/", authGuard, requireRoles(3), ctrl.getAll);
router.get("/:id", authGuard, requireRoles(3), ctrl.getById);
router.patch("/:id", authGuard, requireRoles(3), ctrl.update);
router.delete("/:id", authGuard, requireRoles(3), ctrl.remove);

module.exports = router;