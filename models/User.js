const { pool } = require("../db");

    async function getAuthByPhone(phone) {
    const { rows } = await pool.query(
        `
        SELECT 
        uai.*,
        u.account_status,
        u.is_admin,
        u.is_supplier,
        u.id AS user_id
        FROM user_auth_identities uai
        JOIN users u ON u.id = uai.user_id
        WHERE uai.phone = $1
        AND uai.deleted_at IS NULL
        AND u.deleted_at IS NULL
        `,
        [phone]
    );
    return rows[0];
    }

    async function createUserAccount(is_admin = false, is_supplier = false) {
    const { rows } = await pool.query(
        `
        INSERT INTO users (account_status, is_admin, is_supplier)
        VALUES ('active', $1, $2)
        RETURNING id
        `,
        [is_admin, is_supplier]
    );
    return rows[0];
    }

    async function createUserAuthIdentity({ user_id, phone, password_hash }) {
    const { rows } = await pool.query(
        `
        INSERT INTO user_auth_identities (user_id, phone, password_hash)
        VALUES ($1, $2, $3)
        RETURNING *
        `,
        [user_id, phone, password_hash]
    );
    return rows[0];
    }

    async function createSession(user_id, token) {
    await pool.query(
        `
        INSERT INTO user_sessions (user_id, session_token)
        VALUES ($1, $2)
        `,
        [user_id, token]
    );
    }

    async function getSession(token) {
    const { rows } = await pool.query(
        `
        SELECT 
        s.user_id,
        u.is_admin,
        u.is_supplier
        FROM user_sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.session_token = $1
        AND s.deleted_at IS NULL
        `,
        [token]
    );
    return rows[0];
    }

    module.exports = {
    getAuthByPhone,
    createUserAccount,
    createUserAuthIdentity,
    createSession,
    getSession,
    };