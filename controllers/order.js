    const Order = require("../models/Order");

    /* CREATE */
    async function create(req, res, next) {
    try {
        const data = await Order.createOrderFromCart(req.user.id);
        res.status(201).json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    /* READ – my orders */
    async function getMyOrders(req, res, next) {
    try {
        const data = await Order.getOrdersByUser(req.user.id);
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    /* READ – single order */
    async function getById(req, res, next) {
    try {
        const data = await Order.getOrderById(req.params.id);
        if (!data) return res.status(404).json({ message: "Order not found" });
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    /* READ – order shipments (customer tracking) */
    async function getOrderShipments(req, res, next) {
    try {
        const orderId = req.params.id;

        const order = await Order.getOrderById(orderId);
        if (!order) {
        return res.status(404).json({ message: "Order not found" });
        }

        if (!req.user.is_admin && String(order.user_id) !== String(req.user.id)) {
        return res.status(403).json({ message: "Эрх хүрэлцэхгүй байна" });
        }

        const shipments = await Order.getShipmentsByOrderId(orderId);

        res.json({ success: true, data: shipments });
    } catch (err) {
        next(err);
    }
    }

    /* UPDATE */
    async function update(req, res, next) {
    try {
        const data = await Order.updateOrder(req.params.id, req.body);
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    /* DELETE */
    async function remove(req, res, next) {
    try {
        await Order.deleteOrder(req.params.id);
        res.json({ success: true });
    } catch (err) {
        next(err);
    }
    }

    module.exports = {
    create,
    getMyOrders,
    getById,
    getOrderShipments,
    update,
    remove,
    };