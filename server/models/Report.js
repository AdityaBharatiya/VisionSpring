import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    outreach_id: {
      type: String,
      required: true,
      ref: "OutreachProgram",
    },
    link: {
      type: String,
      required: true,
    },
    patient_id: {
      type: String,
      required: true,
    },
    report_id: {
      type: String,
      required: true,
      unique: true,
    },
    type: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);
const Report = mongoose.model("Report", reportSchema);
export default Report;
