    const { pool } = require("../db");

    async function createCategory({ parent_id, name_mn, name_en, slug }) {
    const { rows } = await pool.query(
        `
        INSERT INTO categories (parent_id, name_mn, name_en, slug)
        VALUES ($1, $2, $3, $4)
        RETURNING *
        `,
        [parent_id ?? null, name_mn, name_en ?? null, slug ?? null]
    );

    return rows[0];
    }

    async function getAllCategories() {
    const { rows } = await pool.query(
        `SELECT * FROM categories WHERE deleted_at IS NULL ORDER BY id DESC`
    );
    return rows;
    }

    async function getCategoryById(id) {
    const { rows } = await pool.query(
        `SELECT * FROM categories WHERE id = $1 AND deleted_at IS NULL`,
        [id]
    );
    return rows[0];
    }

    async function updateCategory(id, dto) {
    const fields = [];
    const values = [];
    let i = 1;

    for (const [key, value] of Object.entries(dto)) {
        fields.push(`${key} = $${i++}`);
        values.push(value);
    }

    if (!fields.length) return getCategoryById(id);

    values.push(id);

    const { rows } = await pool.query(
        `
        UPDATE categories
        SET ${fields.join(", ")}, updated_at = NOW()
        WHERE id = $${i}
        RETURNING *
        `,
        values
    );

    return rows[0];
    }

    async function deleteCategory(id) {
    await pool.query(`UPDATE categories SET deleted_at = NOW() WHERE id = $1`, [id]);
    return { success: true };
    }

    module.exports = {
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory,
    };