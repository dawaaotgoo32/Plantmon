    const express = require("express");
    const controller = require("../controllers/products");
    const authGuard = require("../middlewares/authGuard");
    const requireRoles = require("../middlewares/roleGuard");
    const { uploadProductImage } = require("../utils/upload");

    const router = express.Router();

    router.post(
    "/",
    authGuard,
    requireRoles(3), // ✅ admin role_id = 3
    uploadProductImage.single("image"),
    controller.create
    );

    // Public reads
    router.get("/", controller.getAll);
    router.get("/:id", controller.getById);

    // Admin only update/delete
    router.put("/:id", authGuard, requireRoles(3), controller.update);
    router.delete("/:id", authGuard, requireRoles(3), controller.remove);

    module.exports = router;