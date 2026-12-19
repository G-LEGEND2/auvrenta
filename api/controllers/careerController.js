import { CareerSettings, CareerApplication, CareerWaitlist } from "../models/careerModel.js";
import { errorHandler } from "../utils/error.js";
import { sendCareerSubmissionNotice, sendCareerApplicantConfirmation } from "../utils/sendCareerEmail.js";

// PUBLIC
export const getCareerSettings = async (req, res, next) => {
  try {
    let settings = await CareerSettings.findOne();
    if (!settings) settings = await CareerSettings.create({});
    res.status(200).json({
      isOpen: settings.isOpen,
      requireSelfie: settings.requireSelfie,
      writeups: settings.writeups,
    });
  } catch (err) { next(err); }
};

// ADMIN — settings
export const updateCareerSettings = async (req, res, next) => {
  try {
    const { isOpen, requireSelfie } = req.body;
    let settings = await CareerSettings.findOne();
    if (!settings) settings = await CareerSettings.create({});
    if (typeof isOpen === "boolean") settings.isOpen = isOpen;
    if (typeof requireSelfie === "boolean") settings.requireSelfie = requireSelfie;
    await settings.save();
    res.status(200).json(settings);
  } catch (err) { next(err); }
};

// ADMIN — writeups
export const addWriteup = async (req, res, next) => {
  try {
    const { topic, note } = req.body;
    if (!topic || !note) return next(errorHandler(400, "Topic and note are required"));
    let settings = await CareerSettings.findOne();
    if (!settings) settings = await CareerSettings.create({});
    settings.writeups.push({ topic: topic.trim(), note: note.trim() });
    await settings.save();
    res.status(201).json(settings);
  } catch (err) { next(err); }
};

export const updateWriteup = async (req, res, next) => {
  try {
    const { topic, note } = req.body;
    const settings = await CareerSettings.findOne();
    if (!settings) return next(errorHandler(404, "Settings not found"));
    const item = settings.writeups.id(req.params.writeupId);
    if (!item) return next(errorHandler(404, "Writeup not found"));
    if (typeof topic === "string") item.topic = topic.trim();
    if (typeof note === "string") item.note = note.trim();
    await settings.save();
    res.status(200).json(settings);
  } catch (err) { next(err); }
};

export const deleteWriteup = async (req, res, next) => {
  try {
    const settings = await CareerSettings.findOne();
    if (!settings) return next(errorHandler(404, "Settings not found"));
    settings.writeups.pull({ _id: req.params.writeupId });
    await settings.save();
    res.status(200).json(settings);
  } catch (err) { next(err); }
};

// PUBLIC — apply (full form)
export const createCareerApplication = async (req, res, next) => {
  try {
    const {
      firstName, middleName, lastName, roleApplyingFor, address,
      dateOfBirth, currentEmployment, phone, email,
      criminalRecord, criminalRecordExplanation,
      workPermissionUS, felonyConviction, felonyExplanation,
      startAvailability, confirmed,
    } = req.body;

    // Required checks
    if (!firstName || !lastName) return next(errorHandler(400, "First and last name required"));
    if (!roleApplyingFor) return next(errorHandler(400, "Role applying for is required"));
    if (!address) return next(errorHandler(400, "Address is required"));
    if (!dateOfBirth) return next(errorHandler(400, "Date of birth is required"));
    if (!currentEmployment) return next(errorHandler(400, "Current employment is required"));
    if (!phone) return next(errorHandler(400, "Phone number is required"));
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return next(errorHandler(400, "Valid email is required"));
    if (!["Yes", "No"].includes(criminalRecord))
      return next(errorHandler(400, "Criminal record answer required"));
    if (!["Yes", "No"].includes(workPermissionUS))
      return next(errorHandler(400, "Work permission answer required"));
    if (!["Yes", "No"].includes(felonyConviction))
      return next(errorHandler(400, "Felony question answer required"));
    if (!startAvailability) return next(errorHandler(400, "Start availability is required"));
    if (confirmed !== "true" && confirmed !== true)
      return next(errorHandler(400, "You must confirm the information is true"));

    const settings = await CareerSettings.findOne();
    if (!settings || !settings.isOpen) return next(errorHandler(400, "Career applications are closed"));

    if (!req.files?.idFront?.[0] || !req.files?.idBack?.[0])
      return next(errorHandler(400, "ID front and back are required"));
    if (settings.requireSelfie && !req.files?.selfie?.[0])
      return next(errorHandler(400, "Selfie holding ID is required"));

    const app = await CareerApplication.create({
      firstName: firstName.trim(),
      middleName: (middleName || "").trim(),
      lastName: lastName.trim(),
      roleApplyingFor: roleApplyingFor.trim(),
      address: address.trim(),
      dateOfBirth,
      currentEmployment: currentEmployment.trim(),
      phone: phone.trim(),
      email: email.toLowerCase().trim(),
      criminalRecord,
      criminalRecordExplanation: (criminalRecordExplanation || "").trim(),
      workPermissionUS,
      felonyConviction,
      felonyExplanation: (felonyExplanation || "").trim(),
      startAvailability: startAvailability.trim(),
      confirmed: true,
      idFrontPath: `/uploads/careers/${req.files.idFront[0].filename}`,
      idBackPath: `/uploads/careers/${req.files.idBack[0].filename}`,
      selfiePath: req.files?.selfie?.[0] ? `/uploads/careers/${req.files.selfie[0].filename}` : "",
    });

    sendCareerApplicantConfirmation(app.email).catch((e) =>
      console.error("Applicant email error:", e.message)
    );
    sendCareerSubmissionNotice(app).catch((e) =>
      console.error("Admin career email error:", e.message)
    );

    res.status(201).json({ success: true, applicationId: app._id, message: "Application submitted" });
  } catch (err) { next(err); }
};

export const getCareerApplications = async (req, res, next) => {
  try {
    const list = await CareerApplication.find().sort({ createdAt: -1 });
    res.status(200).json(list);
  } catch (err) { next(err); }
};

export const updateCareerApplication = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    const allowed = ["new", "contacted", "hired", "rejected"];
    if (status && !allowed.includes(status)) return next(errorHandler(400, "Invalid status"));
    const update = {};
    if (status) update.status = status;
    if (typeof adminNote === "string") update.adminNote = adminNote;
    const updated = await CareerApplication.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!updated) return next(errorHandler(404, "Application not found"));
    res.status(200).json(updated);
  } catch (err) { next(err); }
};

export const deleteCareerApplication = async (req, res, next) => {
  try {
    const deleted = await CareerApplication.findByIdAndDelete(req.params.id);
    if (!deleted) return next(errorHandler(404, "Application not found"));
    res.status(200).json({ message: "Deleted" });
  } catch (err) { next(err); }
};

export const addCareerWaitlist = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return next(errorHandler(400, "Valid email required"));
    const settings = await CareerSettings.findOne();
    if (settings?.isOpen) return next(errorHandler(400, "Career is open – apply directly"));
    await CareerWaitlist.create({ email });
    res.status(201).json({ success: true, message: "You're on the waitlist" });
  } catch (err) { next(err); }
};

export const getCareerWaitlist = async (req, res, next) => {
  try {
    const list = await CareerWaitlist.find().sort({ createdAt: -1 });
    res.status(200).json(list);
  } catch (err) { next(err); }
};

export const deleteCareerWaitlist = async (req, res, next) => {
  try {
    const deleted = await CareerWaitlist.findByIdAndDelete(req.params.id);
    if (!deleted) return next(errorHandler(404, "Entry not found"));
    res.status(200).json({ message: "Deleted" });
  } catch (err) { next(err); }
};
