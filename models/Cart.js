    const { pool } = require("../db");

    class Cart {
    async getOrCreateCart(userId) {
        const res = await pool.query(
        `SELECT * FROM carts WHERE user_id = $1 AND deleted_at IS NULL`,
        [userId]
        );

        if (res.rowCount > 0) return res.rows[0];

        const created = await pool.query(
        `INSERT INTO carts (user_id)
        VALUES ($1)
        RETURNING *`,
        [userId]
        );

        return created.rows[0];
    }

    async getCartByUser(userId) {
        const res = await pool.query(
        `
        SELECT
            ci.id,
            ci.quantity,

            o.id AS offer_id,
            COALESCE(o.discount_price_mnt, o.regular_price_mnt) AS price_mnt,

            p.name_mn,
            s.business_name_mn,

            (COALESCE(o.discount_price_mnt, o.regular_price_mnt) * ci.quantity) AS line_total

        FROM carts c
        JOIN cart_items ci ON ci.cart_id = c.id
        JOIN supplier_offers o ON o.id = ci.offer_id
        JOIN product_variants v ON v.id = o.variant_id
        JOIN products p ON p.id = v.product_id
        JOIN suppliers s ON s.id = o.supplier_id

        WHERE c.user_id = $1
            AND c.deleted_at IS NULL
        ORDER BY ci.created_at DESC
        `,
        [userId]
        );

        return res.rows;
    }

    async addOrUpdateItem(userId, offerId, quantity) {
        const cart = await this.getOrCreateCart(userId);

        const existing = await pool.query(
        `SELECT id, quantity
        FROM cart_items
        WHERE cart_id = $1 AND offer_id = $2`,
        [cart.id, offerId]
        );

        if (existing.rowCount > 0) {
        const result = await pool.query(
            `
            UPDATE cart_items
            SET quantity = quantity + $1
            WHERE id = $2
            RETURNING *
            `,
            [quantity, existing.rows[0].id]
        );
        return result.rows[0];
        }

        const result = await pool.query(
        `
        INSERT INTO cart_items (cart_id, offer_id, quantity)
        VALUES ($1, $2, $3)
        RETURNING *
        `,
        [cart.id, offerId, quantity]
        );

        return result.rows[0];
    }

    async updateItem(userId, offerId, quantity) {
        const cart = await this.getOrCreateCart(userId);

        const res = await pool.query(
        `
        UPDATE cart_items
        SET quantity = $1
        WHERE cart_id = $2 AND offer_id = $3
        RETURNING *
        `,
        [quantity, cart.id, offerId]
        );

        return res.rows[0];
    }

    async removeItem(userId, offerId) {
        const cart = await this.getOrCreateCart(userId);

        const res = await pool.query(
        `
        DELETE FROM cart_items
        WHERE cart_id = $1 AND offer_id = $2
        RETURNING *
        `,
        [cart.id, offerId]
        );

        return res.rows[0];
    }

    async getAllAbandonedCarts() {
        const res = await pool.query(
        `
        SELECT
            c.id AS cart_id,
            c.user_id,
            u.email,
            ci.quantity,
            p.name_mn,
            o.regular_price_mnt,
            ci.created_at
        FROM carts c
        JOIN users u ON u.id = c.user_id
        JOIN cart_items ci ON ci.cart_id = c.id
        JOIN supplier_offers o ON o.id = ci.offer_id
        JOIN product_variants v ON v.id = o.variant_id
        JOIN products p ON p.id = v.product_id
        WHERE c.deleted_at IS NULL
        ORDER BY ci.created_at DESC
        `
        );

        return res.rows;
    }
    }

    module.exports = Cart;