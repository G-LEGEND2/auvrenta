import RentalApplication from "../models/rentalModel.js";
import Listing from "../models/listingModel.js";
import { errorHandler } from "../utils/error.js";
import { sendRentalAdminNotice } from "../utils/sendRentalEmail.js";

const makeRef = () =>
  "RA-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();

const buildApplicant = (p, body, files) => ({
  firstName: body[`${p}FirstName`].trim(),
  lastName: body[`${p}LastName`].trim(),
  ssn: body[`${p}Ssn`].trim(),
  dob: body[`${p}Dob`],
  email: body[`${p}Email`].toLowerCase().trim(),
  phone: body[`${p}Phone`].trim(),

  currentAddress: body[`${p}CurrentAddress`].trim(),
  propertyAddress: body[`${p}PropertyAddress`].trim(),
  moveInDate: body[`${p}MoveInDate`],
  moveOutDate: body[`${p}MoveOutDate`],

  employed: body[`${p}Employed`],
  employerName: body[`${p}EmployerName`].trim(),
  occupation: body[`${p}Occupation`].trim(),
  monthlyIncome: String(body[`${p}MonthlyIncome`]).trim(),
  annualGrossIncome: String(body[`${p}AnnualGrossIncome`]).trim(),
  proofOfIncomePath: files[`${p}ProofOfIncome`]?.[0]
    ? `/uploads/rentals/${files[`${p}ProofOfIncome`][0].filename}` : "",

  dlFront: `/uploads/rentals/${files[`${p}DlFront`][0].filename}`,
  dlBack: `/uploads/rentals/${files[`${p}DlBack`][0].filename}`,
  ssnFront: `/uploads/rentals/${files[`${p}SsnFront`][0].filename}`,
  ssnBack: `/uploads/rentals/${files[`${p}SsnBack`][0].filename}`,

  hasPets: body[`${p}HasPets`],
  howManyPets: body[`${p}HasPets`] === "Yes" ? (body[`${p}HowManyPets`] || "").trim() : "",
  smokes: body[`${p}Smokes`],
  rentPaymentMethod: body[`${p}RentPaymentMethod`],
});

const validateApplicant = (p, body, files, next) => {
  if (!body[`${p}FirstName`] || !body[`${p}LastName`])
    return next(errorHandler(400, `${p} – name required`));
  if (!body[`${p}Ssn`]) return next(errorHandler(400, `${p} – SSN required`));
  if (!body[`${p}Dob`]) return next(errorHandler(400, `${p} – DOB required`));
  if (!body[`${p}Email`] || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body[`${p}Email`]))
    return next(errorHandler(400, `${p} – valid email required`));
  if (!body[`${p}Phone`]) return next(errorHandler(400, `${p} – phone required`));

  if (!body[`${p}CurrentAddress`]) return next(errorHandler(400, `${p} – current address required`));
  if (!body[`${p}PropertyAddress`]) return next(errorHandler(400, `${p} – property address required`));
  if (!body[`${p}MoveInDate`]) return next(errorHandler(400, `${p} – move-in date required`));
  if (!body[`${p}MoveOutDate`]) return next(errorHandler(400, `${p} – move-out date required`));

  const docFields = ["DlFront", "DlBack", "SsnFront", "SsnBack"];
  for (const f of docFields) {
    if (!files?.[`${p}${f}`]?.[0])
      return next(errorHandler(400, `${p} – all 4 ID docs required`));
  }
  if (!["Yes", "No"].includes(body[`${p}Employed`]))
    return next(errorHandler(400, `${p} – employment answer required`));
  if (!body[`${p}EmployerName`] || !body[`${p}Occupation`] ||
      !body[`${p}MonthlyIncome`] || !body[`${p}AnnualGrossIncome`])
    return next(errorHandler(400, `${p} – missing employment fields`));

  if (!["Yes", "No"].includes(body[`${p}HasPets`]))
    return next(errorHandler(400, `${p} – pets answer required`));
  if (!["Yes", "No", "Occasionally"].includes(body[`${p}Smokes`]))
    return next(errorHandler(400, `${p} – smoking answer required`));
  if (!["Bank Payment", "Chime Pay", "Other"].includes(body[`${p}RentPaymentMethod`]))
    return next(errorHandler(400, `${p} – rent payment method required`));

  return true;
};

export const createRentalApplication = async (req, res, next) => {
  try {
    const body = req.body;
    const files = req.files;

    if (!body.listingId) return next(errorHandler(400, "Listing ID required"));
    if (body.certified !== "true" && body.certified !== true)
      return next(errorHandler(400, "Certification required"));

    const prefixList = [];
    for (let i = 1; i <= 7; i++) {
      const p = `a${i}`;
      if (body[`${p}FirstName`] || files?.[`${p}DlFront`]?.[0]) {
        prefixList.push(p);
      }
    }
    if (prefixList.length === 0)
      return next(errorHandler(400, "At least one applicant is required"));
    if (prefixList.length > 7)
      return next(errorHandler(400, "Maximum 7 applicants allowed"));

    for (const p of prefixList) {
      const ok = validateApplicant(p, body, files, next);
      if (!ok) return;
    }

    const listing = await Listing.findById(body.listingId);
    if (!listing) return next(errorHandler(404, "Listing not found"));

    const applicants = prefixList.map((p) => buildApplicant(p, body, files));

    const app = await RentalApplication.create({
      listing: listing._id,
      listingTitle: listing.title,
      bookingRef: makeRef(),
      applicants,
      certified: true,
    });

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
