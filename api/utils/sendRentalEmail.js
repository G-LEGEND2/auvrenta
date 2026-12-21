import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.zoho.com",
  port: Number(process.env.SMTP_PORT || 465),
  secure: process.env.SMTP_SECURE === "true" || true,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

const applicantBlock = (title, a) => {
  if (!a) return "";
  return `
    <p><b>${title}:</b><br/>
    Employed: ${a.employed}<br/>
    Employer: ${a.employerName}<br/>
    Occupation: ${a.occupation}<br/>
    Monthly Income: ${a.monthlyIncome}<br/>
    Annual Gross: ${a.annualGrossIncome}<br/>
    Pets: ${a.hasPets}${a.howManyPets ? " (" + a.howManyPets + ")" : ""}<br/>
    Smokes: ${a.smokes}<br/>
    Rent Payment: ${a.rentPaymentMethod}</p>
  `;
};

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
        ${applicantBlock("Applicant 1", app.applicant1)}
        ${applicantBlock("Applicant 2", app.applicant2) || "<p><i>No second applicant</i></p>"}
        <hr style="border:none;border-top:1px solid #eee" />
        <p>Log in to the admin dashboard to view uploaded documents.</p>
        <p style="font-size:12px;color:#888">Auvrenta Property Group</p>
      </div>
    `,
  });
}
