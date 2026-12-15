import Viewing from "../models/viewingModel.js";
import Listing from "../models/listingModel.js";
import { errorHandler } from "../utils/error.js";
import { sendViewingConfirmation, sendAdminViewingNotice } from "../utils/sendViewingEmail.js";

const makeRef = () =>
  "AV-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();

export const createViewing = async (req, res, next) => {
  try {
    const {
      listingId, fullName, email, phone, visitors,
      preferredDate, preferredTime, alternateDate, alternateTime,
      termsAgreed, infoConfirmed,
    } = req.body;

    if (!listingId) return next(errorHandler(400, "Listing ID required"));
    if (!fullName || !email || !phone || !preferredDate || !preferredTime)
      return next(errorHandler(400, "Missing required fields"));
    if (termsAgreed !== "true" && termsAgreed !== true)
      return next(errorHandler(400, "You must agree to viewing rules"));
    if (infoConfirmed !== "true" && infoConfirmed !== true)
      return next(errorHandler(400, "You must confirm information is accurate"));
    if (!req.files?.idFront?.[0] || !req.files?.idBack?.[0])
      return next(errorHandler(400, "ID front and back are required"));

    const listing = await Listing.findById(listingId);
    if (!listing) return next(errorHandler(404, "Listing not found"));

    const viewing = await Viewing.create({
      listing: listing._id,
      listingTitle: listing.title,
      fullName, email, phone,
      visitors: Number(visitors) || 1,
      preferredDate, preferredTime,
      alternateDate: alternateDate || "",
      alternateTime: alternateTime || "",
      idFrontFileName: req.files.idFront[0].originalname,
      idFrontPath: `/uploads/ids/${req.files.idFront[0].filename}`,
      idBackFileName: req.files.idBack[0].originalname,
      idBackPath: `/uploads/ids/${req.files.idBack[0].filename}`,
      termsAgreed: true,
      infoConfirmed: true,
      bookingRef: makeRef(),
    });

    sendViewingConfirmation(viewing).catch((e) => console.error("Visitor email error:", e.message));
    sendAdminViewingNotice(viewing).catch((e) => console.error("Admin email error:", e.message));

    res.status(201).json({ success: true, bookingRef: viewing.bookingRef, message: "Viewing request received" });
  } catch (err) { next(err); }
};

export const getViewingByRef = async (req, res, next) => {
  try {
    const v = await Viewing.findOne({ bookingRef: req.params.ref });
    if (!v) return next(errorHandler(404, "Booking not found"));
    res.status(200).json({
      bookingRef: v.bookingRef, fullName: v.fullName, email: v.email,
      listingTitle: v.listingTitle, preferredDate: v.preferredDate,
      preferredTime: v.preferredTime, status: v.status,
    });
  } catch (err) { next(err); }
};

export const getViewings = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.listing) filter.listing = req.query.listing;
    const list = await Viewing.find(filter).sort({ createdAt: -1 });
    res.status(200).json(list);
  } catch (err) { next(err); }
};

export const updateViewingStatus = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    const allowed = ["pending", "verified", "approved", "declined", "completed"];
    if (status && !allowed.includes(status)) return next(errorHandler(400, "Invalid status"));
    const update = {};
    if (status) update.status = status;
    if (typeof adminNote === "string") update.adminNote = adminNote;
    const updated = await Viewing.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!updated) return next(errorHandler(404, "Viewing not found"));
    res.status(200).json(updated);
  } catch (err) { next(err); }
};

export const resendViewingEmail = async (req, res, next) => {
  try {
    const v = await Viewing.findById(req.params.id);
    if (!v) return next(errorHandler(404, "Viewing not found"));
    await sendViewingConfirmation(v);
    res.status(200).json({ message: "Email resent" });
  } catch (err) { next(err); }
};
