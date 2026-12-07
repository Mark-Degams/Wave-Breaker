"use strict";

const RESEARCH_ICON = { speed: "\u2692", prep: "\u23F1", grants: "$", supply: "%", repair: "+", training: "\u2694", salvage: "\u267B", habitat: "\u2665" };
const pct = v => Math.round(v * 100) + "%";
const RESEARCH_TEXT = {
  speed:    lv => lv ? pct(lv * RESEARCH.speed.step) + " faster tower construction" : "Towers build at normal speed",
  prep:     lv => lv ? "+" + lv * RESEARCH.prep.step + " s to build before each day" : "Normal build time before each day",
  grants:   lv => lv ? "+" + pct(lv * RESEARCH.grants.step) + " end-of-day income" : "Normal income",
  supply:   lv => lv ? "Towers cost " + pct(lv * RESEARCH.supply.step) + " less (fences and traps excluded)" : "Normal tower prices",
  repair:   lv => lv ? "Ranger station crews repair " + pct(lv * RESEARCH.repair.step) + " faster" : "Normal repair speed",
  training: lv => lv ? "+" + pct(lv * RESEARCH.training.step) + " damage for every patrol" : "Normal damage",
  salvage:  lv => "Selling refunds " + pct(Math.min(0.9, SELL_REFUND + lv * RESEARCH.salvage.step)) + " of what you paid",
  habitat:  lv => lv ? "+" + lv * RESEARCH.habitat.step + " wildlife in the reserve" : "Normal wildlife count"
};

const researchEl = (() => {
  const el = document.createElement("div");
  el.id = "researchModal";
  el.hidden = true;
  el.innerHTML = `
    <div class="rs-card" role="dialog" aria-label="Research center">
      <div class="rs-head">
        <canvas class="rs-icon" width="16" height="16"></canvas>
        <div class="rs-title"><h3>Research Center</h3><p id="rsStatus"></p></div>
        <button id="rsClose" title="Close (T or Esc)">&times;</button>
      </div>
      <div id="rsActive"></div>
      <div id="rsGrid"></div>
      <p class="rs-foot">Research costs days, not money. A day counts when it ends with the lab still standing.</p>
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
  researchSig = "";
  researchEl.hidden = false;
  updateResearchUI();
}
function closeResearch() { researchEl.hidden = true; }

function renderResearch() {
  const R = state.research, up = hasLab(), building = labExists() && !up;
  setText($("rsStatus"), up ? (R.active ? "The lab is working." : "The lab is idle: pick a project.")
    : building ? "The lab is still under construction." : "Build a Research center (Support tab) to start.");

  const a = R.active;
  $("rsActive").innerHTML = a
    ? `<div class="rs-now"><div class="rs-now-top"><b>${RESEARCH[a.id].name} ${researchLv(a.id) + 1}</b>` +
      `<span>${a.total - a.left} / ${a.total} days${up ? "" : " (paused: no lab)"}</span></div>` +
      `<div class="rs-bar"><i style="width:${(a.total - a.left) / a.total * 100}%"></i></div>` +
      `<button data-cancel="1">Cancel (progress lost)</button></div>`
    : "";

  $("rsGrid").innerHTML = Object.entries(RESEARCH).map(([id, def]) => {
    const lv = researchLv(id), maxed = lv >= def.max, days = maxed ? 0 : def.days[lv];
    const pips = Array.from({ length: def.max }, (_, i) => `<i class="${i < lv ? "on" : i === lv && a && a.id === id ? "busy" : ""}"></i>`).join("");
    const next = maxed ? "Fully researched" : "Next: " + RESEARCH_TEXT[id](lv + 1);
    const why = maxed ? "Done" : !up ? "Needs a lab" : a ? (a.id === id ? "In progress" : "Lab busy") : null;
    const btn = maxed ? `<button disabled>Done</button>`
      : `<button data-start="${id}" ${why ? "disabled" : ""}>${why || `Research  ${days} day${days === 1 ? "" : "s"}`}</button>`;
    return `<div class="rs-item${a && a.id === id ? " active" : ""}${maxed ? " maxed" : ""}">` +
      `<div class="rs-item-head"><span class="rs-ico">${RESEARCH_ICON[id]}</span><b>${def.name}</b><span class="rs-pips">${pips}</span></div>` +
      `<p class="rs-now-text">${RESEARCH_TEXT[id](lv)}</p><p class="rs-next">${next}</p>${btn}</div>`;
  }).join("");
}

function updateResearchUI() {
  const btn = $("researchBtn");
  if (!btn) return;
  const R = state.research, show = state.phase !== "home" && labExists();
  btn.style.display = show ? "" : "none";
  if (show) {
    setText(btn, R.active ? `Research ${R.active.left}d` : "Research");
    btn.classList.toggle("attn", hasLab() && !R.active);
  }
  if (!researchOpen()) return;
  const sig = JSON.stringify([R.levels, R.active, hasLab(), labExists(), state.phase === "home"]);
  if (sig === researchSig) return;
  researchSig = sig;
  renderResearch();
}

researchEl.addEventListener("click", e => {
  if (e.target === researchEl || e.target.id === "rsClose") { closeResearch(); return; }
  const start = e.target.closest("[data-start]"), cancel = e.target.closest("[data-cancel]");
  if (start) state.message = startResearch(start.dataset.start).msg || state.message;
  else if (cancel) state.message = cancelResearch().msg || state.message;
  else return;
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