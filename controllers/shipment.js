    const Shipment = require("../models/Shipment");

    async function create(req, res, next) {
    try {
        const data = await Shipment.createShipment(req.body);
        res.status(201).json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    async function getMy(req, res, next) {
    try {
        const data = await Shipment.getMine(req.user.id);
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    async function getAll(req, res, next) {
    try {
        const data = await Shipment.getAll();
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    async function getById(req, res, next) {
    try {
        const data = await Shipment.getById(req.params.id);
        if (!data) return res.status(404).json({ message: "Not found" });
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }
    async function update(req, res, next) {
    try {
        const data = await Shipment.updateShipment(req.params.id, req.body);
        res.json({ success: true, data });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
    }

    async function remove(req, res, next) {
    try {
        const data = await Shipment.deleteShipment(req.params.id);
        res.json({ success: true, data });
    } catch (err) {
        next(err);
    }
    }

    module.exports = { create, getMy, getAll, getById, update, remove };