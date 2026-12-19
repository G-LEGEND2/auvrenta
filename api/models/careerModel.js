import mongoose from "mongoose";

const writeupSchema = new mongoose.Schema(
  {
    topic: { type: String, required: true, trim: true },
    note: { type: String, required: true, trim: true },
  },
  { _id: true }
);

const careerSettingsSchema = new mongoose.Schema(
  {
    isOpen: { type: Boolean, default: false },
    formUrl: { type: String, default: "" }, // kept for backward compat; no longer used
    requireSelfie: { type: Boolean, default: true },
    writeups: { type: [writeupSchema], default: [] },
  },
  { timestamps: true }
);
export const CareerSettings = mongoose.model("CareerSettings", careerSettingsSchema);

const careerApplicationSchema = new mongoose.Schema(
  {
    // Personal
    firstName: { type: String, required: true, trim: true },
    middleName: { type: String, default: "", trim: true },
    lastName: { type: String, required: true, trim: true },
    roleApplyingFor: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    dateOfBirth: { type: String, required: true },
    currentEmployment: { type: String, required: true, trim: true },

    // Contact
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },

    // Questions
    criminalRecord: { type: String, enum: ["Yes", "No"], required: true },
    criminalRecordExplanation: { type: String, default: "", trim: true },
    workPermissionUS: { type: String, enum: ["Yes", "No"], required: true },
    felonyConviction: { type: String, enum: ["Yes", "No"], required: true },
    felonyExplanation: { type: String, default: "", trim: true },
    startAvailability: { type: String, required: true, trim: true },

    // Confirmation
    confirmed: { type: Boolean, required: true, default: false },

    // ID uploads
    idFrontPath: { type: String, required: true },
    idBackPath: { type: String, required: true },
    selfiePath: { type: String, default: "" },

    // Admin state
    status: { type: String, enum: ["new", "contacted", "hired", "rejected"], default: "new" },
    adminNote: { type: String, default: "" },
  },
  { timestamps: true }
);
export const CareerApplication = mongoose.model("CareerApplication", careerApplicationSchema);

const careerWaitlistSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    notified: { type: Boolean, default: false },
  },
  { timestamps: true }
);
export const CareerWaitlist = mongoose.model("CareerWaitlist", careerWaitlistSchema);
