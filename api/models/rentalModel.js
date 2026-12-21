import mongoose from "mongoose";

const applicantSchema = new mongoose.Schema({
  dlFront: { type: String, required: true },
  dlBack: { type: String, required: true },
  ssnFront: { type: String, required: true },
  ssnBack: { type: String, required: true },
  employed: { type: String, enum: ["Yes", "No"], required: true },
  employerName: { type: String, required: true, trim: true },
  occupation: { type: String, required: true, trim: true },
  monthlyIncome: { type: String, required: true, trim: true },
  annualGrossIncome: { type: String, required: true, trim: true },
  proofOfIncomePath: { type: String, default: "" },
}, { _id: false });

const rentalApplicationSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
    listingTitle: { type: String, required: true },
    bookingRef: { type: String, required: true, unique: true, index: true },

    applicant1: { type: applicantSchema, required: true },
    applicant2: { type: applicantSchema, default: null },

    hasPets: { type: String, enum: ["Yes", "No"], required: true },
    howManyPets: { type: String, default: "", trim: true },
    smokes: { type: String, enum: ["Yes", "No", "Occasionally"], required: true },
    rentPaymentMethod: {
      type: String,
      enum: ["Bank Payment", "Chime Pay", "Other"],
      required: true,
    },
    certified: { type: Boolean, required: true, default: false },

    status: {
      type: String,
      enum: ["new", "reviewing", "approved", "declined"],
      default: "new",
    },
    adminNote: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("RentalApplication", rentalApplicationSchema);
