const fs = require("fs");

const totalKm = 220;
const barLength = 22;
const toMiles = km => Math.round(km * 0.6214);

module.exports = () => {
  const fasta = fs.readFileSync("workouts.fa", "utf8");
  const months = fasta.split(">").slice(1).map(record => {
    const [header, seq] = record.trim().split("\n");
    return { name: header.split(" ")[0], seq };
  });

  const distances = [...fasta.matchAll(/chicago_km=([\d.]+)/g)];
  const km = Math.round(Number(distances.at(-1)[1]));
  const filled = Math.min(barLength, Math.round((km / totalKm) * barLength));
  const bar = "#".repeat(filled) + "-".repeat(barLength - filled);

  return { months: months.slice(-6), older: months.slice(0, -6), bar, km, totalKm, miles: toMiles(km), totalMiles: toMiles(totalKm) };
};
