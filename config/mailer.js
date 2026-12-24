const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

const DEFAULT_ATTACHMENT_NAME = 'Srikanth_C_Resume.pdf';
const DEFAULT_ATTACHMENT_PATH = path.join(__dirname, '..', 'public', DEFAULT_ATTACHMENT_NAME);

const createTransporter = () => {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT) || 587;
  const secure = process.env.SMTP_SECURE === 'true';
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error(
      'SMTP configuration is incomplete. Please set SMTP_HOST, SMTP_USER, and SMTP_PASS in your .env file.'
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
  });
};

const getDefaultAttachment = () => {
  if (!fs.existsSync(DEFAULT_ATTACHMENT_PATH)) {
    throw new Error(
      `Attachment file not found: public/${DEFAULT_ATTACHMENT_NAME}. Please make sure the PDF exists.`
    );
  }

  return {
    filename: DEFAULT_ATTACHMENT_NAME,
    path: DEFAULT_ATTACHMENT_PATH,
    contentType: 'application/pdf',
  };
};

const sendEmail = async ({ to, subject, text, includeAttachment = true }) => {
  const transporter = createTransporter();
  const from = process.env.EMAIL_FROM || process.env.SMTP_USER;

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1f2937;">
      <p>${escapeHtml(text).replace(/\n/g, '<br>')}</p>
    </div>
  `;

  const mailOptions = {
    from,
    to,
    subject,
    text,
    html,
  };

  if (includeAttachment) {
    mailOptions.attachments = [getDefaultAttachment()];
  }

  return transporter.sendMail(mailOptions);
};

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

module.exports = { sendEmail, DEFAULT_ATTACHMENT_NAME };
