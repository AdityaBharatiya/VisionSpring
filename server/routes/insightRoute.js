import express from "express";
import { exec } from "child_process";
import fs from "fs";
import path from "path";
import multer from "multer";

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), "uploads2");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "insight_" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "text/csv" || file.originalname.endsWith(".csv")) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV files are allowed"), false);
    }
  },
});

// Generate insights from uploaded file
router.post("/generate", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const csvPath = req.file.path;
  const pythonScript = path.join(process.cwd(), "python", "insightReport.py");
  const outputDir = path.join(process.cwd(), "output");
  const jsonPath = path.join(outputDir, "chart-data.json");

  // Create output directory if it doesn't exist
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  exec(`python "${pythonScript}" "${csvPath}"`, (error, stdout, stderr) => {
    if (error) {
      console.error(`Python error: ${stderr}`);
      // Clean up uploaded file
      fs.unlinkSync(csvPath);
      return res.status(500).json({ error: "Python script failed" });
    }

    fs.readFile(jsonPath, "utf8", (err, data) => {
      // Clean up uploaded file
      fs.unlinkSync(csvPath);

      if (err) {
        return res.status(500).json({ error: "Failed to read JSON output" });
      }
      try {
        const parsed = JSON.parse(data);
        res.status(200).json(parsed);
      } catch (parseErr) {
        res.status(500).json({ error: "Invalid JSON format" });
      }
    });
  });
});

// Legacy route for existing merged reports
router.post("/generate-legacy", (req, res) => {
  const csvPath = path.join(process.cwd(), "uploads2", "merged_reports.csv");
  const pythonScript = path.join(process.cwd(), "python", "insightReport.py");
  const jsonPath = path.join(process.cwd(), "output", "chart-data.json");

  exec(`python "${pythonScript}" "${csvPath}"`, (error, stdout, stderr) => {
    if (error) {
      console.error(`Python error: ${stderr}`);
      return res.status(500).json({ error: "Python script failed" });
    }

    fs.readFile(jsonPath, "utf8", (err, data) => {
      if (err)
        return res.status(500).json({ error: "Failed to read JSON output" });
      try {
        const parsed = JSON.parse(data);
        res.status(200).json(parsed);
      } catch (parseErr) {
        res.status(500).json({ error: "Invalid JSON format" });
      }
    });
  });
});

export default router;
