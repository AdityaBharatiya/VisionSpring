import ProgramFile from "../models/ProgramFile.js";
import fs from "fs";
import path from "path";

// Upload file for a program
const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const { programId, description } = req.body;

    if (!programId) {
      return res.status(400).json({ error: "Program ID is required" });
    }

    const fileData = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      uploadedBy: "System User", // You can get this from auth later
      programId: programId,
      description: description || "",
      filePath: req.file.path,
    };

    const newFile = new ProgramFile(fileData);
    await newFile.save();

    res.status(201).json({
      message: "File uploaded successfully",
      file: newFile,
    });
  } catch (error) {
    console.error("Error uploading file:", error);
    res.status(500).json({ error: "Failed to upload file" });
  }
};

// Get all files for a specific program
const getProgramFiles = async (req, res) => {
  try {
    const { programId } = req.params;

    const files = await ProgramFile.find({ programId }).sort({
      uploadDate: -1,
    });

    res.status(200).json(files);
  } catch (error) {
    console.error("Error fetching program files:", error);
    res.status(500).json({ error: "Failed to fetch files" });
  }
};

// Download a specific file
const downloadFile = async (req, res) => {
  try {
    const { fileId } = req.params;

    const file = await ProgramFile.findById(fileId);

    if (!file) {
      return res.status(404).json({ error: "File not found" });
    }

    // Check if file exists on disk
    if (!fs.existsSync(file.filePath)) {
      return res.status(404).json({ error: "File not found on disk" });
    }

    res.download(file.filePath, file.originalName);
  } catch (error) {
    console.error("Error downloading file:", error);
    res.status(500).json({ error: "Failed to download file" });
  }
};

// Delete a specific file
const deleteFile = async (req, res) => {
  try {
    const { fileId } = req.params;

    const file = await ProgramFile.findById(fileId);

    if (!file) {
      return res.status(404).json({ error: "File not found" });
    }

    // Delete file from disk
    if (fs.existsSync(file.filePath)) {
      fs.unlinkSync(file.filePath);
    }

    // Delete from database
    await ProgramFile.findByIdAndDelete(fileId);

    res.status(200).json({ message: "File deleted successfully" });
  } catch (error) {
    console.error("Error deleting file:", error);
    res.status(500).json({ error: "Failed to delete file" });
  }
};

// Get all files (admin function)
const getAllFiles = async (req, res) => {
  try {
    const files = await ProgramFile.find()
      .populate("programId", "title")
      .sort({ uploadDate: -1 });
    res.status(200).json(files);
  } catch (error) {
    console.error("Error fetching all files:", error);
    res.status(500).json({ error: "Failed to fetch files" });
  }
};

export { uploadFile, getProgramFiles, downloadFile, deleteFile, getAllFiles };
