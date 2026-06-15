// chartGenerate.js
import fs from "fs";
import csv from "csv-parser";

function extractChartDataFromCSV(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];

    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (row) => {
        // Convert row values to usable numbers
        results.push({
          id: row.id,
          name: row.name,
          count: parseInt(row.count),
          cost: parseFloat(row.cost),
          total: parseInt(row.count) * parseFloat(row.cost),
        });
      })
      .on("end", () => {
        // Labels and datasets
        const labels = results.map((item) => item.name);
        const countData = results.map((item) => item.count);
        const valueData = results.map((item) => item.total);

        const json = {
          labels,
          datasets: [
            {
              label: "Stock Count",
              data: countData,
            },
            {
              label: "Total Value (count × cost)",
              data: valueData,
            },
          ],
        };

        resolve(json);
      })
      .on("error", reject);
  });
}

export { extractChartDataFromCSV };
