    const Product = require("../models/Product");

    /* CREATE (with optional image upload) */
    async function create(req, res, next) {
    try {
        const { name_mn, description_mn, base_sku, status } = req.body;

        if (!name_mn) {
        return res.status(400).json({ message: "name_mn is required" });
        }

        // 1) create product
        const product = await Product.createProduct({
        name_mn,
        description_mn,
        base_sku,
        status,
        });

        // 2) if image uploaded -> insert into product_images
        let image = null;
        if (req.file) {
        const image_url = `/uploads/products/${req.file.filename}`;

        image = await Product.addProductImage({
            product_id: product.id,
            image_url,
            alt_mn: name_mn,
            sort_order: 0,
        });
        }

        res.status(201).json({
        success: true,
        data: { product, image },
        });
    } catch (err) {
        next(err);
    }
    }

    /* READ ALL */
    async function getAll(req, res, next) {
    try {
        const data = await Product.getAllProducts();
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    /* READ ONE */
    async function getById(req, res, next) {
    try {
        const data = await Product.getProductById(req.params.id);
        if (!data) return res.status(404).json({ message: "Not found" });
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    /* UPDATE */
    async function update(req, res, next) {
    try {
        const data = await Product.updateProduct(req.params.id, req.body);
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    /* DELETE */
    async function remove(req, res, next) {
    try {
        const data = await Product.deleteProduct(req.params.id);
        res.json(data);
    } catch (err) {
        next(err);
    }
    }

    module.exports = { create, getAll, getById, update, remove };