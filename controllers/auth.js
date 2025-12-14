    const bcrypt = require("bcrypt");
    const jwt = require("jsonwebtoken");
    const { pool } = require("../db");
    const Otp = require("../models/Otp");
    const { sendOtpEmail } = require("../utils/mailer");

    const {
    getAuthByPhone,
    createUserAccount,
    createUserAuthIdentity,
    createSession,
    } = require("../models/user");

    const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

    async function getRoleIdByUserId(userId) {
    const { rows } = await pool.query(
        `
        SELECT ur.role_id
        FROM user_roles ur
        WHERE ur.user_id = $1
        ORDER BY ur.role_id ASC
        LIMIT 1
        `,
        [userId]
    );
    return rows?.[0]?.role_id || 1; // default customer
    }

    /* REGISTER */
    async function register(req, res, next) {
    try {
        const { phone, password, role } = req.body;
        if (!phone || !password) return res.status(400).json({ message: "Phone, password required" });

        const existing = await getAuthByPhone(phone);
        if (existing) return res.status(409).json({ message: "User already exists" });

        const password_hash = await bcrypt.hash(password, 10);

        // create user
        const user = await createUserAccount({
        is_admin: role === "admin",
        is_supplier: role === "supplier",
        });

        await createUserAuthIdentity({ user_id: user.id, phone, password_hash });

        // role_id mapping based on roles table: 1 customer, 2 supplier, 3 admin
        const roleId = role === "admin" ? 3 : role === "supplier" ? 2 : 1;

        // attach role to user_roles
        await pool.query(
        `INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [user.id, roleId]
        );

        res.status(201).json({ success: true, user_id: user.id, role_id: roleId });
    } catch (err) {
        next(err);
    }
    }

    /* LOGIN */
    async function login(req, res, next) {
    try {
        const { phone, password } = req.body;

        const auth = await getAuthByPhone(phone);
        if (!auth) return res.status(401).json({ message: "Invalid credentials" });

        const ok = await bcrypt.compare(password, auth.password_hash);
        if (!ok) return res.status(401).json({ message: "Invalid credentials" });

        const roleId = await getRoleIdByUserId(auth.user_id);

        const token = jwt.sign(
        {
            id: auth.user_id,
            role: roleId,              // ✅ roleGuard үүнийг уншина (1/2/3)
            is_admin: auth.is_admin,
            is_supplier: auth.is_supplier,
        },
        JWT_SECRET,
        { expiresIn: "7d" }
        );

        await createSession(auth.user_id, token);

        res.json({
        success: true,
        token,
        user: {
            id: auth.user_id,
            role: roleId,
            is_admin: auth.is_admin,
            is_supplier: auth.is_supplier,
        },
        });
    } catch (err) {
        next(err);
    }
    }

        async function requestOtp(req, res, next) {
    try {
        const { email, purpose } = req.body;
        if (!email) return res.status(400).json({ message: "email required" });

        // optional: user_id-г email-р олж болно (байхгүй бол null чигээр хадгална)
        let userId = null;
        const u = await pool.query(
        `SELECT user_id FROM user_auth_identities WHERE email = $1 AND deleted_at IS NULL LIMIT 1`,
        [email]
        );
        userId = u.rows?.[0]?.user_id || null;

        const otp = Otp.genOtp6();
        const meta = await Otp.createOtp({
        user_id: userId,
        email,
        otp,
        purpose: purpose || "login",
        ttlMinutes: 10,
        });

        await sendOtpEmail({ to: email, otp, purpose: meta.purpose });

        res.json({ success: true, message: "OTP sent", expires_at: meta.expires_at });
    } catch (err) {
        next(err);
    }
    }

    // POST /api/auth/verify-otp
    async function verifyOtp(req, res, next) {
    try {
        const { email, otp, purpose } = req.body;
        if (!email || !otp) return res.status(400).json({ message: "email, otp required" });

        const row = await Otp.findLatestActiveOtp({ email, purpose: purpose || "login" });
        if (!row) return res.status(404).json({ message: "OTP not found" });

        // expired?
        if (new Date(row.expires_at).getTime() < Date.now()) {
        return res.status(400).json({ message: "OTP expired" });
        }

        // too many attempts?
        if (Number(row.attempts) >= 5) {
        return res.status(429).json({ message: "Too many attempts" });
        }

        const ok = Otp.hashOtp(otp) === row.otp_hash;
        if (!ok) {
        await Otp.markAttempt(row.id);
        return res.status(401).json({ message: "Invalid OTP" });
        }

        await Otp.markVerified(row.id);

        // хүсвэл энд user_auth_identities.is_email_verified = true болгож болно
        await pool.query(
        `UPDATE user_auth_identities SET is_email_verified = true, updated_at = NOW()
        WHERE email = $1 AND deleted_at IS NULL`,
        [email]
        );

        res.json({ success: true, message: "OTP verified" });
    } catch (err) {
        next(err);
    }
    }


    module.exports = { register, login, requestOtp, verifyOtp };