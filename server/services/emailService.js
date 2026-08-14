import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.mailtrap.io',
  port: parseInt(process.env.EMAIL_PORT) || 2525,
  auth: {
    user: process.env.EMAIL_USER || 'mock',
    pass: process.env.EMAIL_PASS || 'mock'
  }
});

export const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: '"ViksitLab" <support@viksitlab.edu>',
      to,
      subject,
      text,
      html
    });
    console.log('Email sent successfully:', info.messageId);
    return true;
  } catch (error) {
    console.error('Nodemailer failed to send email:', error);
    return false;
  }
};

export default { sendEmail };
