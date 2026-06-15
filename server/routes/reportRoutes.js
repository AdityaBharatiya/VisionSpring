import express from "express";
import {
  createReport,
  getReportsByOutreach,
  updateReport,
  deleteReport,
} from "../controllers/reportController.js";

const router = express.Router();

router.post("/", createReport);
router.get("/:outreach_id", getReportsByOutreach);
router.put("/:id", updateReport);
router.delete("/:id", deleteReport);

export default router;
