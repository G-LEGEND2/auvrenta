import mongoose from "mongoose";

const rentalApplicationSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
    listingTitle: { type: String, required: true },
    bookingRef: { type: String, required: true, unique: true, index: true },

    // Applicant 1 — required
    a1DlFront: { type: String, required: true },
    a1DlBack: { type: String, required: true },
    a1SsnFront: { type: String, required: true },
    a1SsnBack: { type: String, required: true },

    // Applicant 2 — optional (all 4 or none)
    a2DlFront: { type: String, default: "" },
    a2DlBack: { type: String, default: "" },
    a2SsnFront: { type: String, default: "" },
    a2SsnBack: { type: String, default: "" },

    // Employment & Income (applicant 2 context per owner's form)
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
