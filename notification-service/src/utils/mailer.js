const nodemailer = require('nodemailer');
const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, FROM_EMAIL } = require('../config');

let transporter;

function createTransporter() {
  if (transporter) return transporter;
  const opts = {
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_SECURE, // true for 465, false for other ports
  };
  if (SMTP_USER) {
    opts.auth = { user: SMTP_USER, pass: SMTP_PASS };
  }
  transporter = nodemailer.createTransport(opts);
  return transporter;
}

async function sendMail({ to, subject, text, html }) {
  const t = createTransporter();
  const info = await t.sendMail({
    from: FROM_EMAIL,
    to,
    subject,
    text,
    html
  });
  return info;
}

module.exports = { sendMail, createTransporter };
