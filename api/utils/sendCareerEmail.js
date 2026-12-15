import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtppro.zoho.com",
  port: Number(process.env.SMTP_PORT || 465),
  secure: process.env.SMTP_SECURE === "true" || true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendCareerSubmissionNotice(app) {
  if (!process.env.ADMIN_EMAIL) return;

  await transporter.sendMail({
    from: `"${process.env.MAIL_FROM_NAME || "Auvrenta Property Group"}" <${process.env.SMTP_USER}>`,
    to: process.env.ADMIN_EMAIL,
    subject: `New career application – ID submitted`,
    html: `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:auto;color:#222">
        <h3 style="color:#7a2530">New career application ID submission</h3>
        <p>A new applicant has uploaded their ID on the Auvrenta career page.</p>
        <p><b>Submission time:</b> ${new Date(app.createdAt).toLocaleString()}</p>
        <p><b>Status:</b> ${app.status}</p>
        <hr style="border:none;border-top:1px solid #eee" />
        <p>Log in to the admin dashboard to review the uploaded ID images.</p>
        <p style="font-size:12px;color:#888">Auvrenta Property Group</p>
      </div>
    `,
  });
}
