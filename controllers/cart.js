    const Cart = require("../models/Cart");

    class CartController {
    constructor() {
        this.model = new Cart();

        this.getMyCart = this.getMyCart.bind(this);
        this.addToCart = this.addToCart.bind(this);
        this.updateCartItem = this.updateCartItem.bind(this);
        this.removeFromCart = this.removeFromCart.bind(this);
        this.getAbandoned = this.getAbandoned.bind(this);
    }

    async getMyCart(req, res, next) {
        try {
        const userId = req.user.id;
        const items = await this.model.getCartByUser(userId);

        const total = items.reduce(
            (sum, row) => sum + Number(row.line_total),
            0
        );

        res.json({ success: true, data: { items, total } });
        } catch (err) {
        next(err);
        }
    }

    async addToCart(req, res, next) {
        try {
        const userId = req.user.id;
        const { offer_id, quantity } = req.body;

        if (!offer_id || !quantity) {
            return res.status(400).json({ message: "offer_id and quantity required" });
        }

        const item = await this.model.addOrUpdateItem(userId, offer_id, quantity);
        res.status(201).json({ success: true, data: item });
        } catch (err) {
        next(err);
        }
    }

    async updateCartItem(req, res, next) {
        try {
        const userId = req.user.id;
        const { offer_id, quantity } = req.body;

        const item = await this.model.updateItem(userId, offer_id, quantity);
        res.json({ success: true, data: item });
        } catch (err) {
        next(err);
        }
    }

    async removeFromCart(req, res, next) {
        try {
        const userId = req.user.id;
        const { offer_id } = req.body;

        const removed = await this.model.removeItem(userId, offer_id);
        res.json({ success: true, data: removed });
        } catch (err) {
        next(err);
        }
    }

    async getAbandoned(req, res, next) {
        try {
        const data = await this.model.getAllAbandonedCarts();
        res.json({ success: true, data });
        } catch (err) {
        next(err);
        }
    }
    }

    module.exports = new CartController();