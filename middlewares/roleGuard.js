function requireRoles(...roles) {
    return (req, res, next) => {
        if (!req.user) return res.status(401).json({ message: "Not authenticated" });

        // Admin
        if (req.user.is_admin) return next();

        // Supplier
        if (roles.includes("supplier") && req.user.is_supplier) return next();

        // Client 
        const isClient = !req.user.is_admin && !req.user.is_supplier;
        if (roles.includes("client") && isClient) return next();

        return res.status(403).json({ message: "Эрх хүрэлцэхгүй байна" });
    };
    }

    module.exports = requireRoles;