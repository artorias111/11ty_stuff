const months = [
  ["jul", "WRWRWR-WR-RBR-GRGR-BGRGBRG--RRG"],
  ["aug", "RG--R-BGRBRNGNRRNGR-R-R-R-G--GB"],
  ["sep", "-GRNBG-RGR-NR-GRR-GBGR-G-RGGR-"],
  ["oct", "G-GRGRG--GGRGGR-RGRGGRGRGRGGR-R"],
  ["nov", "-RGBR-RGR-GRGRGRGGR-R-RNR--GG-"],
  ["dec", "-S-GRG-G-G-RGR-S-GRGGGR"],
];
const km = 0;
const totalKm = 220;

const barLength = 22;
const filled = Math.min(barLength, Math.floor((km / totalKm) * barLength));
const bar = "#".repeat(filled) + "-".repeat(barLength - filled);

module.exports = { months, bar, km, totalKm };
