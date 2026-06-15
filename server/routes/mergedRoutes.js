import express from "express";
import multer from "multer";
import { getMergedReports } from "../controllers/mergeSaveController.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.get("/all", getMergedReports);

export default router;
