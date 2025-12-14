    const { pool } = require("../db");
    const table = "payments";

    async function createPayment(dto) {
    const { rows } = await pool.query(
        `
        INSERT INTO ${table}
        (order_id, method_id, status, amount_mnt, paid_at)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
        `,
        [
        dto.order_id,
        dto.method_id,
        dto.status || "pending",
        dto.amount_mnt,
        dto.paid_at || null,
        ]
    );
    return rows[0];
    }

    async function getPaymentById(id) {
    const { rows } = await pool.query(
        `SELECT * FROM ${table} WHERE id = $1 AND deleted_at IS NULL`,
        [id]
    );
    return rows?.[0];
    }

    async function getPaymentsByOrder(orderId) {
    const { rows } = await pool.query(
        `
        SELECT *
        FROM ${table}
        WHERE order_id = $1 AND deleted_at IS NULL
        ORDER BY created_at DESC
        `,
        [orderId]
    );
    return rows;
    }

    async function updatePayment(id, dto) {
    const fields = [];
    const values = [];
    let i = 1;

    for (const [k, v] of Object.entries(dto)) {
        fields.push(`${k} = $${i++}`);
        values.push(v);
    }

    if (!fields.length) return getPaymentById(id);

    values.push(id);

    const { rows } = await pool.query(
        `
        UPDATE ${table}
        SET ${fields.join(", ")}, updated_at = NOW()
        WHERE id = $${i} AND deleted_at IS NULL
        RETURNING *
        `,
        values
    );

    return rows?.[0];
    }

    async function deletePayment(id) {
    await pool.query(
        `UPDATE ${table} SET deleted_at = NOW() WHERE id = $1`,
        [id]
    );
    return { success: true };
    }

    module.exports = {
    createPayment,
    getPaymentById,
    getPaymentsByOrder,
    updatePayment,
    deletePayment,
    };