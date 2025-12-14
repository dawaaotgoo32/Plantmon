    const { pool } = require("../db");
    const table = "supplier_earnings";

    async function getSupplierIdByUserId(userId) {
    const { rows } = await pool.query(
        `SELECT id FROM suppliers WHERE user_id = $1 AND deleted_at IS NULL`,
        [userId]
    );
    return rows?.[0]?.id || null;
    }

    /* CREATE */
    async function createEarning(dto) {
    const { rows } = await pool.query(
        `
        INSERT INTO ${table} (supplier_id, order_id, amount_mnt, status)
        VALUES ($1, $2, $3::numeric(12,2), $4)
        RETURNING *
        `,
        [dto.supplier_id, dto.order_id, dto.amount_mnt, dto.status || "pending"]
    );
    return rows[0];
    }

    /* READ */
    async function getById(id) {
    const { rows } = await pool.query(
        `SELECT * FROM ${table} WHERE id = $1 AND deleted_at IS NULL`,
        [id]
    );
    return rows?.[0];
    }

    async function getAll() {
    const { rows } = await pool.query(
        `
        SELECT se.*, s.business_name_mn
        FROM ${table} se
        JOIN suppliers s ON s.id = se.supplier_id
        WHERE se.deleted_at IS NULL
        ORDER BY se.created_at DESC
        `
    );
    return rows;
    }

    async function getMine(userId) {
    const supplierId = await getSupplierIdByUserId(userId);
    if (!supplierId) return [];

    const { rows } = await pool.query(
        `
        SELECT se.*, o.order_code
        FROM ${table} se
        JOIN orders o ON o.id = se.order_id
        WHERE se.supplier_id = $1 AND se.deleted_at IS NULL
        ORDER BY se.created_at DESC
        `,
        [supplierId]
    );
    return rows;
    }

    /* UPDATE */
    async function updateEarning(id, dto) {
    const fields = [];
    const values = [];
    let i = 1;

    for (const [k, v] of Object.entries(dto)) {
        fields.push(`${k} = $${i++}`);
        values.push(v);
    }
    if (!fields.length) return getById(id);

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

    /* DELETE (soft) */
    async function removeEarning(id) {
    await pool.query(`UPDATE ${table} SET deleted_at = NOW() WHERE id = $1`, [id]);
    return { success: true };
    }

    module.exports = {
    createEarning,
    getById,
    getAll,
    getMine,
    updateEarning,
    removeEarning,
    };