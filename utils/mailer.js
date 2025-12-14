    const nodemailer = require("nodemailer");

    function getTransporter() {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (!host || !user || !pass) {
        throw new Error("SMTP env vars missing. Please set SMTP_HOST/SMTP_USER/SMTP_PASS");
    }

    return nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
    });
    }

    async function sendOtpEmail({ to, otp, purpose = "login" }) {
    const transporter = getTransporter();
    const from = process.env.SMTP_FROM || process.env.SMTP_USER;

    const subject = purpose === "reset" ? "PlantMon - Password reset OTP" : "PlantMon - Your OTP code";

    const html = `
        <div style="font-family:Arial,sans-serif">
        <h2>PlantMon OTP</h2>
        <p>Таны нэг удаагийн код:</p>
        <div style="font-size:28px;font-weight:700;letter-spacing:4px">${otp}</div>
        <p style="color:#555">Энэ код 10 минут хүчинтэй.</p>
        </div>
    `;

    await transporter.sendMail({ from, to, subject, html });
    }

    module.exports = { sendOtpEmail };