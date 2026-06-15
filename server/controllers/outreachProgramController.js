import OutreachProgram from "../models/outreach_program.js";

const createOutreachProgram = async (req, res) => {
  try {
    const outreachProgram = new OutreachProgram(req.body);
    await outreachProgram.save();
    res.status(201).send(outreachProgram);
  } catch (error) {
    res.status(400).send(error);
  }
};

const getAllOutreachPrograms = async (req, res) => {
  try {
    const outreachPrograms = await OutreachProgram.find({})
      .populate("employeeid")
      .populate("outreachLeadid");
    res.send(outreachPrograms);
  } catch (error) {
    res.status(500).send(error);
  }
};

const getOutreachProgramById = async (req, res) => {
  try {
    const outreachProgram = await OutreachProgram.findById(req.params.id)
      .populate("employeeid")
      .populate("outreachLeadid");
    if (!outreachProgram) {
      return res.status(404).send();
    }
    res.send(outreachProgram);
  } catch (error) {
    res.status(500).send(error);
  }
};

const updateOutreachProgram = async (req, res) => {
  try {
    const outreachProgram = await OutreachProgram.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!outreachProgram) {
      return res.status(404).send();
    }
    res.send(outreachProgram);
  } catch (error) {
    res.status(400).send(error);
  }
};

const deleteOutreachProgram = async (req, res) => {
  try {
    const outreachProgram = await OutreachProgram.findByIdAndDelete(
      req.params.id
    );
    if (!outreachProgram) {
      return res.status(404).send();
    }
    res.send(outreachProgram);
  } catch (error) {
    res.status(500).send(error);
  }
};

export {
  createOutreachProgram,
  getAllOutreachPrograms,
  getOutreachProgramById,
  updateOutreachProgram,
  deleteOutreachProgram,
};
