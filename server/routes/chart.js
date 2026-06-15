// routes/uploadRoute.js
import express from "express";
import multer from "multer";
import { extractChartDataFromCSV } from "../Charts/chartGenerate.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// POST /upload
router.post("/chart", upload.single("file"), async (req, res) => {
  try {
    const filePath = req.file.path;
    const chartData = await extractChartDataFromCSV(filePath);
    res.status(200).json(chartData);
  } catch (err) {
    console.error("CSV processing error:", err);
    res.status(500).json({ error: "Failed to process CSV" });
  }
});

export default router;
