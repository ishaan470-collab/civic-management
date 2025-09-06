const nodemailer = require('nodemailer');

/**
 * Send email using nodemailer
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.text - Plain text email body (optional)
 * @param {string} options.html - HTML email body (optional)
 * @returns {Promise} - Resolves when email is sent
 */
const sendEmail = async (options) => {
  // Create a transporter
  // For production, use actual SMTP credentials
  // For development/testing, you can use ethereal.email for testing
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === 'true' || false,
    auth: {
      user: process.env.SMTP_USER || 'your-email@gmail.com',
      pass: process.env.SMTP_PASSWORD || 'your-password'
    }
  });

  // Define email options
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'Kanpur Civic Portal <noreply@kanpurcivic.gov.in>',
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html
  };

  // Send email
  const info = await transporter.sendMail(mailOptions);
  console.log('Email sent: %s', info.messageId);
  
  return info;
};

module.exports = sendEmail; 