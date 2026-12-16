import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

import { CareerSettings } from "../models/careerModel.js";

const topic = "Remote Listing Agent – United States";
const note = `Location: Remote – Applicants must reside in the USA.
Position: Listing Agent
Monthly Compensation: $3,750
Additional Performance-Based Earnings:
• 2.76% of the entire property sale price for qualifying completed property sales.
• 12% of the monthly rental amount for qualifying rental listings assigned to your portfolio.
Experience: No previous real estate experience required.
Training: Comprehensive training will be provided.
Probationary Period: Three months.

ABOUT THE POSITION
As a Listing Agent at Auvrenta Property Group, you will play an important role in supporting our property marketing, rental, and sales operations.
Your primary responsibility will be to advertise available properties across approved real estate listing platforms, manage incoming inquiries, assist with initial client onboarding, and identify prospective tenants and buyers.
You will work alongside an assigned Property Manager (Handler), who will oversee the property management process and provide guidance throughout your responsibilities.

KEY RESPONSIBILITIES

1. Property Listing and Marketing
• Create and publish property listings across approved real estate websites and advertising platforms.
• Upload property photographs, descriptions, rental prices, sale prices, and other relevant information.
• Ensure listings are accurate, professional, and up to date.
• Monitor active listings and update information whenever necessary.

2. Managing Rental and Sales Inquiries
• Respond professionally to incoming rental and property sales inquiries.
• Provide prospective tenants and buyers with basic information about available properties.
• Maintain communication with interested prospects.
• Identify serious prospective tenants and potential buyers.
• Forward interested and qualified prospects to your assigned Property Manager.

3. Client Onboarding and Follow-Up
• Assist prospective tenants and buyers with the initial onboarding process.
• Provide application instructions and explain the preliminary steps involved.
• Follow up with interested prospects.
• Maintain organized records of inquiries, applications, and communications.

4. Property Management Coordination
• Work directly with your assigned Property Manager (Handler).
• Provide updates about new inquiries, prospective tenants, and potential buyers.
• Report serious prospects promptly for further review.
• Follow the company's established procedures and instructions.

5. Listing Administration
• Maintain accurate property information across approved listing platforms.
• Monitor listing activity and incoming inquiries.
• Report listing issues and outdated information.
• Complete assigned administrative tasks within established timeframes.

COMPENSATION AND EARNING OPPORTUNITIES
Monthly Compensation: $3,750
Property Sales Commission – 2.76% of the entire sale price of qualifying properties successfully sold through your eligible listing and sales activities.
Rental Commission – 12% of the monthly rent for qualifying rental properties assigned to your portfolio. Rental commissions begin once you have your own listing and begin generating client activity. They continue while the applicable rental contract remains in effect, subject to the commission agreement.
Detailed commission calculations, eligibility requirements, payment conditions, and other compensation provisions will be provided in a separate agreement for successful applicants to review before accepting the position.

TRAINING AND THREE-MONTH PROBATIONARY PERIOD
Training during the initial three-month probationary period will cover:
• Creating and publishing professional property listings.
• Using different real estate advertising platforms.
• Managing rental and property sales inquiries.
• Communicating professionally with prospective tenants and buyers.
• Assisting with client onboarding.
• Coordinating with property managers.
• Understanding the company's listing and property management procedures.
During this period, your performance, reliability, communication, accuracy, and ability to follow instructions will be evaluated.
Upon successfully completing the three-month probationary period, eligible agents will receive official Auvrenta Property Group authorization and applicable company credentials to operate in their approved role on a full-time basis.
Any state-required real estate license must be obtained separately through the appropriate licensing authority.

WHO WE ARE LOOKING FOR
• Excellent written communication skills.
• Good organizational and time-management abilities.
• Professionalism and attention to detail.
• Reliability and accountability.
• Confidence using computers, smartphones, and online platforms.
• Ability to follow detailed instructions.
• A proactive approach to completing assigned tasks.
• Willingness to learn and develop professionally.
• Ability to communicate effectively with prospective tenants and buyers.
Previous real estate experience is not required.

WORK ARRANGEMENT
This is a remote opportunity available exclusively to applicants currently residing in the United States.
Successful applicants will work remotely while coordinating with their assigned Property Manager and the Auvrenta Property Group team.
Further details concerning the engagement arrangement, responsibilities, compensation, commissions, and applicable terms will be provided during the recruitment and onboarding process.

READY TO JOIN AUVRENTA PROPERTY GROUP?
If you are interested in real estate, enjoy communicating with people, and want to develop your professional skills while working remotely, we encourage you to apply.
You do not need previous real estate experience to be considered. We provide the training and guidance necessary to help successful applicants understand their responsibilities.
What matters most is your professionalism, reliability, willingness to learn, and commitment to delivering quality work.

TAKE THE NEXT STEP IN YOUR CAREER.
APPLY TODAY AND BECOME PART OF AUVRENTA PROPERTY GROUP.`;

async function run() {
  await mongoose.connect(process.env.MONGO);
  console.log("Connected to MongoDB");

  let settings = await CareerSettings.findOne();
  if (!settings) settings = await CareerSettings.create({});

  // Avoid duplicate seed
  const exists = settings.writeups.some((w) => w.topic === topic);
  if (exists) {
    console.log("Write-up already exists — skipping seed.");
  } else {
    settings.writeups.push({ topic, note });
    await settings.save();
    console.log("✅ Job description added to writeups.");
  }

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => { console.error(err); process.exit(1); });
