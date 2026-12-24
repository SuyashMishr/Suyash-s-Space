const express = require('express');
const { body, validationResult } = require('express-validator');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
const ContactMessage = require('../models/ContactMessage');
const router = express.Router();

// Rate limiting for contact form - More reasonable limits
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 contact form submissions per windowMs (increased from 3)
  message: {
    success: false,
    message: 'Too many contact form submissions, please try again in a few minutes.',
    confidential: true
  }
});

// Validation for contact form
const contactValidation = [
  body('name')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters')
    .trim(),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('subject')
    .optional()
    .isLength({ min: 0, max: 200 })
    .withMessage('Subject must be less than 200 characters')
    .trim(),
  body('message')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Message must be between 10 and 2000 characters')
    .trim()
];

// @route   POST /api/contact
// @desc    Submit contact form
// @access  Public
router.post('/', contactLimiter, contactValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
        confidential: true
      });
    }

    const { name, email, subject, message } = req.body;
    const userIP = req.ip;
    const userAgent = req.get('User-Agent');
    const timestamp = new Date();

    // Save message to database
    const contactMessage = new ContactMessage({
      name,
      email,
      subject: subject || '',
      message,
      userIP,
      userAgent,
      status: 'new'
    });

    await contactMessage.save();

    // Send email notification
    const emailSent = await notifyOwner({
      name,
      email,
      subject,
      message,
      userIP,
      timestamp,
      messageId: contactMessage._id
    });

    res.json({
      success: true,
      message: 'Your message was saved.',
      notificationSent: emailSent
    });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      confidential: true
    });
  }
});

// @route   GET /api/contact/info
// @desc    Get contact information
// @access  Public
router.get('/info', (req, res) => {
  res.json({
    success: true,
    contact: {
      email: 'suyashmishraa983@gmail.com',
      location: 'Gorakhpur, India',
      linkedin: 'https://www.linkedin.com/in/suyash-mishra-b8667a253/',
      github: 'https://github.com/SuyashMishr',
      availability: 'Open to new opportunities',
      responseTime: '24-48 hours'
    },
    confidential: true
  });
});



async function notifyOwner(formData) {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return false;

    // Create nodemailer transporter
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      connectionTimeout: 5000,
      socketTimeout: 6000,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    // Email content
    const mailOptions = {
      from: `"Portfolio Contact Form" <${process.env.EMAIL_USER}>`,
      to: process.env.CONTACT_EMAIL || 'suyashmishraa983@gmail.com',
      subject: `Portfolio Contact: ${formData.subject || 'Message from ' + formData.name}`,
      replyTo: formData.email,
      text: `
New Contact Form Submission

Name: ${formData.name}
Email: ${formData.email}
Subject: ${formData.subject || 'No Subject'}

Message:
${formData.message}

---
Submission Details:
IP: ${formData.userIP}
Time: ${formData.timestamp.toLocaleString()}
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('📧 Email sent successfully to suyashmishraa983@gmail.com');
    return true;

  } catch (error) {
    console.error('📧 Email sending error:', error);
    return false; // Return false to indicate an error occurred
  }
}

module.exports = router;
