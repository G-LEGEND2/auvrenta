import mongoose from "mongoose";

// Single global settings document (only one record ever)
const careerSettingsSchema = new mongoose.Schema(
  {
    isOpen: { type: Boolean, default: false },
    formUrl: { type: String, default: "" },
    requireSelfie: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const CareerSettings = mongoose.model("CareerSettings", careerSettingsSchema);

// One applicant submission
const careerApplicationSchema = new mongoose.Schema(
  {
    idFrontPath: { type: String, required: true },
    idBackPath: { type: String, required: true },
    selfiePath: { type: String, default: "" },

    status: {
      type: String,
      enum: ["new", "contacted", "hired", "rejected"],
      default: "new",
    },
    adminNote: { type: String, default: "" },
  },
  { timestamps: true }
);

export const CareerApplication = mongoose.model(
  "CareerApplication",
  careerApplicationSchema
);

// Waitlist email when closed
const careerWaitlistSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    notified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const CareerWaitlist = mongoose.model("CareerWaitlist", careerWaitlistSchema);
