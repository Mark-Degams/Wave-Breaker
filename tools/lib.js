const fs = require("fs"), vm = require("vm"), path = require("path");
exports.load = (files = ["config", "map", "astar", "battle", "minimax", "engine"], dir = path.join(__dirname, "..", "js")) => {
  const ctx = vm.createContext({ console, performance, Math, setTimeout, clearTimeout, document: { getElementById: () => ({}) } });
  const src = files.map(f => fs.readFileSync(`${dir}/${f}.js`, "utf8").replace('"use strict";', "")).join("\n");
  vm.runInContext(src + "\nthis.__g = new Proxy({}, { get: (_, k) => eval(k), set: (_, k, v) => { eval(k + ' = v'); return true; } });", ctx);
  return ctx.__g;
};
