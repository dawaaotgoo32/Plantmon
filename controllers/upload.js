    async function uploadSingle(req, res, next) {
    try {
        if (!req.file) return res.status(400).json({ message: "No file uploaded" });

        const fileUrl = `/uploads/${req.file.filename}`;

        res.status(201).json({
        success: true,
        data: {
            filename: req.file.filename,
            originalname: req.file.originalname,
            mimetype: req.file.mimetype,
            size: req.file.size,
            url: fileUrl,
        },
        });
    } catch (err) {
        next(err);
    }
    }

    module.exports = { uploadSingle };