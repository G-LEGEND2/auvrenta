import express from "express";
import {
  createRentalApplication, getRentalApplications,
  updateRentalApplication, deleteRentalApplication,
} from "../controllers/rentalController.js";
import { verifyAdmin } from "../utils/verifyAdmin.js";
import { rentalUpload } from "../middleware/rentalUpload.js";

const router = express.Router();

router.post(
  "/create",
  rentalUpload.fields([
    { name: "dlFront", maxCount: 1 },
    { name: "dlBack", maxCount: 1 },
    { name: "ssnFront", maxCount: 1 },
    { name: "ssnBack", maxCount: 1 },
    { name: "proofOfIncome", maxCount: 1 },
  ]),
  createRentalApplication
);

router.get("/get", verifyAdmin, getRentalApplications);
router.post("/status/:id", verifyAdmin, updateRentalApplication);
router.delete("/delete/:id", verifyAdmin, deleteRentalApplication);

export default router;
