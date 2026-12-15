import express from "express";
import {
  createViewing, getViewingByRef, getViewings,
  updateViewingStatus, resendViewingEmail,
} from "../controllers/viewingController.js";
import { verifyAdmin } from "../utils/verifyAdmin.js";
import { idUpload } from "../middleware/idUpload.js";

const router = express.Router();

router.post(
  "/create",
  idUpload.fields([
    { name: "idFront", maxCount: 1 },
    { name: "idBack", maxCount: 1 },
  ]),
  createViewing
);
router.get("/ref/:ref", getViewingByRef);

router.get("/get", verifyAdmin, getViewings);
router.post("/status/:id", verifyAdmin, updateViewingStatus);
router.post("/resend/:id", verifyAdmin, resendViewingEmail);

export default router;
