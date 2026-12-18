import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.zoho.com",
  port: Number(process.env.SMTP_PORT || 465),
  secure: process.env.SMTP_SECURE === "true" || true,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

// Admin notification (when an ID is submitted)
export async function sendCareerSubmissionNotice(app) {
  if (!process.env.ADMIN_EMAIL) return;
  await transporter.sendMail({
    from: `"${process.env.MAIL_FROM_NAME || "Auvrenta Property Group"}" <${process.env.SMTP_USER}>`,
    to: process.env.ADMIN_EMAIL,
    subject: `New career application – ID submitted`,
    html: `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:auto;color:#222">
        <h3>New career application ID submission</h3>
        <p>A new applicant has uploaded their ID on the Auvrenta career page.</p>
        <p><b>Applicant email:</b> ${app.email || "(not provided)"}</p>
        <p><b>Submission time:</b> ${new Date(app.createdAt).toLocaleString()}</p>
        <p><b>Status:</b> ${app.status}</p>
        <hr style="border:none;border-top:1px solid #eee" />
        <p>Log in to the admin dashboard to review the uploaded ID images.</p>
        <p style="font-size:12px;color:#888">Auvrenta Property Group</p>
      </div>
    `,
  });
}

// Applicant confirmation email
export async function sendCareerApplicantConfirmation(email) {
  if (!email) return;

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:auto;color:#222;line-height:1.6">
    <p>Dear Applicant,</p>

    <p>Thank you for submitting your application for the Remote Listing Agent position at Auvrenta Property Group.</p>

    <p>We appreciate your interest in becoming part of our team and taking the time to complete our application process.</p>

    <h3 style="color:#7a2530">What Happens Next?</h3>

    <p>Your application has been successfully received and will be forwarded to our recruitment team for review.</p>

    <p>Our recruitment process is fast and effective and involves the following stages:</p>

    <p><b>1. Application Review</b><br/>
    Our recruitment team will review the information you provided to assess your qualifications, communication abilities, availability, and suitability for the position.</p>

    <p><b>2. Shortlisting</b><br/>
    Applicants whose profiles meet our current recruitment requirements will be shortlisted and contacted via email with information about their roles and responsibilities.</p>

    <p><b>3. Training and Onboarding</b><br/>
    Successful candidates will be assigned to their property manager (Handler) and receive further information regarding the onboarding process, training arrangements, compensation structure, and the three-month probationary period.</p>

    <h3 style="color:#7a2530">A Few Important Reminders</h3>
    <ul>
      <li>This is a remote position, and applicants must currently reside in the United States.</li>
      <li>Previous real estate experience is not required, as training will be provided.</li>
      <li>The position offers monthly compensation of $3,750, alongside additional performance-based commission opportunities, subject to the applicable agreement.</li>
      <li>Applicants should regularly monitor their email inbox, including their spam and junk folders, for recruitment updates.</li>
    </ul>

    <p>Please understand that submitting an application does not automatically guarantee an interview or employment. Only candidates selected to proceed will receive further communication from our recruitment team.</p>

    <p>We appreciate your interest in Auvrenta Property Group and look forward to reviewing your application.</p>

    <p>Thank you for considering us as your next professional opportunity.</p>

    <p>Kind regards,<br/>
    <b>Recruitment &amp; Human Resources Department</b><br/>
    Auvrenta Property Group<br/>
    Chicago, Illinois, USA</p>

    <hr style="border:none;border-top:1px solid #eee;margin:20px 0"/>
    <p style="font-size:12px;color:#888">Connecting People, Properties, and Opportunities.</p>
  </div>`;

  await transporter.sendMail({
    from: `"${process.env.MAIL_FROM_NAME || "Auvrenta Property Group"}" <${process.env.SMTP_USER}>`,
    to: email,
    replyTo: process.env.ADMIN_EMAIL || process.env.SMTP_USER,
    subject: "Your Application Has Been Received – Auvrenta Property Group",
    html,
  });
}
