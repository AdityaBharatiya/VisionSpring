import mongoose from "mongoose";

const stockSchema = new mongoose.Schema(
  {
    Name: {
      type: String,
      required: [true, "Please add a name for the stock item"],
    },
    count: {
      type: Number,
      required: [true, "Please add the count"],
      default: 0,
    },
    cost_per_item: {
      type: Number,
      required: [true, "Please add the cost per item"],
    },
  },
  {
    timestamps: true,
  }
);

const Stock = mongoose.model("Stock", stockSchema);

export default Stock;
