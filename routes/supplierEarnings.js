const express = require("express");
const authGuard = require("../middlewares/authGuard");
const requireRoles = require("../middlewares/roleGuard");
const ctrl = require("../controllers/supplierEarning");

const router = express.Router();

    function supplierOrAdmin(req, res, next) {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });
    if (req.user.is_supplier === true || req.user.is_admin === true) {
        return next();
    }
    return res.status(403).json({ message: "Эрх хүрэлцэхгүй байна" });
    }


router.get("/me", authGuard, supplierOrAdmin, ctrl.getMy);

router.post("/", authGuard, requireRoles(3), ctrl.create);
router.get("/", authGuard, requireRoles(3), ctrl.getAll);
router.get("/:id", authGuard, requireRoles(3), ctrl.getById);
router.patch("/:id", authGuard, requireRoles(3), ctrl.update);
router.delete("/:id", authGuard, requireRoles(3), ctrl.remove);

module.exports = router;