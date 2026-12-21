import RentalApplication from "../models/rentalModel.js";
import Listing from "../models/listingModel.js";
import { errorHandler } from "../utils/error.js";
import { sendRentalAdminNotice } from "../utils/sendRentalEmail.js";

const makeRef = () =>
  "RA-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();

const buildApplicant = (prefix, body, files) => ({
  dlFront: `/uploads/rentals/${files[`${prefix}DlFront`][0].filename}`,
  dlBack: `/uploads/rentals/${files[`${prefix}DlBack`][0].filename}`,
  ssnFront: `/uploads/rentals/${files[`${prefix}SsnFront`][0].filename}`,
  ssnBack: `/uploads/rentals/${files[`${prefix}SsnBack`][0].filename}`,
  employed: body[`${prefix}Employed`],
  employerName: body[`${prefix}EmployerName`].trim(),
  occupation: body[`${prefix}Occupation`].trim(),
  monthlyIncome: String(body[`${prefix}MonthlyIncome`]).trim(),
  annualGrossIncome: String(body[`${prefix}AnnualGrossIncome`]).trim(),
  proofOfIncomePath: files[`${prefix}ProofOfIncome`]?.[0]
    ? `/uploads/rentals/${files[`${prefix}ProofOfIncome`][0].filename}` : "",
});

const validateApplicant = (prefix, body, files, required, next) => {
  const docFields = ["DlFront", "DlBack", "SsnFront", "SsnBack"];
  for (const f of docFields) {
    if (required && !files?.[`${prefix}${f}`]?.[0])
      return next(errorHandler(400, `${prefix} – missing ID doc`));
  }
  if (!required) {
    const any = docFields.some((f) => files?.[`${prefix}${f}`]?.[0]);
    if (!any) return false; // no A2
  }
  for (const f of docFields) {
    if (!files?.[`${prefix}${f}`]?.[0])
      return next(errorHandler(400, `${prefix} – all 4 ID docs required`));
  }
  if (!["Yes", "No"].includes(body[`${prefix}Employed`]))
    return next(errorHandler(400, `${prefix} – employment answer required`));
  if (!body[`${prefix}EmployerName`] || !body[`${prefix}Occupation`] ||
      !body[`${prefix}MonthlyIncome`] || !body[`${prefix}AnnualGrossIncome`])
    return next(errorHandler(400, `${prefix} – missing employment fields`));
  return true;
};

export const createRentalApplication = async (req, res, next) => {
  try {
    const body = req.body;
    const files = req.files;

    if (!body.listingId) return next(errorHandler(400, "Listing ID required"));

    // Household
    if (!["Yes", "No"].includes(body.hasPets)) return next(errorHandler(400, "Pets required"));
    if (!["Yes", "No", "Occasionally"].includes(body.smokes)) return next(errorHandler(400, "Smoking required"));
    if (!["Bank Payment", "Chime Pay", "Other"].includes(body.rentPaymentMethod))
      return next(errorHandler(400, "Rent payment method required"));
    if (body.certified !== "true" && body.certified !== true)
      return next(errorHandler(400, "Certification required"));

    // Applicant 1 — always required
    const a1 = validateApplicant("a1", body, files, true, next);
    if (!a1) return;

    // Applicant 2 — optional
    const a2 = validateApplicant("a2", body, files, false, next);
    if (a2 === undefined) return; // next() already called with error

    const listing = await Listing.findById(body.listingId);
    if (!listing) return next(errorHandler(404, "Listing not found"));

    const doc = {
      listing: listing._id,
      listingTitle: listing.title,
      bookingRef: makeRef(),
      applicant1: buildApplicant("a1", body, files),
      applicant2: a2 ? buildApplicant("a2", body, files) : null,
      hasPets: body.hasPets,
      howManyPets: body.hasPets === "Yes" ? (body.howManyPets || "").trim() : "",
      smokes: body.smokes,
      rentPaymentMethod: body.rentPaymentMethod,
      certified: true,
    };

    const app = await RentalApplication.create(doc);
    sendRentalAdminNotice(app).catch((e) => console.error("Rental admin email error:", e.message));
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
