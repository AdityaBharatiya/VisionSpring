import fs from "fs";
import path from "path";
import XLSX from "xlsx";
import { MergedReport } from "../models/MergedReport.js";
import { createObjectCsvWriter } from "csv-writer";
const getMergedReports = async (req, res) => {
  try {
    const uploadsDir = path.join("uploads");

    // Read all files from /uploads
    const files = fs
      .readdirSync(uploadsDir)
      .filter((file) => file.endsWith(".csv"))
      .map((file) => {
        const filePath = path.join(uploadsDir, file);
        const stats = fs.statSync(filePath);
        return {
          name: file,
          path: `/uploads/${file}`,
          sizeKB: (stats.size / 1024).toFixed(2),
          createdAt: stats.birthtime,
        };
      });

    // Sort newest first
    files.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json(files);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to read merged CSV files" });
  }
};

export { getMergedReports };
