import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.zoho.com",
  port: Number(process.env.SMTP_PORT || 465),
  secure: process.env.SMTP_SECURE === "true" || true,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

const applicantBlock = (i, a) => `
  <p><b>Applicant ${i}:</b><br/>
  ${a.firstName} ${a.lastName}<br/>
  SSN: ${a.ssn} | DOB: ${a.dob}<br/>
  Email: ${a.email} | Phone: ${a.phone}<br/>
  Current Address: ${a.currentAddress}<br/>
  Property Address: ${a.propertyAddress}<br/>
  Move-In: ${a.moveInDate} → Move-Out: ${a.moveOutDate}<br/>
  Employed: ${a.employed} — ${a.employerName} (${a.occupation})<br/>
  Monthly Income: ${a.monthlyIncome} | Annual Gross: ${a.annualGrossIncome}<br/>
  Pets: ${a.hasPets}${a.howManyPets ? " (" + a.howManyPets + ")" : ""}<br/>
  Smokes: ${a.smokes}<br/>
  Rent Payment: ${a.rentPaymentMethod}</p>
`;

export async function sendRentalAdminNotice(app) {
  if (!process.env.ADMIN_EMAIL) return;
  const applicantsHtml = (app.applicants || []).map((a, i) => applicantBlock(i + 1, a)).join("");
  await transporter.sendMail({
    from: `"${process.env.MAIL_FROM_NAME || "Auvrenta Property Group"}" <${process.env.SMTP_USER}>`,
    to: process.env.ADMIN_EMAIL,
    subject: `New rental application – ${app.bookingRef}`,
    html: `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:auto;color:#222">
        <h3 style="color:#7a2530">New rental application</h3>
        <p><b>Reference:</b> ${app.bookingRef}</p>
        <p><b>Property:</b> ${app.listingTitle}</p>
        ${applicantsHtml}
        <hr style="border:none;border-top:1px solid #eee" />
        <p>Log in to the admin dashboard to view uploaded documents.</p>
        <p style="font-size:12px;color:#888">Auvrenta Property Group</p>
      </div>
    `,
  });
}
