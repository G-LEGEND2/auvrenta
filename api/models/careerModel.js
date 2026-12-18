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
    formUrl: { type: String, default: "" },
    requireSelfie: { type: Boolean, default: true },
    writeups: { type: [writeupSchema], default: [] },
  },
  { timestamps: true }
);
export const CareerSettings = mongoose.model("CareerSettings", careerSettingsSchema);

const careerApplicationSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    idFrontPath: { type: String, required: true },
    idBackPath: { type: String, required: true },
    selfiePath: { type: String, default: "" },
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
