import XLSX from "xlsx";
import fs from "fs";
import path from "path";
import Report from "../models/Report.js";
import { createObjectCsvWriter } from "csv-writer";

const uploadExcel = async (req, res) => {
  try {
    const filePath = req.file.path;
    const workbook = XLSX.readFile(filePath);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const jsonData = XLSX.utils.sheet_to_json(sheet);

    const transformed = jsonData.map((row) => ({
      outreach_id: row.outreach_id || "unknown",
      link: row.link || "",
      patient_id: row.patient_id || "",
      report_id: row.report_id || "",
      type: row.type || "General",
      title: row.title || "Untitled",
    }));

    await Report.insertMany(transformed);

    fs.unlinkSync(filePath);

    res
      .status(200)
      .json({ message: "Upload successful", count: transformed.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const mergeExcelFiles = async (req, res) => {
  try {
    const files = req.files;
    if (!files || files.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }

    let mergedData = [];

    // Merge all Excel data into one array
    files.forEach((file) => {
      const workbook = XLSX.readFile(file.path);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(sheet);
      mergedData = mergedData.concat(json);
      fs.unlinkSync(file.path); // clean up original upload
    });

    // Generate timestamped filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const outputPath = path.join("uploads", `merged_reports_${timestamp}.csv`);

    // Write merged CSV to disk
    const csvWriter = createObjectCsvWriter({
      path: outputPath,
      header: Object.keys(mergedData[0]).map((key) => ({
        id: key,
        title: key,
      })),
    });

    await csvWriter.writeRecords(mergedData);

    // OPTIONAL: store in MongoDB
    // await MergedReport.insertMany(mergedData);

    // Send CSV as download + retain it locally
    res.download(outputPath, "merged_reports.csv", (err) => {
      if (err) {
        console.error("Error downloading:", err);
      }
      // Don't delete this time — we're saving it locally now!
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to merge files" });
  }
};

export { uploadExcel, mergeExcelFiles };
