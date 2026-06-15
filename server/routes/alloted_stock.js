import express from "express";
import {
  createAllotedStock,
  getAllotedStocks,
  getAllotedStockById,
  updateAllotedStock,
  deleteAllotedStock,
} from "../controllers/allotedStockController.js";

const router = express.Router();

// Create a new alloted stock
router.post("/", createAllotedStock);

// Get all alloted stocks
router.get("/", getAllotedStocks);

// Get an alloted stock by ID
router.get("/:id", getAllotedStockById);

// Update an alloted stock by ID
router.patch("/:id", updateAllotedStock);

// Delete an alloted stock by ID
router.delete("/:id", deleteAllotedStock);

export default router;
