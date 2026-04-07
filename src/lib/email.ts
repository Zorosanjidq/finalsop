import nodemailer from 'nodemailer';

interface TeacherEmailData {
  email: string;
  username: string;
  password: string;
}

// Create transporter using environment variables
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendTeacherCredentials = async ({ email, username, password }: TeacherEmailData) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Your Account Has Been Created',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #333; margin-bottom: 20px;">Welcome to the Student Administration Portal</h2>
          <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
            Your account has been created successfully. Please find your login credentials below:
          </p>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0 0 10px 0; color: #333;"><strong>Username:</strong> ${username}</p>
            <p style="margin: 0; color: #333;"><strong>Password:</strong> ${password}</p>
          </div>
          
          <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
            Please login and change your password as soon as possible for security reasons.
          </p>
          
          <div style="text-align: center; margin-top: 30px;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}" 
               style="background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Login to Your Account
            </a>
          </div>
          
          <p style="color: #999; font-size: 12px; margin-top: 30px; text-align: center;">
            This is an automated message. Please do not reply to this email.
          </p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Teacher credentials email sent to ${email}`);
    return { success: true };
  } catch (error) {
    console.error('Failed to send teacher credentials email:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
};
