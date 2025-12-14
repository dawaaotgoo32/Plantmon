    const { pool } = require("../db");
    const table = "shipments";

    async function getSupplierIdByUserId(userId) {
    const { rows } = await pool.query(
        `SELECT id FROM suppliers WHERE user_id = $1 AND deleted_at IS NULL`,
        [userId]
    );
    return rows?.[0]?.id || null;
    }

    /* CREATE */
    async function createShipment(dto) {
    const { rows } = await pool.query(
        `
        INSERT INTO ${table}
        (supplier_order_id, shipping_method_id, address_id, tracking_number, status, shipped_at, delivered_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7)
        RETURNING *
        `,
        [
        dto.supplier_order_id,
        dto.shipping_method_id,
        dto.address_id ?? null,
        dto.tracking_number ?? null,
        dto.status || "pending",
        dto.shipped_at ?? null,
        dto.delivered_at ?? null,
        ]
    );
    return rows[0];
    }

    /* READ */
    async function getById(id) {
    const { rows } = await pool.query(
        `
        SELECT s.*, sm.name_mn AS shipping_method_name_mn
        FROM ${table} s
        JOIN shipping_methods sm ON sm.id = s.shipping_method_id
        WHERE s.id = $1 AND s.deleted_at IS NULL
        `,
        [id]
    );
    return rows?.[0];
    }

    async function getAll() {
    const { rows } = await pool.query(
        `
        SELECT s.*, sm.name_mn AS shipping_method_name_mn,
            so.order_id, so.supplier_id
        FROM ${table} s
        JOIN shipping_methods sm ON sm.id = s.shipping_method_id
        JOIN supplier_orders so ON so.id = s.supplier_order_id
        WHERE s.deleted_at IS NULL
        ORDER BY s.created_at DESC
        `
    );
    return rows;
    }

    async function getMine(userId) {
    const supplierId = await getSupplierIdByUserId(userId);
    if (!supplierId) return [];

    const { rows } = await pool.query(
        `
        SELECT s.*, sm.name_mn AS shipping_method_name_mn, so.order_id
        FROM ${table} s
        JOIN shipping_methods sm ON sm.id = s.shipping_method_id
        JOIN supplier_orders so ON so.id = s.supplier_order_id
        WHERE s.deleted_at IS NULL
        AND so.supplier_id = $1
        ORDER BY s.created_at DESC
        `,
        [supplierId]
    );
    return rows;
    }
    async function updateShipment(id, dto) {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const fields = [];
        const values = [];
        let i = 1;

        for (const [k, v] of Object.entries(dto)) {
        fields.push(`${k} = $${i++}`);
        values.push(v);
        }

        if (!fields.length) {
        throw new Error("No fields provided for update");
        }

        values.push(id);

        const shipmentRes = await client.query(
        `
        UPDATE shipments
        SET ${fields.join(", ")}, updated_at = NOW()
        WHERE id = $${i} AND deleted_at IS NULL
        RETURNING *
        `,
        values
        );

        if (shipmentRes.rowCount === 0) {
        throw new Error("Shipment not found or already deleted");
        }

        const shipment = shipmentRes.rows[0];

        // ✅ Sync supplier_orders
        await client.query(
        `
        UPDATE supplier_orders
        SET delivery_status = $1,
            updated_at = NOW()
        WHERE id = $2
        `,
        [shipment.status, shipment.supplier_order_id]
        );

        // ✅ Auto-complete order if all delivered
        await client.query(
        `
        UPDATE orders o
        SET status = 'completed',
            updated_at = NOW()
        WHERE o.id = (
            SELECT order_id FROM supplier_orders WHERE id = $1
        )
        AND NOT EXISTS (
            SELECT 1
            FROM supplier_orders so
            WHERE so.order_id = o.id
            AND so.delivery_status != 'delivered'
        )
        `,
        [shipment.supplier_order_id]
        );

        await client.query("COMMIT");
        return shipment;

    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
    }

    /* DELETE */
    async function deleteShipment(id) {
    await pool.query(
        `UPDATE ${table} SET deleted_at = NOW() WHERE id = $1`,
        [id]
    );
    return { success: true };
    }

    module.exports = {
    createShipment,
    getById,
    getAll,
    getMine,
    updateShipment,
    deleteShipment,
    };