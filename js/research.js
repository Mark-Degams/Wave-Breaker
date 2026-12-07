"use strict";

const RESEARCH_ICON = { speed: "\u2692", prep: "\u23F1", grants: "$", supply: "%", tourism: "\u2605", salvage: "\u267B", repair: "+", crews: "\u00BB", habitat: "\u2665", training: "\u2694", tempo: "\u25B6", forge: "\u2699" };
const RESEARCH_BRANCH = { build: "Construction", econ: "Economy", support: "Support", defense: "Defense" };
const pct = v => Math.round(v * 100) + "%";
const RESEARCH_TEXT = {
  speed:    lv => lv ? pct(lv * RESEARCH.speed.step) + " faster tower construction" : "Towers build at normal speed",
  prep:     lv => lv ? "+" + lv * RESEARCH.prep.step + " s of build time before each day" : "Normal build time before each day",
  grants:   lv => lv ? "+" + pct(lv * RESEARCH.grants.step) + " end-of-day income" : "Normal income",
  supply:   lv => lv ? "Towers cost " + pct(lv * RESEARCH.supply.step) + " less (not fences or traps)" : "Normal tower prices",
  tourism:  lv => lv ? "Visitor centers earn +" + pct(lv * RESEARCH.tourism.step) : "Normal visitor center income",
  salvage:  lv => "Selling refunds " + pct(Math.min(1, SELL_REFUND + lv * RESEARCH.salvage.step)) + " of what you paid",
  repair:   lv => lv ? "Station crews repair " + pct(lv * RESEARCH.repair.step) + " faster" : "Normal repair speed",
  crews:    lv => lv ? "Station crews walk " + pct(lv * RESEARCH.crews.step) + " faster" : "Normal crew walking speed",
  habitat:  lv => lv ? "+" + lv * RESEARCH.habitat.step + " wildlife in the reserve" : "Normal wildlife count",
  training: lv => lv ? "+" + pct(lv * RESEARCH.training.step) + " damage for every patrol" : "Normal damage",
  tempo:    lv => lv ? "+" + pct(lv * RESEARCH.tempo.step) + " fire rate for every patrol" : "Normal fire rate",
  forge:    lv => lv ? "Patrol upgrades cost " + pct(lv * RESEARCH.forge.step) + " less" : "Normal upgrade prices"
};

const NODE_W = 158, NODE_H = 146, COL_W = 172, ROW_H = 172, PAD = 8;

const researchEl = (() => {
  const el = document.createElement("div");
  el.id = "researchModal";
  el.hidden = true;
  el.innerHTML = `
    <div class="rs-card" role="dialog" aria-label="Research center">
      <div class="rs-head">
        <canvas class="rs-icon" width="16" height="16"></canvas>
        <div class="rs-title"><h3>Research Center</h3><p id="rsStatus"></p></div>
        <div id="rsGold"></div>
        <button id="rsClose" title="Close (T or Esc)">&times;</button>
      </div>
      <div id="rsLab"></div>
      <div id="rsTreeWrap"><div id="rsTree"></div></div>
      <p class="rs-foot">The game is paused while you are here. Research costs days, not money. A day counts when it ends with the lab still standing.</p>
    </div>`;
  document.body.appendChild(el);
  const g = el.querySelector(".rs-icon").getContext("2d");
  g.imageSmoothingEnabled = false;
  if (SPRITES.cache.lab_icon) g.drawImage(SPRITES.cache.lab_icon, 0, 0);
  return el;
})();

let researchSig = "";
const researchOpen = () => !researchEl.hidden;
const labExists = () => state.towers.some(t => TOWER_TYPES[t[2]].lab);

function openResearch() {
  if (state.phase === "home" || state.phase === "over") return;
  if (state.phase === "run") { state.message = "The lab is locked while a day is running."; draw(); return; }
  researchSig = "";
  researchEl.hidden = false;
  updateResearchUI();
}
function closeResearch() { researchEl.hidden = true; }

function renderLab() {
  const R = state.research, up = hasLab(), rate = researchRate(), slots = researchSlots();
  const bench = Array.from({ length: slots }, (_, i) => {
    const a = R.active[i];
    if (!a) return `<div class="rs-bench empty"><b>Bench ${i + 1}</b><span>Free</span></div>`;
    return `<div class="rs-bench"><b>${RESEARCH[a.id].name} ${researchLv(a.id) + 1}</b>` +
      `<span>${researchDaysLeft(a)} day${researchDaysLeft(a) === 1 ? "" : "s"} left${up ? "" : " (paused: no lab)"}</span>` +
      `<div class="rs-bar"><i style="width:${Math.min(100, (a.total - a.left) / a.total * 100)}%"></i></div>` +
      `<button data-cancel="${a.id}">Cancel</button></div>`;
  }).join("");
  const upgrades = Object.entries(LAB_UPGRADE).map(([key, def]) => {
    const lv = labLv(key), maxed = lv >= def.max, cost = maxed ? 0 : def.cost[lv];
    const now = key === "rate" ? `${rate} day of progress per day` : `${slots} project${slots === 1 ? "" : "s"} at once`;
    const next = key === "rate" ? `${researchRate() + def.step} day per day` : `${slots + 1} projects at once`;
    const why = maxed ? "Max" : !up ? "Needs a lab" : state.gold < cost ? `Need $${cost - state.gold}` : null;
    return `<div class="rs-upg"><div class="rs-upg-top"><b>${def.name}</b><span class="rs-pips">${Array.from({ length: def.max }, (_, i) => `<i class="${i < lv ? "on" : ""}"></i>`).join("")}</span></div>` +
      `<p>${now}</p><p class="rs-next">${maxed ? "Fully upgraded" : "Next: " + next}</p>` +
      `<button data-lab="${key}" ${why ? "disabled" : ""}>${why || `Upgrade  $${cost}`}</button></div>`;
  }).join("");
  $("rsLab").innerHTML = `<div class="rs-benches">${bench}</div><div class="rs-upgrades">${upgrades}</div>`;
}

function renderTree() {
  const R = state.research, up = hasLab();
  let maxX = 0, maxY = 0;
  const pos = {};
  for (const [id, d] of Object.entries(RESEARCH)) {
    pos[id] = [PAD + d.at[0] * COL_W, PAD + d.at[1] * ROW_H];
    maxX = Math.max(maxX, pos[id][0] + NODE_W + PAD);
    maxY = Math.max(maxY, pos[id][1] + NODE_H + PAD);
  }
  let lines = "";
  for (const [id, d] of Object.entries(RESEARCH)) {
    for (const [pid, need] of d.req || []) {
      const [x1, y1] = [pos[pid][0] + NODE_W / 2, pos[pid][1] + NODE_H], [x2, y2] = [pos[id][0] + NODE_W / 2, pos[id][1]], ym = (y1 + y2) / 2;
      lines += `<path class="${researchLv(pid) >= need ? "on" : ""}" d="M${x1} ${y1} V${ym} H${x2} V${y2}"/>`;
    }
  }
  const nodes = Object.entries(RESEARCH).map(([id, def]) => {
    const lv = researchLv(id), maxed = lv >= def.max, busy = R.active.some(a => a.id === id), open = researchUnlocked(id);
    const pips = Array.from({ length: def.max }, (_, i) => `<i class="${i < lv ? "on" : i === lv && busy ? "busy" : ""}"></i>`).join("");
    const days = maxed ? 0 : Math.ceil(def.days[lv] / researchRate());
    const missing = (def.req || []).filter(([r, n]) => researchLv(r) < n).map(([r, n]) => `${RESEARCH[r].name} ${n}`).join(", ");
    const info = maxed ? "Fully researched" : !open ? "Requires " + missing : "Next: " + RESEARCH_TEXT[id](lv + 1);
    const why = maxed ? "Done" : !open ? "Locked" : busy ? "In progress" : !up ? "Needs a lab" : R.active.length >= researchSlots() ? "Benches busy" : null;
    const state_ = maxed ? "maxed" : !open ? "locked" : busy ? "busy" : "";
    return `<div class="rs-node b-${def.branch} ${state_}" style="left:${pos[id][0]}px;top:${pos[id][1]}px;width:${NODE_W}px;height:${NODE_H}px">` +
      `<div class="rs-item-head"><span class="rs-ico">${RESEARCH_ICON[id]}</span><b>${def.name}</b></div>` +
      `<div class="rs-branch">${RESEARCH_BRANCH[def.branch]}<span class="rs-pips">${pips}</span></div>` +
      `<p class="rs-now-text">${RESEARCH_TEXT[id](lv)}</p><p class="rs-next">${info}</p>` +
      `<button data-start="${id}" ${why ? "disabled" : ""}>${why || `Research  ${days} day${days === 1 ? "" : "s"}`}</button></div>`;
  }).join("");
  const tree = $("rsTree");
  tree.style.width = maxX + "px";
  tree.style.height = maxY + "px";
  tree.innerHTML = `<svg width="${maxX}" height="${maxY}">${lines}</svg>${nodes}`;
}

function renderResearch() {
  const up = hasLab(), building = labExists() && !up;
  setText($("rsStatus"), up ? "Game paused. Pick projects for your benches." : building ? "The lab is still under construction." : "Build a Research center (Support tab) to start.");
  setText($("rsGold"), "$" + state.gold);
  renderLab();
  renderTree();
}

function updateResearchUI() {
  const btn = $("researchBtn");
  if (!btn) return;
  const R = state.research, running = state.phase === "run", show = state.phase !== "home" && labExists();
  btn.style.display = show ? "" : "none";
  if (show) {
    const soon = R.active.length ? Math.min(...R.active.map(researchDaysLeft)) : 0;
    setText(btn, soon ? `Research ${soon}d${R.active.length > 1 ? " x" + R.active.length : ""}` : "Research");
    btn.disabled = running;
    btn.title = running ? "The lab is locked while a day is running" : "Research (T)";
    btn.classList.toggle("attn", hasLab() && !running && R.active.length < researchSlots());
  }
  $("imResearch").disabled = running;
  if (!researchOpen()) return;
  const sig = JSON.stringify([R.levels, R.active, R.lab, hasLab(), labExists(), state.gold, state.phase]);
  if (sig === researchSig) return;
  researchSig = sig;
  renderResearch();
}

researchEl.addEventListener("click", e => {
  if (e.target === researchEl || e.target.id === "rsClose") { closeResearch(); return; }
  const start = e.target.closest("[data-start]"), cancel = e.target.closest("[data-cancel]"), lab = e.target.closest("[data-lab]");
  let res;
  if (start) res = startResearch(start.dataset.start);
  else if (cancel) res = cancelResearch(cancel.dataset.cancel);
  else if (lab) res = upgradeLab(lab.dataset.lab);
  else return;
  if (res.msg) state.message = res.msg;
  researchSig = "";
  draw();
});
$("researchBtn").onclick = () => (researchOpen() ? closeResearch() : openResearch());
$("imResearch").onclick = () => { closeInspect(); openResearch(); };
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
  const k = e.key.toLowerCase();
  if (k === "escape" && researchOpen()) closeResearch();
  else if (k === "t" && state.phase !== "home" && !paused && (labExists() || researchOpen())) (researchOpen() ? closeResearch() : openResearch());
});