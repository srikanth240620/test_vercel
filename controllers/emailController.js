const Email = require('../models/Email');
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
  const emails = await Email.find().sort({ lastSentAt: -1 }).lean();

  // Build unique recent emails list (most recent first, max 6 chips)
  const seen = new Set();
  const recentEmails = [];
  for (const item of emails) {
    if (!seen.has(item.email)) {
      seen.add(item.email);
      recentEmails.push(item);
    }
    if (recentEmails.length >= 6) break;
  }

  return res.render('index', {
    emails,
    recentEmails,
    status,
    message,
    formData,
    defaults: getDefaults(),
  });
};

// GET / - Show home page with form and sent email history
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

// POST /send - Send email and save record to MongoDB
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

    await Email.create({
      email,
      subject,
      message,
      status: 'sent',
      errorMessage: '',
      sentCount: 1,
      lastSentAt: new Date(),
    });

    return res.redirect(
      `/?status=success&msg=${encodeURIComponent(`Email sent and saved for ${email}.`)}`
    );
  } catch (error) {
    console.error('Send email failed:', error.message);

    try {
      await Email.create({
        email,
        subject,
        message,
        status: 'failed',
        errorMessage: error.message,
        sentCount: 0,
        lastSentAt: new Date(),
      });
    } catch (dbError) {
      console.error('Failed to save failed email log:', dbError.message);
    }

    return res.redirect(
      `/?status=error&msg=${encodeURIComponent(
        `Could not send email to ${email}: ${error.message}`
      )}`
    );
  }
};

// POST /emails/:id/resend - One-click resend for a saved email record
exports.resendEmail = async (req, res) => {
  const { id } = req.params;

  try {
    const record = await Email.findById(id);

    if (!record) {
      return res.redirect(
        `/?status=error&msg=${encodeURIComponent('Email record not found.')}`
      );
    }

    const defaults = getDefaults();
    const subject = record.subject || defaults.subject;
    const message = record.message || defaults.message;

    try {
      await sendEmail({ to: record.email, subject, text: message });

      record.status = 'sent';
      record.errorMessage = '';
      record.sentCount = (record.sentCount || 0) + 1;
      record.lastSentAt = new Date();
      await record.save();

      return res.redirect(
        `/?status=success&msg=${encodeURIComponent(
          `Resent email to ${record.email} (Total sent: ${record.sentCount}).`
        )}`
      );
    } catch (mailError) {
      console.error('Resend email failed:', mailError.message);

      record.status = 'failed';
      record.errorMessage = mailError.message;
      record.lastSentAt = new Date();
      await record.save();

      return res.redirect(
        `/?status=error&msg=${encodeURIComponent(
          `Failed to resend email to ${record.email}: ${mailError.message}`
        )}`
      );
    }
  } catch (error) {
    console.error('Resend lookup failed:', error.message);
    return res.redirect(
      `/?status=error&msg=${encodeURIComponent('Invalid email record ID.')}`
    );
  }
};

// POST /emails/:id/delete - Remove a saved email record
exports.deleteEmail = async (req, res) => {
  try {
    const deleted = await Email.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.redirect(
        `/?status=error&msg=${encodeURIComponent('Email record not found.')}`
      );
    }
    return res.redirect(
      `/?status=success&msg=${encodeURIComponent(`Removed ${deleted.email} from history.`)}`
    );
  } catch (error) {
    console.error('Delete email failed:', error.message);
    return res.redirect(
      `/?status=error&msg=${encodeURIComponent('Failed to delete email record.')}`
    );
  }
};
