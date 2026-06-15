import mongoose from "mongoose";
import dotenv from "dotenv";
import connectDB from "./db.js";

// Load env vars
dotenv.config();

// Connect to DB
connectDB();

// Import models
import AllotedStock from "./models/alloted_stock.js";
import OutreachProgram from "./models/outreach_program.js";
import Report from "./models/Report.js";
import Request from "./models/Request.js";
import Stock from "./models/stock.js";
import User from "./models/user.js";

const seedData = async () => {
  try {
    // Clear existing data
    await AllotedStock.deleteMany({});
    await OutreachProgram.deleteMany({});
    await Report.deleteMany({});
    await Request.deleteMany({});
    await Stock.deleteMany({});
    await User.deleteMany({});

    console.log("Data cleared...");

    // Create users
    const users = [];
    for (let i = 0; i < 10; i++) {
      users.push({
        role: ["admin", "donor", "employee"][Math.floor(Math.random() * 3)],
        name: `User ${i}`,
        email: `user${i}@example.com`,
        phoneno: `123456789${i}`,
      });
    }
    const createdUsers = await User.insertMany(users);
    console.log("Users seeded...");

    // Create stock
    const stocks = [];
    for (let i = 0; i < 20; i++) {
      stocks.push({
        Name: `Stock ${i}`,
        count: Math.floor(Math.random() * 1000),
        cost_per_item: Math.floor(Math.random() * 100),
      });
    }
    const createdStocks = await Stock.insertMany(stocks);
    console.log("Stocks seeded...");

    // Create outreach programs
    const outreachPrograms = [];
    for (let i = 0; i < 5; i++) {
      outreachPrograms.push({
        title: `Outreach Program ${i}`,
        description: `Description for outreach program ${i}`,
        venue: `Venue ${i}`,
        employeeid:
          createdUsers[Math.floor(Math.random() * createdUsers.length)]._id,
        outreachLeadid:
          createdUsers[Math.floor(Math.random() * createdUsers.length)]._id,
        columns: ["Column 1", "Column 2", "Column 3"],
      });
    }
    const createdOutreachPrograms = await OutreachProgram.insertMany(
      outreachPrograms
    );
    console.log("Outreach programs seeded...");

    // Create alloted stocks
    const allotedStocks = [];
    for (let i = 0; i < 15; i++) {
      allotedStocks.push({
        stockId:
          createdStocks[Math.floor(Math.random() * createdStocks.length)]._id,
        outreachProgramId:
          createdOutreachPrograms[
            Math.floor(Math.random() * createdOutreachPrograms.length)
          ]._id,
        alloted: Math.floor(Math.random() * 100),
        used: Math.floor(Math.random() * 50),
        damaged: Math.floor(Math.random() * 10),
      });
    }
    await AllotedStock.insertMany(allotedStocks);
    console.log("Alloted stocks seeded...");

    // Create reports
    const reports = [];
    for (let i = 0; i < 30; i++) {
      reports.push({
        outreach_id:
          createdOutreachPrograms[
            Math.floor(Math.random() * createdOutreachPrograms.length)
          ]._id.toString(),
        link: `http://example.com/report${i}.pdf`,
        patient_id: `patient_${i}`,
        report_id: `report_${i}`,
        type: ["X-Ray", "Blood Test", "MRI"][Math.floor(Math.random() * 3)],
        title: `Report Title ${i}`,
      });
    }
    await Report.insertMany(reports);
    console.log("Reports seeded...");

    // Create requests
    const requests = [];
    for (let i = 0; i < 25; i++) {
      requests.push({
        user_id:
          createdUsers[Math.floor(Math.random() * createdUsers.length)]._id,
        reportlink: `http://example.com/request_report${i}.pdf`,
        status: ["pending", "approved", "denied"][
          Math.floor(Math.random() * 3)
        ],
        requestType: "general",
        priority: ["low", "medium", "high", "urgent"][
          Math.floor(Math.random() * 4)
        ],
        description: `Request description ${i}`,
        isApproved: Math.random() > 0.5,
      });
    }
    await Request.insertMany(requests);
    console.log("Requests seeded...");

    console.log("Database seeded successfully!");
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedData();
