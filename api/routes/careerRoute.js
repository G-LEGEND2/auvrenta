import express from "express";
import {
  getCareerSettings, updateCareerSettings,
  addWriteup, updateWriteup, deleteWriteup,
  createCareerApplication, getCareerApplications,
  updateCareerApplication, deleteCareerApplication,
  addCareerWaitlist, getCareerWaitlist, deleteCareerWaitlist,
} from "../controllers/careerController.js";
import { verifyAdmin } from "../utils/verifyAdmin.js";
import { careerUpload } from "../middleware/careerUpload.js";

const router = express.Router();

// PUBLIC
router.get("/settings", getCareerSettings);
router.post("/apply", careerUpload.fields([
  { name: "idFront", maxCount: 1 },
  { name: "idBack", maxCount: 1 },
  { name: "selfie", maxCount: 1 },
]), createCareerApplication);
router.post("/waitlist", addCareerWaitlist);

// ADMIN — settings
router.post("/settings", verifyAdmin, updateCareerSettings);

// ADMIN — writeups
router.post("/writeups", verifyAdmin, addWriteup);
router.post("/writeups/:writeupId", verifyAdmin, updateWriteup);
router.delete("/writeups/:writeupId", verifyAdmin, deleteWriteup);

// ADMIN — applications
router.get("/applications", verifyAdmin, getCareerApplications);
router.post("/applications/:id", verifyAdmin, updateCareerApplication);
router.delete("/applications/:id", verifyAdmin, deleteCareerApplication);

// ADMIN — waitlist
router.get("/waitlist", verifyAdmin, getCareerWaitlist);
router.delete("/waitlist/:id", verifyAdmin, deleteCareerWaitlist);

export default router;
