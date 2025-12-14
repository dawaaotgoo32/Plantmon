const express = require("express");
const controller = require("../controllers/categories");
const authGuard = require("../middlewares/authGuard");
const requireRoles = require("../middlewares/roleGuard");

const router = express.Router();

router.post("/", authGuard, requireRoles(3), controller.create);
router.get("/", controller.getAll);
router.get("/:id", controller.getById);
router.put("/:id", authGuard, requireRoles(3), controller.update);
router.delete("/:id", authGuard, requireRoles(3), controller.remove);

module.exports = router;