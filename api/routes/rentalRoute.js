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
    { name: "a1DlFront", maxCount: 1 },
    { name: "a1DlBack", maxCount: 1 },
    { name: "a1SsnFront", maxCount: 1 },
    { name: "a1SsnBack", maxCount: 1 },
    { name: "a1ProofOfIncome", maxCount: 1 },
    { name: "a2DlFront", maxCount: 1 },
    { name: "a2DlBack", maxCount: 1 },
    { name: "a2SsnFront", maxCount: 1 },
    { name: "a2SsnBack", maxCount: 1 },
    { name: "a2ProofOfIncome", maxCount: 1 },
  ]),
  createRentalApplication
);

router.get("/get", verifyAdmin, getRentalApplications);
router.post("/status/:id", verifyAdmin, updateRentalApplication);
router.delete("/delete/:id", verifyAdmin, deleteRentalApplication);

export default router;
