    const crypto = require("crypto");
    const { pool } = require("../db");

    function hashOtp(otp) {
    return crypto.createHash("sha256").update(String(otp)).digest("hex");
    }

    function genOtp6() {
    return String(Math.floor(100000 + Math.random() * 900000)); // 6 оронтой
    }

    async function createOtp({ user_id = null, email, otp, purpose = "login", ttlMinutes = 10 }) {
    const otp_hash = hashOtp(otp);
    const { rows } = await pool.query(
        `
        INSERT INTO otp_verifications (user_id, email, otp_hash, purpose, expires_at)
        VALUES ($1, $2, $3, $4, NOW() + ($5 || ' minutes')::interval)
        RETURNING id, email, purpose, expires_at
        `,
        [user_id, email, otp_hash, purpose, String(ttlMinutes)]
    );
    return rows[0];
    }

    async function findLatestActiveOtp({ email, purpose = "login" }) {
    const { rows } = await pool.query(
        `
        SELECT *
        FROM otp_verifications
        WHERE email = $1
        AND purpose = $2
        AND deleted_at IS NULL
        AND verified_at IS NULL
        ORDER BY created_at DESC
        LIMIT 1
        `,
        [email, purpose]
    );
    return rows[0] || null;
    }

    async function markAttempt(id) {
    await pool.query(
        `UPDATE otp_verifications SET attempts = attempts + 1 WHERE id = $1`,
        [id]
    );
    }

    async function markVerified(id) {
    const { rows } = await pool.query(
        `
        UPDATE otp_verifications
        SET verified_at = NOW(), updated_at = NOW()
        WHERE id = $1
        RETURNING *
        `,
        [id]
    );
    return rows[0];
    }

    module.exports = { genOtp6, hashOtp, createOtp, findLatestActiveOtp, markAttempt, markVerified };