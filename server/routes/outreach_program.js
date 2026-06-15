import express from "express";
import {
  createOutreachProgram,
  getAllOutreachPrograms,
  getOutreachProgramById,
  updateOutreachProgram,
  deleteOutreachProgram,
} from "../controllers/outreachProgramController.js";

const router = express.Router();

router.post("/", createOutreachProgram);

router.get("/", getAllOutreachPrograms);

router.get("/:id", getOutreachProgramById);

router.patch("/:id", updateOutreachProgram);

router.delete("/:id", deleteOutreachProgram);

export default router;
