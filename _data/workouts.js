const fs = require("fs");

const toMiles = km => Math.round(km * 0.6214);

module.exports = () => {
  const fasta = fs.readFileSync("workouts.fa", "utf8");
  const months = fasta.split(">").slice(1).map(record => {
    const [header, seq] = record.trim().split("\n");
    return { name: header.split(" ")[0], seq };
  });

  const progress = (key, totalKm) => {
    const distances = [...fasta.matchAll(new RegExp(`${key}=([\\d.]+)`, "g"))];
    const km = Math.round(Number(distances.at(-1)[1]));
    return { km, totalKm, miles: toMiles(km), totalMiles: toMiles(totalKm) };
  };

  return {
    months: months.slice(-6),
    older: months.slice(0, -6),
    chicago: progress("chicago_km", 220),
    coast: progress("total_km", 2480)
  };
};
