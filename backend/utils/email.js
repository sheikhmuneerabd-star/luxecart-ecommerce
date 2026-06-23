import nodemailer from 'nodemailer';

export const sendEmail = async ({ to, subject, html, text }) => {
  // const transporter = nodemailer.createTransport({
  //   host: process.env.EMAIL_HOST,
  //   port: Number(process.env.EMAIL_PORT),
  //   secure: false,
  //   auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  // });

  // await transporter.sendMail({
  //   from: process.env.EMAIL_FROM,
  //   to,
  //   subject,
  //   text,
  //   html,
  // });
  console.log(`📧 Email to: ${to} | Subject: ${subject}`);
  return true;
};
