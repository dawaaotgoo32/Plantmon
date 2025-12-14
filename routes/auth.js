const express = require("express");
const { register, login, requestOtp, verifyOtp } = require("../controllers/auth");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

router.post("/send-otp", requestOtp);
router.post("/verify-otp", verifyOtp);

module.exports = router;