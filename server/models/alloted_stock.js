import mongoose from "mongoose";

const allotedStockSchema = new mongoose.Schema(
  {
    stockId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Stock",
      required: true,
    },
    outreachProgramId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OutreachProgram",
      required: true,
    },
    alloted: {
      type: Number,
      required: true,
    },
    used: {
      type: Number,
      default: 0,
    },
    damaged: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const AllotedStock = mongoose.model("AllotedStock", allotedStockSchema);

export default AllotedStock;
