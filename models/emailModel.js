const nodemailer = require('nodemailer');

const escapeHtml = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const createTransporter = () => {
  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.SMTP_PORT) || 465;
  const secure = process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE.trim().toLowerCase() === 'true'
    : port === 465;
  const user = (process.env.SMTP_USER || '').trim();
  const rawPass = (process.env.SMTP_PASS || '').trim();
  const pass = host.toLowerCase().includes('gmail.com') ? rawPass.replace(/\s+/g, '') : rawPass;

  if (!user || !pass || user === 'your-email@gmail.com' || pass === 'your-app-password') {
    const error = new Error(
      'SMTP credentials are not configured. Set SMTP_USER and SMTP_PASS in your environment variables.'
    );
    error.isConfigError = true;
    throw error;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user,
      pass,
    },
  });
};

const sendEmail = async ({ to, subject, message }) => {
  const transporter = createTransporter();
  const from = (process.env.EMAIL_FROM || process.env.MAIL_FROM || process.env.SMTP_USER || '').trim();

  return transporter.sendMail({
    from,
    to,
    subject,
    text: message,
    html: `<div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1f2937;">${escapeHtml(
      message
    ).replace(/\r?\n/g, '<br>')}</div>`,
  });
};

module.exports = {
  sendEmail,
};
