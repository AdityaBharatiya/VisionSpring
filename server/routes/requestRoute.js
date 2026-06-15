import express from "express";
import {
  createRequest,
  getAllRequests,
  getRequestById,
  updateRequest,
  deleteRequest,
} from "../controllers/requestController.js";

const router = express.Router();

router.post("/", createRequest);
router.get("/", getAllRequests);
router.get("/:id", getRequestById);
router.patch("/:id", updateRequest);
router.delete("/:id", deleteRequest);

export default router;
