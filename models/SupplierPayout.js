    const { pool } = require("../db");
    const table = "supplier_payouts";

    async function getSupplierIdByUserId(userId) {
    const { rows } = await pool.query(
        `SELECT id FROM suppliers WHERE user_id = $1 AND deleted_at IS NULL`,
        [userId]
    );
    return rows?.[0]?.id || null;
    }

    /* CREATE payout (admin) + supplier.balance_mnt бууруулна (TX) */
    async function createPayout(dto) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const s = await client.query(
        `SELECT id, balance_mnt FROM suppliers WHERE id = $1 AND deleted_at IS NULL`,
        [dto.supplier_id]
        );
        if (s.rowCount === 0) throw new Error("Supplier not found");

        const balance = Number(s.rows[0].balance_mnt);
        const amount = Number(dto.amount_mnt);
        if (amount <= 0) throw new Error("Amount must be > 0");
        if (balance < amount) throw new Error("Supplier balance хүрэлцэхгүй байна");

        const { rows } = await client.query(
        `
        INSERT INTO ${table} (supplier_id, amount_mnt, bank_txn_ref, status, paid_at)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
        `,
        [
            dto.supplier_id,
            dto.amount_mnt,
            dto.bank_txn_ref || null,
            dto.status || "pending",
            dto.paid_at || null,
        ]
        );

        await client.query(
        `
        UPDATE suppliers
        SET balance_mnt = balance_mnt - $2,
            updated_at = NOW()
        WHERE id = $1 AND deleted_at IS NULL
        `,
        [dto.supplier_id, dto.amount_mnt]
        );

        await client.query("COMMIT");
        return rows[0];
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
    }

    /* READ */
    async function getById(id) {
    const { rows } = await pool.query(
        `
        SELECT sp.*, s.business_name_mn
        FROM ${table} sp
        JOIN suppliers s ON s.id = sp.supplier_id
        WHERE sp.id = $1 AND sp.deleted_at IS NULL
        `,
        [id]
    );
    return rows?.[0];
    }

    async function getAll() {
    const { rows } = await pool.query(
        `
        SELECT sp.*, s.business_name_mn
        FROM ${table} sp
        JOIN suppliers s ON s.id = sp.supplier_id
        WHERE sp.deleted_at IS NULL
        ORDER BY sp.created_at DESC
        `
    );
    return rows;
    }

    async function getMine(userId) {
    const supplierId = await getSupplierIdByUserId(userId);
    if (!supplierId) return [];

    const { rows } = await pool.query(
        `
        SELECT *
        FROM ${table}
        WHERE supplier_id = $1 AND deleted_at IS NULL
        ORDER BY created_at DESC
        `,
        [supplierId]
    );
    return rows;
    }

    /* UPDATE */
    async function updatePayout(id, dto) {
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
    async function removePayout(id) {
    await pool.query(`UPDATE ${table} SET deleted_at = NOW() WHERE id = $1`, [id]);
    return { success: true };
    }

    module.exports = {
    createPayout,
    getById,
    getAll,
    getMine,
    updatePayout,
    removePayout,
    };