const nodemailer = require('nodemailer');

const escapeHtml = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const cleanEnv = (value = '') => {
  const trimmed = value.trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
};

const createTransporter = () => {
  const host = cleanEnv(process.env.SMTP_HOST) || 'smtp.gmail.com';
  const port = Number(cleanEnv(process.env.SMTP_PORT)) || 465;
  const secureEnv = cleanEnv(process.env.SMTP_SECURE);
  const secure = secureEnv ? secureEnv.toLowerCase() === 'true' : port === 465;
  const user = cleanEnv(process.env.SMTP_USER);
  const rawPass = cleanEnv(process.env.SMTP_PASS);
  const pass = host.toLowerCase().includes('gmail.com') ? rawPass.replace(/\s+/g, '') : rawPass;

  const missingVars = [];
  if (!user || user === 'your-email@gmail.com') missingVars.push('SMTP_USER');
  if (!pass || pass === 'your-app-password') missingVars.push('SMTP_PASS');

  if (missingVars.length > 0) {
    const location = process.env.VERCEL
      ? 'Vercel Project Settings -> Environment Variables (select Production) and redeploy'
      : 'your .env file';
    const error = new Error(
      `SMTP credentials are not configured (${missingVars.join(' and ')} missing or still set to placeholder values). Add them in ${location}.`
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
  const from =
    cleanEnv(process.env.EMAIL_FROM) ||
    cleanEnv(process.env.MAIL_FROM) ||
    cleanEnv(process.env.SMTP_USER);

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
