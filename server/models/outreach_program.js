import mongoose from "mongoose";

const outreachProgramSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please add a title"],
    },
    description: {
      type: String,
      required: [true, "Please add a description"],
    },
    requestId: {
      type: String,
    },
    venue: {
      type: String,
      required: [true, "Please specify the venue"],
    },
    employeeid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    outreachLeadid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    columns: {
      type: [String],
    },
  },
  {
    timestamps: true,
  }
);

const OutreachProgram = mongoose.model(
  "OutreachProgram",
  outreachProgramSchema
);

export default OutreachProgram;
