    const { pool } = require("../db");

    /* CREATE product */
    async function createProduct(data) {
    const { name_mn, description_mn, base_sku, status } = data;

    const { rows } = await pool.query(
        `
        INSERT INTO products (name_mn, description_mn, base_sku, status)
        VALUES ($1, $2, $3, $4)
        RETURNING *
        `,
        [name_mn, description_mn ?? null, base_sku ?? null, status ?? "active"]
    );

    return rows[0];
    }

    /* INSERT into product_images */
    async function addProductImage({ product_id, image_url, alt_mn, sort_order }) {
    const { rows } = await pool.query(
        `
        INSERT INTO product_images (product_id, image_url, alt_mn, sort_order)
        VALUES ($1, $2, $3, $4)
        RETURNING *
        `,
        [product_id, image_url, alt_mn ?? null, sort_order ?? 0]
    );

    return rows[0];
    }

    /* READ ALL */
    async function getAllProducts() {
    const { rows } = await pool.query(
        `SELECT * FROM products WHERE deleted_at IS NULL ORDER BY id DESC`
    );
    return rows;
    }

    /* READ ONE */
    async function getProductById(id) {
    const { rows } = await pool.query(
        `SELECT * FROM products WHERE id = $1 AND deleted_at IS NULL`,
        [id]
    );
    return rows[0];
    }

    /* UPDATE */
    async function updateProduct(id, dto) {
    const fields = [];
    const values = [];
    let i = 1;

    for (const [k, v] of Object.entries(dto)) {
        fields.push(`${k} = $${i++}`);
        values.push(v);
    }

    if (!fields.length) return getProductById(id);

    values.push(id);

    const { rows } = await pool.query(
        `
        UPDATE products
        SET ${fields.join(", ")}, updated_at = NOW()
        WHERE id = $${i}
        RETURNING *
        `,
        values
    );

    return rows[0];
    }

    /* DELETE (soft delete) */
    async function deleteProduct(id) {
    await pool.query(`UPDATE products SET deleted_at = NOW() WHERE id = $1`, [id]);
    return { success: true };
    }

    module.exports = {
    createProduct,
    addProductImage,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    };