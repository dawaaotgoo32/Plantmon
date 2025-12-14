    const jwt = require("jsonwebtoken");

    const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

    function authGuard(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
        return res.status(403).json({ message: "Invalid token" });
        }

        // decoded = { id, is_admin, is_supplier }
        req.user = {
        id: decoded.id,
        is_admin: decoded.is_admin,
        is_supplier: decoded.is_supplier,
        };

        next();
    });
    }

    module.exports = authGuard;