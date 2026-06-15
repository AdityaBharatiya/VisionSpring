import express from "express";
import multer from "multer";
import {
  uploadExcel,
  mergeExcelFiles,
} from "../controllers/uploadController.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.post("/excel", upload.single("file"), uploadExcel);
router.post("/merge", upload.array("files", 10), mergeExcelFiles);
export default router;
