import express from "express";
import {
  createRentalApplication, getRentalApplications,
  updateRentalApplication, deleteRentalApplication,
} from "../controllers/rentalController.js";
import { verifyAdmin } from "../utils/verifyAdmin.js";
import { rentalUpload } from "../middleware/rentalUpload.js";

const router = express.Router();

const applicantFileFields = [];
for (let i = 1; i <= 7; i++) {
  applicantFileFields.push(
    { name: `a${i}DlFront`, maxCount: 1 },
    { name: `a${i}DlBack`, maxCount: 1 },
    { name: `a${i}SsnFront`, maxCount: 1 },
    { name: `a${i}SsnBack`, maxCount: 1 },
    { name: `a${i}ProofOfIncome`, maxCount: 1 }
  );
}

router.post("/create", rentalUpload.fields(applicantFileFields), createRentalApplication);
router.get("/get", verifyAdmin, getRentalApplications);
router.post("/status/:id", verifyAdmin, updateRentalApplication);
router.delete("/delete/:id", verifyAdmin, deleteRentalApplication);

export default router;
