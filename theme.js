const fs = require("fs");

/* current (from the first script) -> darker. Replaced in a single pass so the new values never get swapped again. */
const hex = {
  "#131a12": "#0d130c", "#10170f": "#0a100a", "#151d14": "#0f160e", "#223220": "#172415", "#1d2e1a": "#121d10", // backgrounds
  "#1c2a1b": "#142112", "#1b2a19": "#131f11", "#1a2819": "#121e10", "#243824": "#1b2d19", "#3f5a38": "#2c4227", // panels, hover, studs
  "#2f6b2a": "#24521f", "#25561f": "#1c4118", "#1d4419": "#153412",                                             // button greens
  "#4c9a3a": "#3a7a2d", "#5fa844": "#4a8c36", "#7cc65a": "#5fa844", "#86d36a": "#6dbb52", "#2e5a24": "#1f4219", // accents, bars, titles
  "#2a3528": "#1f291d", "#272f25": "#1d241b", "#3a4636": "#2b3528"                                              // neutral buttons
};
const rgb = {
  "134,211,106": "109,187,82", "76,154,58": "58,122,45",
  "20,30,19": "14,22,13", "16,25,15": "11,18,10", "28,42,27": "20,33,19"
};

const hexRe = new RegExp(Object.keys(hex).join("|"), "gi");
const rgbRe = new RegExp("rgba\\(\\s*(" + Object.keys(rgb).map(k => k.split(",").join("\\s*,\\s*")).join("|") + ")\\s*,", "gi");

for (const file of ["css/style.css", "css/home.css", "css/backdrop.css"]) {
  let s = fs.readFileSync(file, "utf8");
  s = s.replace(hexRe, m => hex[m.toLowerCase()]);
  s = s.replace(rgbRe, (m, nums) => "rgba(" + rgb[nums.replace(/\s/g, "")].split(",").join(", ") + ",");
  fs.writeFileSync(file, s);
  console.log("updated", file);
}