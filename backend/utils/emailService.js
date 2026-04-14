import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransporter({
  host: 'sandbox.smtp.mailtrap.io',
  port: 2525,
  auth: {
    user: process.env.MAILTRAP_USER,
    pass: process.env.MAILTRAP_PASS
  }
});

export const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const sendVerificationEmail = async (email, code, name) => {
  try {
    const mailOptions = {
      from: process.env.FROM_EMAIL,
      to: email,
      subject: '🎈 Verify Your Funbrain Account',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #ff6b6b; text-align: center;">🎈 Welcome to Funbrain, ${name}!</h2>
          <p style="font-size: 16px;">Your verification code is:</p>
          <div style="background: #f8f9fa; border: 2px solid #ff6b6b; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; color: #333; border-radius: 10px; margin: 20px 0;">
            ${code}
          </div>
          <p style="color: #666;">This code expires in 10 minutes.</p>
          <p style="color: #999; font-size: 14px;">If you didn't create an account, please ignore this email.</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Email sending failed:', error);
    throw new Error('Failed to send verification email');
  }
};