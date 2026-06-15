import Report from "../models/Report.js";

const createReport = async (req, res) => {
  try {
    console.log("Creating report:", req.body);
    const newReport = await Report.create(req.body);
    res.status(201).json(newReport);
  } catch (err) {
    console.log("Error creating report:", err);
    res.status(400).json({ error: err.message });
  }
};

const getReportsByOutreach = async (req, res) => {
  try {
    console.log("Getting reports by outreach:", req.params.outreach_id);
    const reports = await Report.find({ outreach_id: req.params.outreach_id });
    res.status(200).json(reports);
  } catch (err) {
    console.log("Error getting reports by outreach:", err);
    res.status(500).json({ error: err.message });
  }
};

const updateReport = async (req, res) => {
  try {
    console.log("Updating report:", req.params.id, req.body);
    const updated = await Report.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!updated) return res.status(404).json({ error: "Report not found" });
    res.status(200).json(updated);
  } catch (err) {
    console.log("Error updating report:", err);
    res.status(400).json({ error: err.message });
  }
};

const deleteReport = async (req, res) => {
  try {
    console.log("Deleting report:", req.params.id);
    const deleted = await Report.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Report not found" });
    res.status(200).json({ message: "Report deleted" });
  } catch (err) {
    console.log("Error deleting report:", err);
    res.status(400).json({ error: err.message });
  }
};

export { createReport, getReportsByOutreach, updateReport, deleteReport };
