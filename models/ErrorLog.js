 const { pool } = require("../db");

    async function writeErrorLog({ error_type, endpoint, user_id, message, stack }) {
    const { rows } = await pool.query(
        `
        INSERT INTO public.logs (error_type, endpoint, user_id, message, stack)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, occurred_at
        `,
        [
        error_type || "Error",
        endpoint || "UNKNOWN",
        user_id ?? null,
        message || null,
        stack || null,
        ]
    );

    return rows?.[0];
    }

    module.exports = { writeErrorLog };