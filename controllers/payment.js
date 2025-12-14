    const { pool } = require("../db");
    const Payment = require("../models/Payment");
    const Order = require("../models/Order");

    /* CREATE */
    async function create(req, res, next) {
    try {
        const payment = await Payment.createPayment(req.body);
        res.status(201).json({ success: true, data: payment });
    } catch (err) {
        next(err);
    }
    }

    /* READ */
    async function getById(req, res, next) {
    try {
        const data = await Payment.getPaymentById(req.params.id);
        if (!data) return res.status(404).json({ message: "Payment not found" });
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    async function getByOrder(req, res, next) {
    try {
        const data = await Payment.getPaymentsByOrder(req.params.orderId);
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    /* UPDATE (✅ payment paid -> order paid + supplier paid + earnings) */
    async function update(req, res, next) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const payment = await Payment.updatePayment(req.params.id, req.body);

        // ✅ paid болох үед автоматаар урсгал
        if (payment && req.body.status === "paid") {
        // 1) order status paid
        await Order.updateOrderTx(client, payment.order_id, { status: "paid" });

        // 2) timeline log
        await Order.insertOrderTimelineTx(client, {
            order_id: payment.order_id,
            from_status: "pending",
            to_status: "paid",
            note_mn: "Төлбөр төлөгдсөн",
            changed_by_user_id: req.user?.id ?? null,
        });

        // 3) supplier_orders paid
        await Order.updateSupplierOrdersStatusTx(client, payment.order_id, "paid");

        // 4) supplier earnings + balances
        await Order.createSupplierEarningsAndUpdateBalancesTx(client, payment.order_id);
        }

        await client.query("COMMIT");
        res.json({ success: true, data: payment });
    } catch (err) {
        await client.query("ROLLBACK");
        next(err);
    } finally {
        client.release();
    }
    }

    /* DELETE */
    async function remove(req, res, next) {
    try {
        const data = await Payment.deletePayment(req.params.id);
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    module.exports = { create, getById, getByOrder, update, remove };