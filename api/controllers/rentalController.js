import RentalApplication from "../models/rentalModel.js";
import Listing from "../models/listingModel.js";
import { errorHandler } from "../utils/error.js";
import { sendRentalAdminNotice } from "../utils/sendRentalEmail.js";

const makeRef = () =>
  "RA-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();

export const createRentalApplication = async (req, res, next) => {
  try {
    const {
      listingId, employed, employerName, occupation,
      monthlyIncome, annualGrossIncome,
      hasPets, howManyPets, smokes, rentPaymentMethod, certified,
    } = req.body;

    if (!listingId) return next(errorHandler(400, "Listing ID required"));
    if (!["Yes", "No"].includes(employed)) return next(errorHandler(400, "Employment answer required"));
    if (!employerName || !occupation || !monthlyIncome || !annualGrossIncome)
      return next(errorHandler(400, "Missing employment fields"));
    if (!["Yes", "No"].includes(hasPets)) return next(errorHandler(400, "Pets answer required"));
    if (!["Yes", "No", "Occasionally"].includes(smokes)) return next(errorHandler(400, "Smoking answer required"));
    if (!["Bank Payment", "Chime Pay", "Other"].includes(rentPaymentMethod))
      return next(errorHandler(400, "Rent payment method required"));
    if (certified !== "true" && certified !== true)
      return next(errorHandler(400, "Certification required"));

    // Applicant 1 — all 4 required
    const a1 = ["a1DlFront", "a1DlBack", "a1SsnFront", "a1SsnBack"];
    for (const field of a1) {
      if (!req.files?.[field]?.[0])
        return next(errorHandler(400, `Applicant 1 – ${field} file required`));
    }

    // Applicant 2 — either all 4 or none
    const a2 = ["a2DlFront", "a2DlBack", "a2SsnFront", "a2SsnBack"];
    const a2Provided = a2.filter((f) => req.files?.[f]?.[0]);
    if (a2Provided.length > 0 && a2Provided.length < 4) {
      return next(errorHandler(400,
        "Applicant 2 – please upload all 4 documents (DL front/back + SSN front/back) or leave all empty"));
    }

    const listing = await Listing.findById(listingId);
    if (!listing) return next(errorHandler(404, "Listing not found"));

    const app = await RentalApplication.create({
      listing: listing._id,
      listingTitle: listing.title,
      bookingRef: makeRef(),
      a1DlFront: `/uploads/rentals/${req.files.a1DlFront[0].filename}`,
      a1DlBack: `/uploads/rentals/${req.files.a1DlBack[0].filename}`,
      a1SsnFront: `/uploads/rentals/${req.files.a1SsnFront[0].filename}`,
      a1SsnBack: `/uploads/rentals/${req.files.a1SsnBack[0].filename}`,
      a2DlFront: req.files?.a2DlFront?.[0] ? `/uploads/rentals/${req.files.a2DlFront[0].filename}` : "",
      a2DlBack: req.files?.a2DlBack?.[0] ? `/uploads/rentals/${req.files.a2DlBack[0].filename}` : "",
      a2SsnFront: req.files?.a2SsnFront?.[0] ? `/uploads/rentals/${req.files.a2SsnFront[0].filename}` : "",
      a2SsnBack: req.files?.a2SsnBack?.[0] ? `/uploads/rentals/${req.files.a2SsnBack[0].filename}` : "",
      employed, employerName, occupation,
      monthlyIncome, annualGrossIncome,
      proofOfIncomePath: req.files?.proofOfIncome?.[0]
        ? `/uploads/rentals/${req.files.proofOfIncome[0].filename}` : "",
      hasPets,
      howManyPets: hasPets === "Yes" ? (howManyPets || "").trim() : "",
      smokes, rentPaymentMethod,
      certified: true,
    });

    sendRentalAdminNotice(app).catch((e) =>
      console.error("Rental admin email error:", e.message)
    );

    res.status(201).json({ success: true, bookingRef: app.bookingRef });
  } catch (err) { next(err); }
};

export const getRentalApplications = async (req, res, next) => {
  try {
    const list = await RentalApplication.find().sort({ createdAt: -1 });
    res.status(200).json(list);
  } catch (err) { next(err); }
};

export const updateRentalApplication = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    const allowed = ["new", "reviewing", "approved", "declined"];
    if (status && !allowed.includes(status)) return next(errorHandler(400, "Invalid status"));
    const update = {};
    if (status) update.status = status;
    if (typeof adminNote === "string") update.adminNote = adminNote;
    const updated = await RentalApplication.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!updated) return next(errorHandler(404, "Application not found"));
    res.status(200).json(updated);
  } catch (err) { next(err); }
};

export const deleteRentalApplication = async (req, res, next) => {
  try {
    const deleted = await RentalApplication.findByIdAndDelete(req.params.id);
    if (!deleted) return next(errorHandler(404, "Application not found"));
    res.status(200).json({ message: "Deleted" });
  } catch (err) { next(err); }
};
