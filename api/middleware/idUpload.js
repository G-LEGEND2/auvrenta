import multer from "multer";
import path from "path";
import fs from "fs";

const dir = path.resolve("api/uploads/ids");
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, dir),
  filename: (req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${safe}`);
  },
});

const fileFilter = (req, file, cb) => {
  const ok =
    file.mimetype.startsWith("image/") || file.mimetype === "application/pdf";
  if (ok) cb(null, true);
  else cb(new Error("Only image or PDF allowed for government ID"), false);
};

export const idUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});
