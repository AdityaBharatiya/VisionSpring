import AllotedStock from "../models/alloted_stock.js";

const createAllotedStock = async (req, res) => {
  try {
    const allotedStock = new AllotedStock(req.body);
    await allotedStock.save();
    res.status(201).send(allotedStock);
  } catch (error) {
    console.log(error);
    res.status(400).send(error);
  }
};

const getAllotedStocks = async (req, res) => {
  try {
    const allotedStocks = await AllotedStock.find({}).populate("stockId");
    res.send(allotedStocks);
  } catch (error) {
    console.log(error);
    res.status(500).send(error);
  }
};

const getAllotedStockById = async (req, res) => {
  try {
    const allotedStock = await AllotedStock.findById(req.params.id).populate(
      "stockId"
    );
    if (!allotedStock) {
      return res.status(404).send();
    }
    res.send(allotedStock);
  } catch (error) {
    console.log(error);
    res.status(500).send(error);
  }
};

const updateAllotedStock = async (req, res) => {
  try {
    const allotedStock = await AllotedStock.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!allotedStock) {
      return res.status(404).send();
    }
    res.send(allotedStock);
  } catch (error) {
    console.log(error);
    res.status(400).send(error);
  }
};

const deleteAllotedStock = async (req, res) => {
  try {
    const allotedStock = await AllotedStock.findByIdAndDelete(req.params.id);
    if (!allotedStock) {
      return res.status(44).send();
    }
    res.send(allotedStock);
  } catch (error) {
    console.log(error);
    res.status(500).send(error);
  }
};

export {
  createAllotedStock,
  getAllotedStocks,
  getAllotedStockById,
  updateAllotedStock,
  deleteAllotedStock,
};
