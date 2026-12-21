import type { Request } from "express";
import multer from "multer";
import path from "node:path";

//configure multer for csv upload
const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    cb(null, path.join(process.cwd(), "uploads"));
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  },
});
const multerFilter: multer.Options["fileFilter"] = (_req, file, cb) => {
  if (file.mimetype === "text/csv" || file.originalname.endsWith(".csv")) {
    cb(null, true);
  } else {
    cb(new Error("Only CSV files are allowed"));
  }
};

export const upload = multer({
    storage,
    fileFilter: multerFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 //5MB
    }
})