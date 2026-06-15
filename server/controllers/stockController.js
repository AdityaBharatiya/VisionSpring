import Stock from "../models/stock.js";

const createStock = async (req, res) => {
  try {
    const stock = new Stock(req.body);
    await stock.save();
    res.status(201).send(stock);
  } catch (error) {
    res.status(400).send(error);
  }
};

const getAllStocks = async (req, res) => {
  try {
    const stocks = await Stock.find({});
    res.send(stocks);
  } catch (error) {
    res.status(500).send(error);
  }
};

const getStockById = async (req, res) => {
  try {
    const stock = await Stock.findById(req.params.id);
    if (!stock) {
      return res.status(404).send();
    }
    res.send(stock);
  } catch (error) {
    res.status(500).send(error);
  }
};

const updateStock = async (req, res) => {
  try {
    const stock = await Stock.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!stock) {
      return res.status(404).send();
    }
    res.send(stock);
  } catch (error) {
    res.status(400).send(error);
  }
};

const deleteStock = async (req, res) => {
  try {
    const stock = await Stock.findByIdAndDelete(req.params.id);
    if (!stock) {
      return res.status(404).send();
    }
    res.send(stock);
  } catch (error) {
    res.status(500).send(error);
  }
};

export { createStock, getAllStocks, getStockById, updateStock, deleteStock };
