    const express = require("express");
    const cartController = require("../controllers/cart");
    const authGuard = require("../middlewares/authGuard");
    const requireRoles = require("../middlewares/roleGuard");

    const router = express.Router();

    router.get("/", authGuard, cartController.getMyCart);
    router.post("/", authGuard, cartController.addToCart);
    router.patch("/", authGuard, cartController.updateCartItem);
    router.delete("/", authGuard, cartController.removeFromCart);

    // admin
    router.get(
    "/admin/abandoned",
    authGuard,
    requireRoles(10),
    cartController.getAbandoned
    );

    module.exports = router;