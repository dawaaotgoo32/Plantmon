    const Category = require("../models/Category");

    async function create(req, res, next) {
    try {
        const { parent_id, name_mn, name_en, slug } = req.body;

        if (!name_mn) {
        return res.status(400).json({ message: "name_mn is required" });
        }

        const category = await Category.createCategory({
        parent_id,
        name_mn,
        name_en,
        slug,
        });

        res.status(201).json({ success: true, data: category });
    } catch (err) {
        next(err);
    }
    }

    async function getAll(req, res, next) {
    try {
        const data = await Category.getAllCategories();
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    async function getById(req, res, next) {
    try {
        const data = await Category.getCategoryById(req.params.id);
        if (!data) return res.status(404).json({ message: "Not found" });
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    async function update(req, res, next) {
    try {
        const data = await Category.updateCategory(req.params.id, req.body);
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    async function remove(req, res, next) {
    try {
        const data = await Category.deleteCategory(req.params.id);
        res.json(data);
    } catch (err) {
        next(err);
    }
    }

    module.exports = { create, getAll, getById, update, remove };