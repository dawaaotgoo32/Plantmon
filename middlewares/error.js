const { writeErrorLog } = require("../models/ErrorLog");

    module.exports = async function errorHandler(err, req, res, next) {
    const status = Number(err.status || err.statusCode || 500);

    const error_type = err.name || "Error";
    const endpoint = `${req.method} ${req.originalUrl}`;
    const user_id = req.user?.id ?? null;

    try {
        const saved = await writeErrorLog({
        error_type,
        endpoint,
        user_id,
        message: err.message || "Unknown error",
        stack: err.stack || null,
        });

        console.log("✅ Error logged:", saved); // <-- IMPORTANT
    } catch (logErr) {
        console.error("❌ Failed to write log:", logErr.message);
    }

    res.status(status).json({ error: err.message || "Server error" });
    };