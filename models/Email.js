const mongoose = require('mongoose');

const emailSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email address is required'],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'],
    },
    subject: {
      type: String,
      trim: true,
      default: 'Application for Software Developer Position (PHP )',
    },
    message: {
      type: String,
      trim: true,
      default: `Dear Hiring Manager,

I am writing to express my interest in the Software Developer PHP position at your company.

I have over 4 years of experience in web development, specializing in PHP, Laravel, MySQL, REST APIs, JavaScript, jQuery, and Bootstrap.

Currently, I am working as a Full-Stack Web Developer,I develop and maintain web applications, integrate third-party APIs, and work on fintech projects.

I have attached my updated resume for your review. I would appreciate the opportunity to discuss how my skills and experience align with your requirements.

Thank you for your time and consideration.

Best regards,
Srikanth`,
    },
    attachment: {
      type: String,
      default: 'Srikanth_C_Resume.pdf',
    },
    status: {
      type: String,
      enum: ['sent', 'failed'],
      default: 'sent',
    },
    errorMessage: {
      type: String,
      default: '',
    },
    sentCount: {
      type: Number,
      default: 1,
      min: 0,
    },
    lastSentAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

emailSchema.index({ lastSentAt: -1 });
emailSchema.index({ email: 1 });

module.exports = mongoose.model('Email', emailSchema);
