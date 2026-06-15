// models/MergedReport.js
import mongoose from "mongoose";

const mergedReportSchema = new mongoose.Schema(
  {
    outreach_id: String,
    link: String,
    patient_id: String,
    report_id: String,
    type: String,
    title: String,
  },
  { timestamps: true }
);

const MergedReport = mongoose.model("MergedReport", mergedReportSchema);

export { MergedReport };
