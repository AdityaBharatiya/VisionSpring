import dotenv from "dotenv";
import path from "path";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import connectDB from "./db.js";

// Route imports
import userRoutes from "./routes/user.js";
import stockRoutes from "./routes/stock.js";
import outreachProgramRoutes from "./routes/outreach_program.js";
import allotedStockRoutes from "./routes/alloted_stock.js";
import requestRoutes from "./routes/requestRoute.js";
import reportRoutes from "./routes/reportRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import mergedRoutes from "./routes/mergedRoutes.js";
import chartRoute from "./routes/chart.js";
import fileRoutes from "./routes/fileRoutes.js";
import insightRoute from "./routes/insightRoute.js";

dotenv.config();
connectDB();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cors());
app.use(morgan("dev"));

// Routes
app.use("/api/users", userRoutes);
app.use("/api/stocks", stockRoutes);
app.use("/api/outreach-programs", outreachProgramRoutes);
app.use("/api/alloted-stocks", allotedStockRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/merged", mergedRoutes);
app.use("/api/get-chart", chartRoute);
app.use("/api/insights", insightRoute);

// Static files
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(port, () => {
  console.log(`Server is running on port: ${port}`);
});
