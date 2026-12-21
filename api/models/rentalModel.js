import mongoose from "mongoose";

const rentalApplicationSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
    listingTitle: { type: String, required: true },
    bookingRef: { type: String, required: true, unique: true, index: true },

    // Proof of Identity
    dlFront: { type: String, required: true },
    dlBack: { type: String, required: true },
    ssnFront: { type: String, required: true },
    ssnBack: { type: String, required: true },

    // Employment & Income
    employed: { type: String, enum: ["Yes", "No"], required: true },
    employerName: { type: String, required: true, trim: true },
    occupation: { type: String, required: true, trim: true },
    monthlyIncome: { type: String, required: true, trim: true },
    annualGrossIncome: { type: String, required: true, trim: true },
    proofOfIncomePath: { type: String, default: "" },

    // Lifestyle
    hasPets: { type: String, enum: ["Yes", "No"], required: true },
    howManyPets: { type: String, default: "", trim: true },
    smokes: { type: String, enum: ["Yes", "No", "Occasionally"], required: true },

    // Rent method
    rentPaymentMethod: {
      type: String,
      enum: ["Bank Payment", "Chime Pay", "Other"],
      required: true,
    },

    // Certification
    certified: { type: Boolean, required: true, default: false },

    // Admin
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
