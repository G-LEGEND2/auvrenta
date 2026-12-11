import nodemailer from "nodemailer";
import dotenv from "dotenv";

// Force load the .env file right here just in case
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtppro.zoho.com",
  port: Number(process.env.SMTP_PORT || 465),
  secure: process.env.SMTP_SECURE === "true" || true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  debug: true, // This will print the SMTP connection logs to your terminal
  logger: true,
});

export async function sendViewingConfirmation(viewing) {
  const {
    fullName, email, listingTitle,
    preferredDate, preferredTime, bookingRef,
  } = viewing;

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:auto;color:#222;line-height:1.55">
    <h2 style="margin-bottom:4px;color:#7a2530">Booking confirmed</h2>
    <p style="font-size:14px;color:#666;margin-top:0">Subject: Your Private Apartment Viewing Request Has Been Received</p>
    <p>Dear ${fullName},</p>
    <p>Thank you for scheduling a private self-guided viewing of our available apartment.</p>
    <p>We are pleased to confirm that your viewing request has been successfully received.</p>
    <p><strong>Your appointment details are provided below:</strong></p>
    <table style="border-collapse:collapse;margin:10px 0;font-size:14px">
      <tr><td style="padding:4px 12px 4px 0"><b>Property:</b></td><td>${listingTitle}</td></tr>
      <tr><td style="padding:4px 12px 4px 0"><b>Appointment date:</b></td><td>${preferredDate}</td></tr>
      <tr><td style="padding:4px 12px 4px 0"><b>Appointment time:</b></td><td>${preferredTime}</td></tr>
      <tr><td style="padding:4px 12px 4px 0"><b>Booking reference:</b></td><td>${bookingRef}</td></tr>
      <tr><td style="padding:4px 12px 4px 0"><b>Registered email:</b></td><td>${email}</td></tr>
    </table>
    <h3 style="color:#7a2530">What happens next?</h3>
    <p>Our property management team will review your booking information and complete the necessary verification and access arrangements.</p>
    <p>Where a viewing security arrangement is applicable and legally permitted, you will receive a separate written notice explaining its purpose, amount, refund conditions, and payment procedure before any payment is requested.</p>
    <p>The purpose of this precaution is to protect the apartment, its fixtures, appliances, furnishings, and other belongings while prospective visitors conduct their inspections.</p>
    <p>Once all applicable requirements have been completed, your individual access instructions will be sent to your registered email address.</p>
    <h3 style="color:#7a2530">Important viewing guidelines:</h3>
    <ul>
      <li>Please arrive within your scheduled viewing window.</li>
      <li>Only verified and registered visitors may enter.</li>
      <li>Do not share your access credentials with anyone.</li>
      <li>Please do not remove, relocate, or tamper with any property belonging to the owner.</li>
      <li>Report any existing damage or maintenance concerns immediately.</li>
      <li>Ensure the apartment is securely locked when leaving.</li>
    </ul>
    <p>We appreciate your cooperation and look forward to providing you with a convenient viewing experience.</p>
    <p>Kind regards,<br/><b>Auvrenta Property Group</b></p>
    <hr style="border:none;border-top:1px solid #eee;margin:20px 0"/>
    <p style="font-size:12px;color:#888">Auvrenta Property Group · info@auvrentapropertygroup.com</p>
  </div>`;

  await transporter.sendMail({
    from: `"${process.env.MAIL_FROM_NAME || "Auvrenta Property Group"}" <${process.env.SMTP_USER}>`,
    to: email,
    replyTo: process.env.ADMIN_EMAIL || process.env.SMTP_USER,
    subject: "Your Private Apartment Viewing Request Has Been Received",
    html,
  });
}

export async function sendAdminViewingNotice(viewing) {
  if (!process.env.ADMIN_EMAIL) {
    console.log("Skipping admin email: ADMIN_EMAIL is not defined in .env");
    return;
  }
  
  await transporter.sendMail({
    from: `"${process.env.MAIL_FROM_NAME || "Auvrenta Property Group"}" <${process.env.SMTP_USER}>`,
    to: process.env.ADMIN_EMAIL,
    subject: `New self-viewing request - ${viewing.bookingRef}`,
    html: `
      <h3>New self-viewing request</h3>
      <p><b>Property:</b> ${viewing.listingTitle}</p>
      <p><b>Name:</b> ${viewing.fullName}</p>
      <p><b>Email:</b> ${viewing.email}</p>
      <p><b>Phone:</b> ${viewing.phone}</p>
      <p><b>Preferred:</b> ${viewing.preferredDate} - ${viewing.preferredTime}</p>
      <p><b>Alternate:</b> ${viewing.alternateDate || "-"} - ${viewing.alternateTime || "-"}</p>
      <p><b>Visitors:</b> ${viewing.visitors}</p>
      <p><b>Ref:</b> ${viewing.bookingRef}</p>
    `,
  });
}
