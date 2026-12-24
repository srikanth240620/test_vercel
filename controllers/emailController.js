const { sendEmail, DEFAULT_ATTACHMENT_NAME } = require('../config/mailer');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEFAULT_SUBJECT = 'Application for Software Developer Position (PHP )';
const DEFAULT_MESSAGE = `Dear Hiring Manager,

I am writing to express my interest in the Software Developer PHP position at your company.

I have over 4 years of experience in web development, specializing in PHP, Laravel, MySQL, REST APIs, JavaScript, jQuery, and Bootstrap.

Currently, I am working as a Full-Stack Web Developer,I develop and maintain web applications, integrate third-party APIs, and work on fintech projects.

I have attached my updated resume for your review. I would appreciate the opportunity to discuss how my skills and experience align with your requirements.

Thank you for your time and consideration.

Best regards,
Srikanth`;

const getDefaults = () => ({
  subject: process.env.DEFAULT_EMAIL_SUBJECT || DEFAULT_SUBJECT,
  message: (process.env.DEFAULT_EMAIL_MESSAGE || DEFAULT_MESSAGE).replace(/\\n/g, '\n'),
  attachment: DEFAULT_ATTACHMENT_NAME,
});

const renderHomePage = async (req, res, { status = null, message = null, formData = {} } = {}) => {
  // Database disabled: render home page with empty history
  return res.render('index', {
    emails: [],
    recentEmails: [],
    status,
    message,
    formData,
    defaults: getDefaults(),
  });
};

// GET / - Show home page without requiring MongoDB
exports.getHome = async (req, res) => {
  try {
    const { status, msg } = req.query;
    await renderHomePage(req, res, {
      status: status || null,
      message: msg || null,
    });
  } catch (error) {
    console.error('Error loading home page:', error);
    res.status(500).send('Failed to load email sender page.');
  }
};

// POST /send - Send email without saving to MongoDB
exports.sendNewEmail = async (req, res) => {
  const defaults = getDefaults();
  const email = (req.body.email || '').trim().toLowerCase();
  const subject = (req.body.subject || '').trim() || defaults.subject;
  const message = (req.body.message || '').trim() || defaults.message;

  if (!email || !EMAIL_REGEX.test(email)) {
    return renderHomePage(req, res, {
      status: 'error',
      message: 'Please enter a valid email address.',
      formData: { email, subject: req.body.subject || '', message: req.body.message || '' },
    });
  }

  try {
    await sendEmail({ to: email, subject, text: message });

    return res.redirect(
      `/?status=success&msg=${encodeURIComponent(`Email sent to ${email}.`)}`
    );
  } catch (error) {
    console.error('Send email failed:', error.message);

    return res.redirect(
      `/?status=error&msg=${encodeURIComponent(
        `Could not send email to ${email}: ${error.message}`
      )}`
    );
  }
};

// POST /emails/:id/resend - Disabled while database is turned off
exports.resendEmail = async (req, res) => {
  return res.redirect(
    `/?status=error&msg=${encodeURIComponent('Email history database is currently disabled.')}`
  );
};

// POST /emails/:id/delete - Disabled while database is turned off
exports.deleteEmail = async (req, res) => {
  return res.redirect(
    `/?status=error&msg=${encodeURIComponent('Email history database is currently disabled.')}`
  );
};
