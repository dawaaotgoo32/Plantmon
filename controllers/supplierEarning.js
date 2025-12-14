    const SupplierEarning = require("../models/SupplierEarnings");

    async function create(req, res, next) {
    try {
        const data = await SupplierEarning.createEarning(req.body);
        res.status(201).json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    async function getMy(req, res, next) {
    try {
        const data = await SupplierEarning.getMine(req.user.id);
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    async function getAll(req, res, next) {
    try {
        const data = await SupplierEarning.getAll();
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    async function getById(req, res, next) {
    try {
        const data = await SupplierEarning.getById(req.params.id);
        if (!data) return res.status(404).json({ message: "Not found" });
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    async function update(req, res, next) {
    try {
        const data = await SupplierEarning.updateEarning(req.params.id, req.body);
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    async function remove(req, res, next) {
    try {
        const data = await SupplierEarning.removeEarning(req.params.id);
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    module.exports = { create, getMy, getAll, getById, update, remove };