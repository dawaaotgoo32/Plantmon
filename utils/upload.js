    const multer = require("multer");
    const path = require("path");
    const fs = require("fs");

    const uploadDir = path.join(__dirname, "..", "uploads", "products");
    fs.mkdirSync(uploadDir, { recursive: true });

    const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname || "");
        const base = path.basename(file.originalname || "image", ext).replace(/\s+/g, "-");
        cb(null, `${base}-${Date.now()}${ext}`);
    },
    });

    function fileFilter(req, file, cb) {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.mimetype)) {
        return cb(new Error("Only JPG, PNG, WEBP allowed"), false);
    }
    cb(null, true);
    }

    const uploadProductImage = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    });

    module.exports = { uploadProductImage };