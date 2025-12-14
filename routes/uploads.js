const express = require("express");
const upload = require("../middlewares/upload");
const ctrl = require("../controllers/upload");

const router = express.Router();

router.post("/", upload.single("file"), ctrl.uploadSingle);

module.exports = router;