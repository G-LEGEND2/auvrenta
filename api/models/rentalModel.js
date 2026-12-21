import mongoose from "mongoose";

const fullApplicantSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  ssn: { type: String, required: true, trim: true },
  dob: { type: String, required: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },

  // Address + Dates
  currentAddress: { type: String, required: true, trim: true },
  propertyAddress: { type: String, required: true, trim: true },
  moveInDate: { type: String, required: true },
  moveOutDate: { type: String, required: true },

  // Employment
  employed: { type: String, enum: ["Yes", "No"], required: true },
  employerName: { type: String, required: true, trim: true },
  occupation: { type: String, required: true, trim: true },
  monthlyIncome: { type: String, required: true, trim: true },
  annualGrossIncome: { type: String, required: true, trim: true },
  proofOfIncomePath: { type: String, default: "" },

  // Proof of identity
  dlFront: { type: String, required: true },
  dlBack: { type: String, required: true },
  ssnFront: { type: String, required: true },
  ssnBack: { type: String, required: true },

  // Household
  hasPets: { type: String, enum: ["Yes", "No"], required: true },
  howManyPets: { type: String, default: "", trim: true },
  smokes: { type: String, enum: ["Yes", "No", "Occasionally"], required: true },
  rentPaymentMethod: {
    type: String,
    enum: ["Bank Payment", "Chime Pay", "Other"],
    required: true,
  },
}, { _id: true });

const rentalApplicationSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
    listingTitle: { type: String, required: true },
    bookingRef: { type: String, required: true, unique: true, index: true },

    applicants: {
      type: [fullApplicantSchema],
      required: true,
      validate: [(v) => v.length >= 1 && v.length <= 7, "1–7 applicants allowed"],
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
