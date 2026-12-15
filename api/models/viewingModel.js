import mongoose from "mongoose";

const viewingSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
    listingTitle: { type: String, required: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    visitors: { type: Number, required: true, min: 1, default: 1 },
    preferredDate: { type: String, required: true },
    preferredTime: { type: String, required: true },
    alternateDate: { type: String, default: "" },
    alternateTime: { type: String, default: "" },

    idFrontFileName: { type: String, required: true },
    idFrontPath: { type: String, required: true },
    idBackFileName: { type: String, required: true },
    idBackPath: { type: String, required: true },

    termsAgreed: { type: Boolean, required: true, default: false },
    infoConfirmed: { type: Boolean, required: true, default: false },
    bookingRef: { type: String, required: true, unique: true, index: true },
    status: {
      type: String,
      enum: ["pending", "verified", "approved", "declined", "completed"],
      default: "pending",
    },
    adminNote: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Viewing", viewingSchema);
