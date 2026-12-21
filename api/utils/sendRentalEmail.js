import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.zoho.com",
  port: Number(process.env.SMTP_PORT || 465),
  secure: process.env.SMTP_SECURE === "true" || true,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

export async function sendRentalAdminNotice(app) {
  if (!process.env.ADMIN_EMAIL) return;
  await transporter.sendMail({
    from: `"${process.env.MAIL_FROM_NAME || "Auvrenta Property Group"}" <${process.env.SMTP_USER}>`,
    to: process.env.ADMIN_EMAIL,
    subject: `New rental application – ${app.bookingRef}`,
    html: `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:auto;color:#222">
        <h3 style="color:#7a2530">New rental application</h3>
        <p><b>Reference:</b> ${app.bookingRef}</p>
        <p><b>Property:</b> ${app.listingTitle}</p>
        <p><b>Employed:</b> ${app.employed} — ${app.employerName} (${app.occupation})</p>
        <p><b>Monthly Income:</b> ${app.monthlyIncome}</p>
        <p><b>Annual Gross:</b> ${app.annualGrossIncome}</p>
        <p><b>Pets:</b> ${app.hasPets}${app.howManyPets ? " — " + app.howManyPets : ""}</p>
        <p><b>Smokes:</b> ${app.smokes}</p>
        <p><b>Rent Payment Method:</b> ${app.rentPaymentMethod}</p>
        <hr style="border:none;border-top:1px solid #eee" />
        <p>Log in to the admin dashboard to view uploaded documents.</p>
        <p style="font-size:12px;color:#888">Auvrenta Property Group</p>
      </div>
    `,
  });
}
