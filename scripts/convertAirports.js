const fs = require("fs");
const path = require("path");
const { parse } = require("csv-parse/sync");

// Load raw .dat file
const raw = fs.readFileSync(path.join(__dirname, "airports.dat"), "utf8");
const records = parse(raw, { delimiter: ",", relax_quotes: true });

// Extract useful fields
const airports = records
  .filter((r) => r[4] && r[4] !== "\\N") // Filter valid IATA codes
  .map((r) => ({
    iata: r[4],
    name: r[1],
    city: r[2],
    country: r[3],
    lat: parseFloat(r[6]),
    lon: parseFloat(r[7]),
  }));

// Save as JSON file in /public
fs.writeFileSync(
  path.join(__dirname, "../public/airports.json"),
  JSON.stringify(airports, null, 2)
);

console.log(`✅ Converted ${airports.length} airports to /public/airports.json`);
