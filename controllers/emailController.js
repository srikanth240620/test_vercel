const emailModel = require('../models/emailModel');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const renderHomePage = (req, res) => {
  res.render('index', {
    status: null,
    formData: { email: '', subject: '', message: '' },
  });
};

const sendEmail = async (req, res) => {
  const email = (req.body.email || '').trim();
  const subject = (req.body.subject || '').replace(/[\r\n]+/g, ' ').trim();
  const message = (req.body.message || '').trim();
  const formData = { email, subject, message };

  if (!email || !subject || !message) {
    return res.status(400).render('index', {
      status: { type: 'error', message: 'Please fill in Email ID, Subject, and Message.' },
      formData,
    });
  }

  if (!EMAIL_REGEX.test(email)) {
    return res.status(400).render('index', {
      status: { type: 'error', message: 'Please enter a valid email address.' },
      formData,
    });
  }

  try {
    await emailModel.sendEmail({ to: email, subject, message });

    return res.render('index', {
      status: { type: 'success', message: `Email sent successfully to ${email}!` },
      formData: { email: '', subject: '', message: '' },
    });
  } catch (error) {
    console.error('Failed to send email:', error.message);

    return res.status(500).render('index', {
      status: {
        type: 'error',
        message: error.isConfigError
          ? error.message
          : 'Failed to send email. Please check your SMTP settings in .env and try again.',
      },
      formData,
    });
  }
};

module.exports = {
  renderHomePage,
  sendEmail,
};
