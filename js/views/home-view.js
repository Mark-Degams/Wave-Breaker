"use strict";

/* HOME SCREEN: high-detail 1200x675 60fps side-view pixel-art wildlife reserve diorama
   combining TerrainArt + SPRITES palette harmony with rich multi-layered cutscene animation,
   title overlay, difficulty buttons, and AI options. */
document.getElementById("home").innerHTML = `
    <canvas class="scene-bg" width="1200" height="675" aria-label="Animated pixel-art wildlife reserve with stepped mountains, lookout tower, waterhole wildlife, surveillance drone, and firing net launcher"></canvas>

    <div class="scene-vignette" aria-hidden="true"></div>

    <!-- TOP BAR -->
    <header class="home-topbar">
      <div class="sector-meta">
        <span>51×51 Reserve</span>
        <span aria-hidden="true">·</span>
        <span>Endless Survival</span>
      </div>
    </header>

    <!-- FLOATING HOME UI OVER THE PIXEL DIORAMA -->
    <main class="home-content">
      <section class="hero">
        <span class="hero-kicker">Wildlife Security</span>
        <h1>Wave Breaker</h1>
        <p>
          Intercept poachers before they reach <b>any border</b>. Cut off <b>waterholes</b> &amp; <b>supply caches</b>.
        </p>
      </section>

      <section class="difficulty-section" aria-label="Difficulty Selection">
        <p class="section-label">Select Difficulty</p>

        <div class="difficulty-grid">
          <button class="difficulty" type="button" data-depth="1">
            <div class="diff-top">
              <div class="diff-head">
                <div class="diff-title">
                  <svg class="rank-icon" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
                    <rect x="3" y="2" width="10" height="12" fill="#162e14" stroke="#6dbb52" stroke-width="1"/>
                    <rect x="6" y="7" width="4" height="2" fill="#6dbb52"/>
                    <rect x="7" y="5" width="2" height="2" fill="#6dbb52"/>
                  </svg>
                  <div>
                    <b>Easy</b>
                    <span class="diff-sub">Scout</span>
                  </div>
                </div>
                <span class="depth-badge">Depth 1</span>
              </div>

              <div class="threat-row" aria-label="Threat level 1 of 3">
                <span class="threat-label">Threat</span>
                <span class="threat-pips">
                  <i class="on"></i><i></i><i></i>
                </span>
              </div>

              <p class="desc">One squad. Sees the current day only.</p>

              <div class="diff-traits">
                <span>+30% HP/day</span>
                <span>15 wildlife</span>
              </div>
            </div>

            <span class="diff-cta">Deploy <span class="arrow">→</span></span>
          </button>

          <button class="difficulty" type="button" data-depth="2">
            <div class="diff-top">
              <div class="diff-head">
                <div class="diff-title">
                  <svg class="rank-icon" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
                    <rect x="3" y="2" width="10" height="12" fill="#122b29" stroke="#5eead4" stroke-width="1"/>
                    <rect x="5" y="9" width="6" height="2" fill="#5eead4"/>
                    <rect x="6" y="7" width="4" height="2" fill="#5eead4"/>
                    <rect x="7" y="4" width="2" height="2" fill="#99f6e4"/>
                  </svg>
                  <div>
                    <b>Normal</b>
                    <span class="diff-sub">Recommended</span>
                  </div>
                </div>
                <span class="depth-badge">Depth 2</span>
              </div>

              <div class="threat-row" aria-label="Threat level 2 of 3">
                <span class="threat-label">Threat</span>
                <span class="threat-pips">
                  <i class="on"></i><i class="on"></i><i></i>
                </span>
              </div>

              <p class="desc">Two squads. Counters your next patrol.</p>

              <div class="diff-traits">
                <span>+45% HP/day</span>
                <span>Armor</span>
                <span>Sabotage</span>
              </div>
            </div>

            <span class="diff-cta">Deploy <span class="arrow">→</span></span>
          </button>

          <button class="difficulty" type="button" data-depth="3">
            <div class="diff-top">
              <div class="diff-head">
                <div class="diff-title">
                  <svg class="rank-icon" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
                    <rect x="3" y="2" width="10" height="12" fill="#332010" stroke="#fbbf24" stroke-width="1"/>
                    <rect x="5" y="10" width="6" height="2" fill="#fbbf24"/>
                    <rect x="5" y="7" width="6" height="2" fill="#fbbf24"/>
                    <rect x="7" y="4" width="2" height="2" fill="#fef08a"/>
                  </svg>
                  <div>
                    <b>Hard</b>
                    <span class="diff-sub">Apex</span>
                  </div>
                </div>
                <span class="depth-badge">Depth 3</span>
              </div>

              <div class="threat-row" aria-label="Threat level 3 of 3">
                <span class="threat-label">Threat</span>
                <span class="threat-pips">
                  <i class="on"></i><i class="on"></i><i class="on"></i>
                </span>
              </div>

              <p class="desc">Up to 3 squads. Plans 2 days ahead.</p>

              <div class="diff-traits">
                <span>+60% HP/day</span>
                <span>Heavy armor</span>
                <span>Sabotage</span>
              </div>
            </div>

            <span class="diff-cta">Deploy <span class="arrow">→</span></span>
          </button>
        </div>
      </section>

      <!-- FLOATING AI CONTROLS -->
      <div class="options-dock">
        <label class="toggle-chip" title="Prunes suboptimal minimax branches without changing the AI's final choice">
          <input type="checkbox" id="alphaBeta" checked>
          <span class="toggle-switch" aria-hidden="true"></span>
          <span class="toggle-text">Alpha-beta</span>
        </label>

        <label class="toggle-chip" title="Overlays the AI's predicted incursion path on the map during deployment">
          <input type="checkbox" id="showRoute">
          <span class="toggle-switch" aria-hidden="true"></span>
          <span class="toggle-text">Show AI route</span>
        </label>
      </div>
    </main>

    <footer class="home-footer">
      Protect the reserve across 10 days
    </footer>

    <button id="playIntroBtn" class="intro-play-btn" type="button">
      Play <span aria-hidden="true">→</span>
    </button>
`;

(() => {
  const homeEl = document.getElementById("home");
  homeEl.classList.add("before-play");
  document.getElementById("playIntroBtn").onclick = (e) => {
    e.stopPropagation();
    homeEl.classList.remove("before-play");
  };
  homeEl.addEventListener("click", (e) => {
    if (homeEl.classList.contains("before-play")) return;
    if (e.target.closest(".difficulty-grid, .options-dock, .hero, .sector-meta, #playIntroBtn")) return;
    homeEl.classList.add("before-play");
  });

  function initHomeScene() {
    const W = 1200, H = 675;
    const homeCanvas = homeEl.querySelector("canvas.scene-bg");
    if (!homeCanvas) return;

    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
    const lerp = (a, b, t) => a + (b - a) * t;
    const hash = (n) => {
      let x = Math.imul((n | 0) + 193, 1597334677);
      x = Math.imul(x ^ (x >>> 13), 1274126177);
      return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
    };

    /* =========================================================================
       1. STATIC 1200x675 SCENE BUFFER (Pixel Sky, Sun, 5px Stepped Mountains,
          Savanna Hills in TerrainArt Greens, Fence, Road, Waterhole, Structures)
       ========================================================================= */
    const groundBuf = document.createElement("canvas");
    groundBuf.width = W;
    groundBuf.height = H;
    const gctx = groundBuf.getContext("2d");

    // Pixel-banded golden-sage dusk sky
    const skyBands = [
      [0,   75, "#111f17"],
      [75,  75, "#182c21"],
      [150, 75, "#233d2d"],
      [225, 70, "#31533d"],
      [295, 65, "#4a7351"],
      [360, 95, "#749e6b"]
    ];
    skyBands.forEach(([y, h, col]) => {
      gctx.fillStyle = col;
      gctx.fillRect(0, y, W, h);
    });
    // Crisp 5px checkerboard dithering across sky transitions
    for (let i = 0; i < skyBands.length - 1; i++) {
      const by = skyBands[i][0] + skyBands[i][1];
      gctx.fillStyle = skyBands[i + 1][2];
      for (let x = 0; x < W; x += 10) gctx.fillRect(x, by - 5, 5, 5);
      gctx.fillStyle = skyBands[i][2];
      for (let x = 5; x < W; x += 10) gctx.fillRect(x, by, 5, 5);
    }

    // Warm pixel sun halo behind eastern ridge
    [
      [705, 210, 270, 170, "rgba(245, 158, 11, 0.10)"],
      [740, 225, 200, 140, "rgba(251, 191, 36, 0.14)"],
      [775, 245, 130, 100, "rgba(253, 230, 138, 0.22)"],
      [805, 265, 70,  60,  "rgba(254, 240, 138, 0.36)"],
      [820, 275, 40,  40,  "rgba(254, 249, 195, 0.58)"]
    ].forEach(([x, y, w, h, col]) => {
      gctx.fillStyle = col;
      gctx.fillRect(x, y, w, h);
    });

    // Helper: stepped 5px pixel mountain ridge matching TerrainArt slate rock + snow caps
    const drawSteppedRidge = (pts, bodyCol, facetCol, snowCol, snowShade, snowDepth) => {
      const step = 5;
      const yAt = (px) => {
        for (let i = 0; i < pts.length - 1; i++) {
          const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
          if (px >= x0 && px <= x1) {
            const t = x1 === x0 ? 0 : (px - x0) / (x1 - x0);
            return Math.round((y0 + (y1 - y0) * t) / step) * step;
          }
        }
        return pts[pts.length - 1][1];
      };
      for (let px = 0; px < W; px += step) {
        const py = yAt(px);
        gctx.fillStyle = bodyCol;
        gctx.fillRect(px, py, step, H - py);
      }
      // Sunlit right-facing rock facets
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
        if (y1 > y0) {
          for (let px = x0; px < x1; px += step) {
            const t = (px - x0) / Math.max(1, x1 - x0);
            const py = Math.round((y0 + (y1 - y0) * t) / step) * step;
            const fh = Math.round((46 * (1 - t * 0.65)) / step) * step;
            if (fh > 0) {
              gctx.fillStyle = facetCol;
              gctx.fillRect(px, py, step, fh);
            }
          }
        }
      }
      if (snowDepth > 0) {
        pts.forEach(([px, py], idx) => {
          if (idx === 0 || idx === pts.length - 1) return;
          if (py <= pts[idx - 1][1] && py <= pts[idx + 1][1]) {
            for (let dy = 0; dy < snowDepth; dy += step) {
              const span = Math.round((16 + dy * 1.55) / step) * step;
              const jag = Math.round(Math.sin(px * 0.2 + dy * 0.4)) * step;
              gctx.fillStyle = dy < snowDepth * 0.6 ? snowCol : snowShade;
              gctx.fillRect(px - Math.round((span / 2) / step) * step + jag, py + dy, span, step);
            }
          }
        });
      }
    };

    // Far snow-capped mountain massif (TerrainArt rock #363b46/#5a6372 + snow #eef4fa/#c4d4e4)
    drawSteppedRidge([
      [0, 415], [90, 305], [105, 305], [190, 360],
      [310, 255], [330, 255], [450, 360],
      [575, 275], [595, 275], [705, 350],
      [835, 260], [855, 260], [975, 340],
      [1105, 280], [1125, 280], [1200, 330]
    ], "#343b46", "#586272", "#eef4fa", "#bfd0e2", 30);

    // Mid mountain foothills (sage-slate transition)
    drawSteppedRidge([
      [0, 440], [135, 350], [155, 350], [275, 410],
      [430, 325], [450, 325], [615, 415],
      [765, 340], [785, 340], [920, 400],
      [1070, 345], [1095, 345], [1200, 390]
    ], "#344e3e", "#4d7057", null, null, 0);

    // Banded valley mist
    gctx.fillStyle = "rgba(155, 192, 162, 0.14)"; gctx.fillRect(0, 385, W, 25);
    gctx.fillStyle = "rgba(155, 192, 162, 0.24)"; gctx.fillRect(0, 410, W, 25);
    gctx.fillStyle = "rgba(170, 204, 174, 0.30)"; gctx.fillRect(0, 435, W, 25);

    // Stepped pixel savanna hills in TerrainArt's exact sage-green palette
    // Upper savanna plateau (#7ea85a + sunlit crest #95bb6b)
    gctx.fillStyle = "#7ea85a";
    gctx.fillRect(0, 455, W, 220);
    gctx.fillRect(80, 445, 380, 15); gctx.fillRect(160, 435, 210, 10);
    gctx.fillRect(740, 445, 460, 15); gctx.fillRect(850, 435, 350, 10);
    gctx.fillStyle = "#95bb6b";
    gctx.fillRect(160, 435, 210, 4);
    gctx.fillRect(850, 435, 350, 4);
    gctx.fillRect(0, 455, W, 5);

    // Mid savanna terrace (#6a9558)
    gctx.fillStyle = "#6a9558";
    gctx.fillRect(0, 520, W, 155);
    gctx.fillRect(150, 510, 380, 15); gctx.fillRect(240, 500, 200, 10);
    gctx.fillRect(880, 510, 320, 15); gctx.fillRect(970, 500, 230, 10);
    gctx.fillStyle = "#7da867";
    gctx.fillRect(240, 500, 200, 4);
    gctx.fillRect(970, 500, 230, 4);

    // Foreground savanna meadow (#527c46)
    gctx.fillStyle = "#527c46";
    gctx.fillRect(0, 585, W, 90);
    gctx.fillRect(170, 575, 410, 15); gctx.fillRect(270, 565, 210, 10);
    gctx.fillRect(920, 575, 280, 15); gctx.fillRect(1020, 565, 180, 10);

    // Organic TerrainArt pixel speckles across savanna layers
    for (let i = 0; i < 320; i++) {
      const sx = Math.floor(hash(i * 3) * 240) * 5;
      const sy = 455 + Math.floor(hash(i * 3 + 1) * 43) * 5;
      gctx.fillStyle = i % 3 === 0 ? "rgba(177, 211, 134, 0.25)" : "rgba(45, 78, 42, 0.22)";
      gctx.fillRect(sx, sy, 5, 5);
    }

    // Distant ridge silhouette acacias
    [
      [525, 425, 45], [740, 430, 45], [920, 420, 55]
    ].forEach(([x, y, w]) => {
      gctx.fillStyle = "#35513b";
      gctx.fillRect(x, y, 5, 20);
      gctx.fillRect(x - (w >> 1) + 2, y - 5, w, 5);
      gctx.fillRect(x - (w >> 2), y - 10, Math.round(w * 0.56), 5);
    });

    // Invisible incursion route curve (poachers walk across open savanna like the original)
    const routePts = [
      [110, 622], [220, 598], [328, 574], [445, 588],
      [565, 608], [665, 610], [760, 578], [855, 552],
      [955, 552], [1068, 564]
    ];
    const sampleRoute = (u) => {
      const n = routePts.length - 1;
      const f = (((u % 1) + 1) % 1) * n;
      const i = Math.min(n - 1, Math.floor(f));
      const t = f - i;
      return [
        lerp(routePts[i][0], routePts[i + 1][0], t),
        lerp(routePts[i][1], routePts[i + 1][1], t)
      ];
    };

    // Stepped pixel mud tile patch on the lower-left savanna meadow (TerrainArt mud palette)
    {
      const mx = 356, my = 602, P = 4;
      [
        [-36, -4, 72, 12, "#6c5136"], [-28, -12, 56, 28, "#6c5136"], [-16, -16, 32, 36, "#6c5136"],
        [-32, -4, 64, 8,  "#8d6f4c"], [-24, -8,  48, 20, "#8d6f4c"], [-12, -12, 24, 28, "#8d6f4c"],
        [-20, -4, 28, 8,  "#856744"], [4, 4, 20, 8, "#856744"],
        [-12, -8, 12, 4,  "#a58a62"], [12, -4, 8, 4, "#a58a62"],
        // Shallow mud puddle glint & reeds (matching terrain-art.js MUD_C)
        [-8, 0, 20, 4, "#7a8a86"], [-4, 4, 12, 4, "#6c7c79"], [-4, 0, 4, 4, "#a3b0ab"]
      ].forEach(([dx, dy, rw, rh, col]) => {
        gctx.fillStyle = col;
        gctx.fillRect(mx + dx, my + dy, rw, rh);
      });
      [[-28, -4], [24, 0]].forEach(([dx, dy]) => {
        gctx.fillStyle = "#4f7a3b"; gctx.fillRect(mx + dx, my + dy - 12, P, 12);
        gctx.fillStyle = "#6d4827"; gctx.fillRect(mx + dx, my + dy - 16, P, 4);
      });
    }

    // Perimeter wooden & wire security fence
    const drawFence = (x0, y0, n, dx, dy) => {
      for (let i = 0; i < n; i++) {
        const fx = x0 + i * dx, fy = y0 + i * dy;
        gctx.fillStyle = "#2b2218";
        gctx.fillRect(fx, fy, 5, 25);
        if (i < n - 1) {
          gctx.fillStyle = "rgba(148, 163, 184, 0.85)";
          gctx.fillRect(fx + 5, fy + 5, dx - 5, 3);
          gctx.fillRect(fx + 5, fy + 13, dx - 5, 3);
        }
      }
    };
    drawFence(25, 515, 4, 45, -5);
    drawFence(270, 465, 5, 50, -5);

    // Stepped pixel extraction highway (right foreground)
    [
      [1025, 445, 80, 15, 1015, 185], [1030, 460, 85, 15, 1020, 180],
      [1035, 475, 90, 20, 1020, 180], [1040, 495, 95, 25, 1025, 175],
      [1035, 520, 110, 25, 1025, 175], [1030, 545, 120, 25, 1015, 185],
      [1020, 570, 140, 25, 1015, 185], [1010, 595, 155, 25, 1000, 200],
      [1000, 620, 170, 25, 985, 215], [990, 645, 190, 30, 970, 230]
    ].forEach(([rx, ry, rw, rh, sx, sw]) => {
      gctx.fillStyle = "rgba(141, 111, 76, 0.62)";
      gctx.fillRect(sx, ry, sw, rh);
      gctx.fillStyle = "#353b47";
      gctx.fillRect(rx, ry, rw, rh);
      gctx.fillStyle = "rgba(255, 255, 255, 0.36)";
      gctx.fillRect(rx + 5, ry, 5, rh);
      gctx.fillRect(rx + rw - 10, ry, 5, rh);
    });
    gctx.fillStyle = "#e6b800";
    [
      [1065, 450], [1075, 480], [1085, 510], [1090, 540],
      [1090, 575], [1085, 605], [1080, 635], [1080, 660]
    ].forEach(([cx, cy]) => gctx.fillRect(cx, cy, 5, 15));

    // Stepped pixel wildlife waterhole (center-right meadow)
    const whX = 610, whY = 565;
    [
      [-125, -15, 250, 30, "#c9a95d"], [-105, -25, 210, 50, "#c9a95d"], [-75, -35, 150, 70, "#c9a95d"],
      [-100, -10, 200, 20, "#2f7fb5"], [-85, -20, 170, 40, "#2f7fb5"], [-55, -25, 110, 50, "#3f9bd0"],
      [-60, -15, 65, 5,   "#7cc4e8"], [-45, -10, 40, 5,  "#d4eefa"], [20, 5, 35, 5, "#7cc4e8"]
    ].forEach(([dx, dy, rw, rh, col]) => {
      gctx.fillStyle = col;
      gctx.fillRect(whX + dx, whY + dy, rw, rh);
    });
    gctx.fillStyle = "#64748b";
    gctx.fillRect(whX - 115, whY - 5, 15, 10);
    gctx.fillRect(whX + 95, whY - 10, 10, 10);
    [[-95, -5, "#3b6e3c"], [-85, 0, "#4c8a4d"], [85, -5, "#3b6e3c"]].forEach(([dx, dy, col]) => {
      gctx.fillStyle = col; gctx.fillRect(whX + dx, whY + dy, 5, 15);
      gctx.fillStyle = "#6d4827"; gctx.fillRect(whX + dx, whY + dy - 4, 5, 4);
    });

    // Ranger Lookout Tower (4px pixel precision, exact match to original architecture + #2a9d8f teal)
    {
      gctx.fillStyle = "rgba(0,0,0,0.30)"; gctx.fillRect(166, 544, 96, 8);
      gctx.fillStyle = "#3b2b1c"; gctx.fillRect(172, 542, 16, 6); gctx.fillRect(240, 542, 16, 6);
      // Stilts
      const stilts = [
        [192, 368, 36], [188, 404, 36], [184, 440, 36], [180, 476, 36], [176, 512, 34],
        [228, 368, 36], [232, 404, 36], [236, 440, 36], [240, 476, 36], [244, 512, 34]
      ];
      stilts.forEach(([sx, sy, sh], idx) => {
        gctx.fillStyle = "#5b432c"; gctx.fillRect(sx, sy, 8, sh);
        if (idx < 5) { gctx.fillStyle = "#7c5d3f"; gctx.fillRect(sx, sy, 4, sh); }
      });
      gctx.fillStyle = "#7c5d3f"; gctx.fillRect(192, 420, 44, 4); gctx.fillRect(184, 492, 60, 4);
      gctx.fillStyle = "#46321e"; gctx.fillRect(176, 372, 12, 8); gctx.fillRect(240, 372, 12, 8);
      // X-bracing
      gctx.fillStyle = "#6f5236";
      for (let i = 0; i < 6; i++) {
        gctx.fillRect(192 + i * 8, 428 + i * 12, 8, 4);
        gctx.fillRect(196 + i * 8, 432 + i * 12, 8, 8);
        gctx.fillRect(228 - i * 8, 428 + i * 12, 8, 4);
        gctx.fillRect(224 - i * 8, 432 + i * 12, 8, 8);
      }
      // Deck & railings
      gctx.fillStyle = "#46321e"; gctx.fillRect(160, 364, 108, 8);
      gctx.fillStyle = "#6f5236"; gctx.fillRect(164, 364, 100, 4);
      gctx.fillStyle = "#5b432c"; gctx.fillRect(164, 352, 100, 4);
      [164, 196, 228, 260].forEach(rx => { gctx.fillStyle = "#46321e"; gctx.fillRect(rx, 350, 4, 14); });
      // Cabin & window silhouette
      gctx.fillStyle = "#13201e"; gctx.fillRect(168, 316, 92, 48);
      gctx.fillStyle = "#2a9d8f"; gctx.fillRect(172, 320, 84, 40);
      gctx.fillStyle = "#3bb5a5"; gctx.fillRect(172, 320, 84, 4);
      gctx.fillStyle = "#207a6f"; gctx.fillRect(172, 348, 84, 12);
      gctx.fillStyle = "#13201e"; gctx.fillRect(180, 328, 68, 20);
      gctx.fillStyle = "#bae6fd"; gctx.fillRect(184, 332, 60, 12);
      gctx.fillStyle = "rgba(253, 230, 138, 0.80)"; gctx.fillRect(188, 332, 20, 12);
      gctx.fillStyle = "#13201e";
      gctx.fillRect(220, 338, 12, 6); gctx.fillRect(223, 334, 6, 4); gctx.fillRect(220, 333, 12, 2);
      gctx.fillStyle = "#183f4d"; gctx.fillRect(212, 332, 4, 12); gctx.fillRect(178, 348, 72, 4);
      gctx.fillStyle = "#13201e"; gctx.fillRect(254, 332, 8, 8);
      gctx.fillStyle = "#fef08a"; gctx.fillRect(258, 334, 4, 4);
      // Roof, solar panel & antenna
      gctx.fillStyle = "#13201e"; gctx.fillRect(176, 288, 16, 8);
      gctx.fillStyle = "#38bdf8"; gctx.fillRect(178, 290, 12, 4);
      gctx.fillStyle = "#13201e"; gctx.fillRect(156, 308, 116, 12);
      gctx.fillStyle = "#183f4d"; gctx.fillRect(160, 312, 108, 4);
      gctx.fillStyle = "#13201e"; gctx.fillRect(176, 296, 76, 12);
      gctx.fillStyle = "#1d4d5e"; gctx.fillRect(180, 300, 68, 8);
      gctx.fillStyle = "#13201e"; gctx.fillRect(196, 284, 36, 12);
      gctx.fillStyle = "#266378"; gctx.fillRect(200, 288, 28, 8);
      gctx.fillStyle = "#13201e"; gctx.fillRect(212, 268, 4, 16);
    }

    // Supply Cache Crates beside Lookout Tower
    {
      gctx.fillStyle = "rgba(0,0,0,0.30)"; gctx.fillRect(280, 540, 30, 4);
      gctx.fillStyle = "#1a2414"; gctx.fillRect(276, 523, 26, 20);
      gctx.fillStyle = "#556b2f"; gctx.fillRect(278, 525, 22, 16);
      gctx.fillStyle = "#3b4d1e"; gctx.fillRect(278, 530, 22, 3);
      gctx.fillStyle = "#0f172a"; gctx.fillRect(295, 527, 15, 16);
      gctx.fillStyle = "#2b6cb0"; gctx.fillRect(297, 529, 11, 12);
      gctx.fillStyle = "#5eead4"; gctx.fillRect(282, 527, 4, 4);
    }

    // Net Launcher Turret Base (left-mid ridge at 344, 484)
    {
      gctx.fillStyle = "rgba(0,0,0,0.34)"; gctx.fillRect(338, 522, 58, 6);
      gctx.fillStyle = "#0f172a";
      gctx.fillRect(339, 514, 16, 12); gctx.fillRect(377, 514, 16, 12);
      gctx.fillStyle = "#1e293b";
      gctx.fillRect(341, 516, 12, 8); gctx.fillRect(379, 516, 12, 8);
      gctx.fillStyle = "#0f172a"; gctx.fillRect(345, 500, 42, 26);
      gctx.fillStyle = "#334155"; gctx.fillRect(348, 503, 36, 20);
      gctx.fillStyle = "#1e293b"; gctx.fillRect(350, 515, 32, 6);
      gctx.fillStyle = "#0f172a"; gctx.fillRect(352, 498, 28, 9);
      gctx.fillStyle = "#64748b"; gctx.fillRect(354, 500, 24, 5);
    }

    // Poacher Forward Camp Tent & Crates (far left spawn base)
    {
      gctx.fillStyle = "rgba(108, 81, 54, 0.7)"; gctx.fillRect(24, 608, 102, 18); gctx.fillRect(38, 600, 76, 10);
      gctx.fillStyle = "rgba(0,0,0,0.34)"; gctx.fillRect(44, 614, 68, 6);
      gctx.fillStyle = "#18201e"; gctx.fillRect(22, 596, 20, 18); gctx.fillRect(32, 588, 10, 10);
      gctx.fillStyle = "#556b2f"; gctx.fillRect(24, 598, 16, 14);
      gctx.fillStyle = "#3b4d1e"; gctx.fillRect(24, 604, 16, 3);
      gctx.fillStyle = "#991b1b"; gctx.fillRect(34, 590, 6, 6);
      gctx.fillStyle = "#fbbf24"; gctx.fillRect(35, 587, 4, 3);
      // Canvas tent outline & shading
      gctx.fillStyle = "#18201e";
      gctx.fillRect(62, 562, 32, 6); gctx.fillRect(56, 568, 44, 6);
      gctx.fillRect(50, 574, 56, 8); gctx.fillRect(46, 582, 64, 12); gctx.fillRect(44, 594, 68, 22);
      gctx.fillStyle = "#5e7535"; gctx.fillRect(64, 566, 28, 6); gctx.fillRect(58, 572, 32, 8);
      gctx.fillStyle = "#4d612a"; gctx.fillRect(52, 580, 38, 12);
      gctx.fillStyle = "#3f5023"; gctx.fillRect(48, 592, 42, 22);
      gctx.fillStyle = "#38471f"; gctx.fillRect(88, 572, 14, 8); gctx.fillRect(88, 580, 18, 12);
      gctx.fillStyle = "#2e3b1a"; gctx.fillRect(88, 592, 22, 22);
      gctx.fillStyle = "#6f5236"; gctx.fillRect(74, 558, 8, 8); gctx.fillRect(40, 610, 4, 6); gctx.fillRect(112, 610, 4, 6);
      gctx.fillStyle = "#101614"; gctx.fillRect(92, 590, 14, 24);
      gctx.fillStyle = "rgba(245, 158, 11, 0.45)"; gctx.fillRect(95, 596, 6, 12);
      gctx.fillStyle = "#7c5d3f"; gctx.fillRect(90, 586, 18, 4);
      gctx.fillStyle = "#475569"; gctx.fillRect(116, 598, 14, 4);
      gctx.fillStyle = "#5b432c"; gctx.fillRect(118, 596, 10, 3);
    }

    /* =========================================================================
       2. HIGH-DETAIL SPRITE RENDERERS (Exact 1200x675 scale with dark outlines)
       ========================================================================= */
    const particles = [];
    let accSmoke = 0, accSplash = 0, accDust = 0;
    const addParticle = (p) => { if (particles.length < 140) particles.push(p); };

    function drawAcaciaTree(g, tSec) {
      const sway = Math.sin(tSec * 1.1) * 1.4;
      g.fillStyle = "rgba(0,0,0,0.28)"; g.fillRect(66, 534, 40, 6);
      g.fillStyle = "#3b2b1c"; g.fillRect(72, 530, 28, 6);
      g.fillStyle = "#4d3926"; g.fillRect(80, 470, 12, 64);
      g.fillStyle = "#6b5036"; g.fillRect(80, 472, 4, 58);
      g.save();
      g.translate(86, 470);
      g.rotate((sway * Math.PI) / 180);
      g.fillStyle = "#4d3926"; g.fillRect(-24, -6, 22, 6); g.fillRect(2, -8, 24, 6);
      g.fillStyle = "#234731"; g.fillRect(-60, -16, 120, 10);
      g.fillStyle = "#2c593d"; g.fillRect(-50, -24, 100, 8);
      g.fillStyle = "#3c7350"; g.fillRect(-54, -28, 48, 10); g.fillRect(2, -30, 48, 10); g.fillRect(-36, -36, 72, 10);
      g.fillStyle = "#4e8a62"; g.fillRect(-30, -42, 56, 8);
      g.fillStyle = "#78b258"; g.fillRect(-48, -32, 24, 4); g.fillRect(10, -34, 24, 4);
      g.restore();
    }

    function drawRhino(g, tSec) {
      const x = 500, y = 515;
      const ear = Math.sin(tSec * 2.2) > 0.68 ? -2 : 0;
      const dip = Math.sin(tSec * 0.9) > 0.35 ? 2 : 0;
      const tail = Math.sin(tSec * 3.1) > 0.4 ? -2 : 0;
      g.fillStyle = "rgba(0,0,0,0.32)"; g.fillRect(x + 5, y + 37, 46, 5);
      g.fillStyle = "#334155"; g.fillRect(x + 6, y + 14 + tail, 4, 6);
      g.fillStyle = "#252f3d"; g.fillRect(x + 19, y + 29, 6, 10); g.fillRect(x + 29, y + 29, 6, 10);
      g.fillStyle = "#475569"; g.fillRect(x + 10, y + 10, 35, 20);
      g.fillStyle = "#64748b"; g.fillRect(x + 15, y + 5, 25, 5);
      g.fillStyle = "#334155"; g.fillRect(x + 10, y + 25, 35, 5); g.fillRect(x + 10, y + 30, 8, 10); g.fillRect(x + 35, y + 30, 8, 10);
      g.fillStyle = "#334155"; g.fillRect(x + 42, y + 7 + ear, 5, 6);
      g.fillStyle = "#475569"; g.fillRect(x + 45, y + 13 + dip, 12, 12);
      g.fillStyle = "#0f172a"; g.fillRect(x + 49, y + 15 + dip, 3, 3);
      g.fillStyle = "#cbd5e1"; g.fillRect(x + 55, y + 8 + dip, 5, 8);
      g.fillStyle = "#f1f5f9"; g.fillRect(x + 59, y + 3 + dip, 4, 7);
    }

    function drawElephant(g, tSec) {
      const x = 655, y = 500;
      const trunkOff = Math.sin(tSec * 1.45) * 3;
      const earFlap = Math.sin(tSec * 1.9) > 0.5 ? 2 : 0;
      g.fillStyle = "rgba(0,0,0,0.32)"; g.fillRect(x + 10, y + 48, 48, 5);
      g.fillStyle = "#2d3643"; g.fillRect(x + 54, y + 16, 4, 10);
      g.fillStyle = "#3b4656"; g.fillRect(x + 15, y + 10, 40, 28);
      g.fillStyle = "#526278"; g.fillRect(x + 20, y + 5, 30, 5);
      g.fillStyle = "#2d3643"; g.fillRect(x + 17, y + 38, 9, 13); g.fillRect(x + 44, y + 38, 9, 13);
      g.fillStyle = "#252d38"; g.fillRect(x + 33, y + 38, 8, 13);
      g.fillStyle = "#424e5f"; g.fillRect(x + 3, y + 12, 16, 18);
      g.fillStyle = "#0f172a"; g.fillRect(x + 8, y + 16, 3, 3);
      g.fillStyle = "#516075"; g.fillRect(x + 15 + earFlap, y + 12, 12, 16);
      g.fillStyle = "#e2e8f0"; g.fillRect(x - 4, y + 28, 10, 4);
      g.fillStyle = "#424e5f";
      g.fillRect(Math.round(x - 2 + trunkOff), y + 22, 6, 16);
      g.fillRect(Math.round(x - 5 + trunkOff * 1.3), y + 36, 6, 6);
    }

    function drawPoacherScout(g, x, y, walkT, trapped) {
      g.save();
      const bob = trapped ? 0 : Math.abs(Math.sin(walkT * Math.PI * 2)) * -3;
      g.translate(x, y + bob);
      g.scale(0.66, 0.66);
      g.translate(-12, -45);

      const swing = trapped ? 0 : Math.sin(walkT * Math.PI * 2) * 3.5;
      g.fillStyle = "rgba(0,0,0,0.34)"; g.fillRect(0, 42 - bob, 24, 5);
      // Back & front legs
      g.fillStyle = "#1e293b"; g.fillRect(Math.round(13 + swing), 33, 5, 6);
      g.fillStyle = "#111827"; g.fillRect(Math.round(13 + swing), 39, 6, 4);
      g.fillStyle = "#334155"; g.fillRect(Math.round(6 - swing), 33, 5, 6);
      g.fillStyle = "#1f2937"; g.fillRect(Math.round(6 - swing), 39, 6, 4);
      // Backpack & torso
      g.fillStyle = "#18201e"; g.fillRect(-5, 13, 12, 21); g.fillRect(2, 10, 19, 26);
      g.fillStyle = "#4d612a"; g.fillRect(-3, 15, 8, 17);
      g.fillStyle = "#6b4226"; g.fillRect(4, 12, 15, 22);
      g.fillStyle = "#291d12"; g.fillRect(4, 29, 15, 3);
      // Arm
      g.fillStyle = "#7d4f2f"; g.fillRect(Math.round(7 + swing * 0.7), 16, 5, 9);
      g.fillStyle = "#d4a373"; g.fillRect(Math.round(8 + swing * 0.7), 25, 4, 3);
      // Head, bandana & ranger hat
      g.fillStyle = "#18201e"; g.fillRect(3, -1, 17, 15);
      g.fillStyle = "#d4a373"; g.fillRect(5, 1, 13, 11);
      g.fillStyle = "#991b1b"; g.fillRect(6, 8, 11, 4);
      g.fillStyle = "#18201e"; g.fillRect(0, -3, 23, 6);
      g.fillStyle = "#334155"; g.fillRect(1, -2, 21, 4);
      g.fillStyle = "#475569"; g.fillRect(5, -6, 12, 4);
      g.restore();

      if (trapped) {
        g.save();
        g.translate(x, y - 6);
        g.fillStyle = "rgba(56, 189, 248, 0.34)";
        g.fillRect(-13, -24, 26, 34);
        g.strokeStyle = "#5eead4";
        g.lineWidth = 2.5;
        g.strokeRect(-13, -24, 26, 34);
        g.fillStyle = "#5eead4";
        g.fillRect(-12, -15, 24, 2);
        g.fillRect(-12, -6, 24, 2);
        g.fillRect(-12, 2, 24, 2);
        g.fillRect(-5, -23, 2, 32);
        g.fillRect(3, -23, 2, 32);
        g.restore();
      }
    }

    function drawPoacherHeavy(g, x, y, walkT, downed) {
      if (downed) {
        g.save();
        g.translate(x, y);
        g.scale(0.66, 0.66);
        g.fillStyle = "rgba(0,0,0,0.34)"; g.fillRect(-24, -3, 48, 6);
        g.fillStyle = "#111827"; g.fillRect(-22, -9, 12, 5);
        g.fillStyle = "#1f2937"; g.fillRect(-20, -6, 12, 5);
        g.fillStyle = "#18201e"; g.fillRect(-19, -15, 10, 2);
        g.fillStyle = "#ef4444"; g.fillRect(-21, -15, 2, 2);
        g.fillStyle = "#18201e"; g.fillRect(-11, -19, 20, 11); g.fillRect(-12, -13, 26, 16); g.fillRect(9, -13, 15, 15);
        g.fillStyle = "#36492c"; g.fillRect(-9, -17, 16, 7);
        g.fillStyle = "#3f5335"; g.fillRect(-10, -11, 22, 12);
        g.fillStyle = "#2b3a24"; g.fillRect(-4, -9, 10, 8);
        g.fillStyle = "#4b613f"; g.fillRect(-2, -5, 11, 4);
        g.fillStyle = "#1f2937"; g.fillRect(11, -11, 11, 11);
        g.fillStyle = "#38bdf8"; g.fillRect(15, -10, 4, 5);
        g.restore();
        return;
      }

      g.save();
      const bob = Math.abs(Math.sin(walkT * Math.PI * 2)) * -3;
      const swing = Math.sin(walkT * Math.PI * 2) * 3.5;
      g.translate(x, y + bob);
      g.scale(0.66, 0.66);
      g.translate(-14, -49);
      g.fillStyle = "rgba(0,0,0,0.36)"; g.fillRect(0, 46 - bob, 28, 5);
      g.fillStyle = "#111827"; g.fillRect(Math.round(15 + swing), 37, 6, 10);
      g.fillStyle = "#1f2937"; g.fillRect(Math.round(6 - swing), 37, 6, 10);
      g.fillStyle = "#18201e"; g.fillRect(-3, 4, 2, 11);
      g.fillStyle = "#ef4444"; g.fillRect(-3, 3, 2, 2);
      g.fillStyle = "#18201e"; g.fillRect(-7, 13, 15, 24); g.fillRect(2, 10, 22, 29);
      g.fillStyle = "#36492c"; g.fillRect(-5, 15, 11, 20);
      g.fillStyle = "#3f5335"; g.fillRect(4, 12, 18, 25);
      g.fillStyle = "#2b3a24"; g.fillRect(7, 15, 12, 10);
      g.fillStyle = "#4b613f"; g.fillRect(Math.round(9 + swing * 0.6), 16, 5, 11);
      g.fillStyle = "#18201e"; g.fillRect(4, -2, 18, 16);
      g.fillStyle = "#1f2937"; g.fillRect(6, 0, 14, 12);
      g.fillStyle = "#38bdf8"; g.fillRect(13, 4, 7, 3);
      g.restore();
    }

    function drawPoacherRunner(g, x, y, walkT) {
      g.save();
      const bob = Math.abs(Math.sin(walkT * Math.PI * 2)) * -3.5;
      const swing = Math.sin(walkT * Math.PI * 2) * 4;
      g.translate(x, y + bob);
      g.scale(0.66, 0.66);
      g.translate(-11, -43);
      g.fillStyle = "rgba(0,0,0,0.32)"; g.fillRect(0, 40 - bob, 22, 4);
      g.fillStyle = "#1e293b"; g.fillRect(Math.round(13 + swing), 32, 4, 9);
      g.fillStyle = "#334155"; g.fillRect(Math.round(5 - swing), 32, 4, 9);
      g.fillStyle = "#18201e"; g.fillRect(-4, 11, 12, 21); g.fillRect(2, 9, 18, 25);
      g.fillStyle = "#556b2f"; g.fillRect(-2, 13, 8, 17);
      g.fillStyle = "#7c4d2d"; g.fillRect(4, 11, 14, 21);
      g.fillStyle = "#334155"; g.fillRect(9, 12, 5, 19);
      g.fillStyle = "#475569"; g.fillRect(Math.round(7 + swing * 0.7), 15, 4, 10);
      g.fillStyle = "#d4a373"; g.fillRect(Math.round(7 + swing * 0.7), 23, 4, 3);
      g.fillStyle = "#18201e"; g.fillRect(3, -1, 16, 14);
      g.fillStyle = "#d4a373"; g.fillRect(5, 1, 12, 10);
      g.fillStyle = "#374151"; g.fillRect(4, -3, 14, 6);
      // Glowing runner headlamp beam
      g.fillStyle = "rgba(254, 240, 138, 0.25)";
      g.beginPath(); g.moveTo(18, 1); g.lineTo(54, -8); g.lineTo(54, 14); g.closePath(); g.fill();
      g.fillStyle = "#fef08a"; g.fillRect(15, 0, 3, 3);
      g.restore();
    }

    function drawRangerPatrol(g, x, y, walkT, dir) {
      g.save();
      const bob = Math.abs(Math.sin(walkT * Math.PI * 2)) * -2;
      const swing = Math.sin(walkT * Math.PI * 2) * 3;
      g.translate(x, y + bob);
      g.scale(0.68 * dir, 0.68);
      g.translate(-10, -40);
      g.fillStyle = "rgba(0,0,0,0.28)"; g.fillRect(0, 37 - bob, 20, 4);
      g.fillStyle = "#1e242b"; g.fillRect(Math.round(11 + swing), 30, 4, 8); g.fillRect(Math.round(5 - swing), 30, 4, 8);
      g.fillStyle = "#13201e"; g.fillRect(3, 10, 14, 22);
      g.fillStyle = "#1e4fa8"; g.fillRect(5, 12, 10, 18);
      g.fillStyle = "#e6b94a"; g.fillRect(10, 15, 3, 4);
      g.fillStyle = "#f2c9a0"; g.fillRect(6, 2, 8, 9);
      g.fillStyle = "#14306b"; g.fillRect(4, -2, 13, 5);
      g.fillStyle = "#e6b94a"; g.fillRect(8, 0, 5, 2);
      g.restore();
    }

    function drawTruck(g, tSec) {
      const x = 1045, y = 535 + Math.sin(tSec * 14) * 0.7;
      g.save();
      g.translate(x, y);
      g.fillStyle = "rgba(0,0,0,0.36)"; g.fillRect(-3, 40 - (y - 535), 73, 6);
      // Warm dusk headlight beam
      const hGrad = g.createLinearGradient(2, 20, -90, 26);
      hGrad.addColorStop(0, "rgba(254, 240, 138, 0.56)");
      hGrad.addColorStop(1, "rgba(254, 240, 138, 0)");
      g.fillStyle = hGrad;
      g.beginPath(); g.moveTo(2, 12); g.lineTo(-92, 22); g.lineTo(-92, 44); g.lineTo(2, 26); g.closePath(); g.fill();

      // Roof rack gear & spare tire
      g.fillStyle = "#0f172a"; g.fillRect(36, -4, 18, 8);
      g.fillStyle = "#4d612a"; g.fillRect(38, -2, 14, 5);
      g.fillStyle = "#1e293b"; g.fillRect(25, 2, 35, 3);
      g.fillStyle = "#0f172a"; g.fillRect(64, 13, 9, 17);
      g.fillStyle = "#1e293b"; g.fillRect(66, 15, 5, 13);
      // Chassis + cab
      g.fillStyle = "#0f172a"; g.fillRect(14, 2, 50, 14); g.fillRect(-2, 11, 70, 28);
      g.fillStyle = "#333d4d"; g.fillRect(16, 4, 46, 11);
      g.fillStyle = "#2b3340"; g.fillRect(0, 13, 66, 24);
      g.fillStyle = "#1b212b"; g.fillRect(2, 29, 62, 5);
      g.fillStyle = "#94a3b8"; g.fillRect(17, 7, 16, 9);
      g.fillStyle = "#64748b"; g.fillRect(26, 7, 7, 9);
      g.fillStyle = "#475569"; g.fillRect(37, 8, 20, 8);
      // Flashing amber/cyan roof light
      g.fillStyle = Math.floor(tSec * 4) % 2 ? "#fbbf24" : "#38bdf8";
      g.fillRect(20, 0, 8, 3);
      // Lights & lug-nut wheels
      g.fillStyle = "#fef08a"; g.fillRect(0, 20, 4, 5);
      g.fillStyle = "#ef4444"; g.fillRect(62, 20, 4, 5);
      g.fillStyle = "#0f172a"; g.fillRect(10, 32, 14, 13); g.fillRect(43, 32, 14, 13);
      g.fillStyle = "#64748b"; g.fillRect(14, 36, 6, 5); g.fillRect(47, 36, 6, 5);
      g.restore();
    }

    /* =========================================================================
       3. 60FPS RENDER LOOP
       ========================================================================= */
    function renderFrame(tSec, dtSec, targetCanvas, emitParticles) {
      if (!targetCanvas) return;
      const g = targetCanvas.getContext("2d");
      g.imageSmoothingEnabled = false;
      g.drawImage(groundBuf, 0, 0);

      // 1. Twinkling pixel stars
      [
        [145, 45, 1.3], [295, 30, 2.1], [465, 65, 1.6], [640, 35, 2.4],
        [965, 50, 1.8], [1110, 70, 1.5], [215, 92, 2.0], [1035, 96, 1.4]
      ].forEach(([sx, sy, sp], idx) => {
        const tw = 0.25 + 0.72 * (0.5 + 0.5 * Math.sin(tSec * sp + idx));
        g.fillStyle = `rgba(217, 242, 236, ${tw.toFixed(2)})`;
        g.fillRect(sx, sy, 5, 5);
      });

      // 2. Drifting multi-layer pixel clouds
      [
        { y: 55, w: 140, sp: 16, off: 60, a: 0.22 },
        { y: 95, w: 110, sp: 24, off: 540, a: 0.16 },
        { y: 140, w: 155, sp: 12, off: 980, a: 0.14 }
      ].forEach((c) => {
        const cx = Math.round(((tSec * c.sp + c.off) % (W + 300)) - 180);
        g.fillStyle = `rgba(217, 242, 236, ${c.a})`;
        g.fillRect(cx, c.y, c.w, 15);
        g.fillRect(cx + 20, c.y - 10, c.w - 45, 10);
        g.fillRect(cx + 55, c.y - 20, Math.max(30, c.w - 95), 10);
      });

      // 3. Flapping distant dusk birds
      for (let b = 0; b < 3; b++) {
        const u = ((tSec * 0.036 - b * 0.025) % 1 + 1) % 1;
        const bx = Math.round(lerp(460, 1120, u));
        const by = Math.round(270 - Math.sin(u * Math.PI) * 55 + b * 14);
        const wing = Math.floor(tSec * 6.5 + b) % 2;
        g.fillStyle = "#1b2b2a";
        g.fillRect(bx - 5, by, 5, 5);
        g.fillRect(bx - 10, by - (wing ? 5 : 0), 5, 5);
        g.fillRect(bx, by - (wing ? 5 : 0), 5, 5);
      }

      // 4. Waterhole animated ripples + Rhino & Elephant + trunk water spray
      for (let r = 0; r < 2; r++) {
        const rp = (tSec * 0.42 + r * 0.5) % 1;
        const rw = Math.round(52 + rp * 54), rh = Math.round(16 + rp * 20);
        g.strokeStyle = `rgba(191, 232, 255, ${(0.72 * (1 - rp)).toFixed(2)})`;
        g.lineWidth = 3;
        g.strokeRect(whX - (rw >> 1) + 10, whY - (rh >> 1), rw, rh);
      }
      drawRhino(g, tSec);
      drawElephant(g, tSec);
      if (emitParticles) {
        accSplash += dtSec;
        if (Math.sin(tSec * 1.45) < -0.4 && accSplash > 0.06) {
          accSplash = 0;
          addParticle({
            kind: "splash",
            x: 650,
            y: 538,
            vx: -28 - Math.random() * 32,
            vy: -38 - Math.random() * 26,
            life: 0,
            max: 0.55
          });
        }
      }

      // 5. Flickering Poacher Campfire + smoke puffs & sparks
      const flk = Math.floor(tSec * 12) % 3;
      g.fillStyle = "#f59e0b"; g.fillRect(120, 588 - flk * 2, 6, 8 + flk * 2);
      g.fillStyle = "#fef08a"; g.fillRect(122, 590 - (flk % 2) * 2, 3, 6);
      if (emitParticles) {
        accSmoke += dtSec;
        if (accSmoke > 0.11) {
          accSmoke = 0;
          addParticle({
            kind: "smoke",
            x: 122 + (Math.random() - 0.5) * 4,
            y: 584,
            vx: 6 + Math.random() * 8,
            vy: -26 - Math.random() * 14,
            life: 0,
            max: 1.5
          });
          if (Math.random() < 0.55) {
            addParticle({
              kind: "ember",
              x: 123 + (Math.random() - 0.5) * 6,
              y: 588,
              vx: (Math.random() - 0.3) * 16,
              vy: -38 - Math.random() * 18,
              life: 0,
              max: 0.8
            });
          }
        }
      }

      // 6. Lookout Tower searchlight sweep + pulsing beacon rings + swaying Acacia + Fence lights
      g.save();
      g.translate(214, 334);
      g.rotate((Math.sin(tSec * 0.84) * 8 * Math.PI) / 180);
      const coneGrad = g.createLinearGradient(0, 0, 446, 180);
      coneGrad.addColorStop(0, "rgba(94, 234, 212, 0.36)");
      coneGrad.addColorStop(0.65, "rgba(56, 189, 248, 0.14)");
      coneGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
      g.fillStyle = coneGrad;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(446, 136); g.lineTo(321, 284); g.closePath(); g.fill();
      g.restore();

      for (let b = 0; b < 2; b++) {
        const bp = (tSec * 0.38 + b * 0.5) % 1;
        const sz = Math.round(16 + bp * 54);
        g.strokeStyle = b === 0
          ? `rgba(251, 191, 36, ${(0.88 * (1 - bp)).toFixed(2)})`
          : `rgba(94, 234, 212, ${(0.80 * (1 - bp)).toFixed(2)})`;
        g.lineWidth = 3;
        g.strokeRect(214 - (sz >> 1), 266 - (sz >> 1), sz, sz);
      }
      g.fillStyle = "#13201e"; g.fillRect(208, 260, 12, 12);
      g.fillStyle = "#fbbf24"; g.fillRect(210, 262, 8, 8);

      // Fence caution lights
      g.fillStyle = Math.floor(tSec * 2) % 2 ? "#fbbf24" : "#78350f";
      g.fillRect(270, 460, 5, 5); g.fillRect(470, 440, 5, 5);

      drawAcaciaTree(g, tSec);

      // Patrolling Reserve Ranger on the ridge
      const rngOsc = Math.sin(tSec * 0.55);
      const rngX = lerp(246, 326, 0.5 + 0.5 * rngOsc);
      const rngDir = Math.cos(tSec * 0.55) >= 0 ? 1 : -1;
      drawRangerPatrol(g, rngX, 544, tSec * 1.4, rngDir);

      // 7. 15-SECOND MULTI-ACT CUTSCENE (Poachers, Net Launcher, Drone Lightning Zap)
      const C = 15;
      const pC = (tSec % C) / C;

      // Poacher 1 (Scout): walks out at 0.015 -> netted at 0.583 -> fades at 0.71
      if (pC >= 0.015 && pC < 0.71) {
        const u = Math.min(pC, 0.583);
        const [px, py] = sampleRoute(u);
        const trapped = pC >= 0.583;
        const wiggle = trapped && pC < 0.65 ? Math.sin(tSec * 36) * 2.5 : 0;
        if (!trapped || pC < 0.68 || Math.floor(tSec * 14) % 2 === 0) {
          drawPoacherScout(g, px + wiggle, py, tSec * 1.8, trapped);
        }
        if (trapped && pC < 0.69) {
          const fy = py - 46 - (pC - 0.583) * 210;
          g.fillStyle = "#0b1210"; g.fillRect(Math.round(px - 16), Math.round(fy - 13), 34, 16);
          g.fillStyle = "#fde68a"; g.font = "bold 13px monospace";
          g.fillText("+20", Math.round(px - 12), Math.round(fy));
        }
      }

      // Poacher 2 (Heavy): walks from camp at pC=0.68 to u=7/9 (x=855) at pC=0.453, then zapped by drone!
      {
        const p2Rel = (pC - 0.68 + 1) % 1;
        if (p2Rel <= 0.773) {
          const u = (p2Rel / 0.773) * (7 / 9);
          const [px, py] = sampleRoute(u);
          drawPoacherHeavy(g, px, py, tSec * 1.6, false);
        } else if (pC >= 0.453 && pC < 0.62) {
          const [px, py] = sampleRoute(7 / 9);
          if (pC < 0.58 || Math.floor(tSec * 14) % 2 === 0) {
            drawPoacherHeavy(g, px, py, 0, true);
          }
          if (pC < 0.52) {
            g.fillStyle = Math.floor(tSec * 22) % 2 ? "#fef08a" : "#22d3ee";
            g.fillRect(Math.round(px - 8), Math.round(py - 20), 5, 4);
            g.fillRect(Math.round(px + 6), Math.round(py - 16), 5, 4);
            const fy = py - 38 - (pC - 0.453) * 210;
            g.fillStyle = "#0b1210"; g.fillRect(Math.round(px - 16), Math.round(fy - 13), 34, 16);
            g.fillStyle = "#5eead4"; g.font = "bold 13px monospace";
            g.fillText("+35", Math.round(px - 12), Math.round(fy));
          }
        }
      }

      // Poacher 3 (Runner): fast sprinting runner kicking up dust
      {
        const p3 = (pC + 0.34) % 1;
        if (p3 > 0.02 && p3 < 0.96) {
          const [px, py] = sampleRoute(p3);
          drawPoacherRunner(g, px, py, tSec * 2.4);
          if (emitParticles) {
            accDust += dtSec;
            if (accDust > 0.14) {
              accDust = 0;
              addParticle({
                kind: "dust",
                x: px - 6,
                y: py - 2,
                vx: -18 - Math.random() * 14,
                vy: -8 - Math.random() * 10,
                life: 0,
                max: 0.48
              });
            }
          }
        }
      }

      // Net Launcher Rotating Head + Recoil + Muzzle Flash + Flying Net Bolt + Catch/Miss Bursts
      {
        const [netBaseX, netBaseY] = sampleRoute(0.583);
        const tgtX = Math.round(netBaseX), tgtY = Math.round(netBaseY - 18);
        const shots = [0.080, 0.517, 0.780];
        let recoilX = 0, recoilY = 0, angle = -0.17, flash = false;
        shots.forEach((st) => {
          const dt = pC - st;
          if (dt >= -0.02 && dt < 0) angle = lerp(-0.17, -0.45, (dt + 0.02) / 0.02);
          if (dt >= 0 && dt < 0.015) {
            angle = -0.45;
            recoilX = -4; recoilY = -1;
            flash = dt < 0.008;
          } else if (dt >= 0.015 && dt < 0.03) {
            angle = lerp(-0.45, 0.24, (dt - 0.015) / 0.015);
          }
        });

        g.save();
        g.translate(344 + recoilX, 484 + recoilY);
        // Sight + orange launcher housing
        g.fillStyle = "#0f172a"; g.fillRect(10, -3, 18, 10);
        g.fillStyle = "#1e293b"; g.fillRect(12, -1, 14, 6);
        g.fillStyle = "#5eead4"; g.fillRect(21, 1, 4, 3);
        g.fillStyle = "#0f172a"; g.fillRect(3, 1, 38, 24);
        g.fillStyle = "#d97706"; g.fillRect(6, 4, 32, 18);
        g.fillStyle = "#f59e0b"; g.fillRect(8, 6, 28, 3);
        // Barrel
        g.save();
        g.translate(34, 14);
        g.rotate(angle);
        g.fillStyle = "#0f172a"; g.fillRect(-6, -7, 26, 14);
        g.fillStyle = "#1e293b"; g.fillRect(-4, -5, 22, 10);
        g.fillStyle = "#475569"; g.fillRect(-2, -4, 14, 3);
        g.fillStyle = "#0f172a"; g.fillRect(12, -9, 10, 18);
        g.fillStyle = "#fbbf24"; g.fillRect(14, -7, 6, 14);
        if (flash) {
          g.fillStyle = "#fef08a";
          g.beginPath(); g.moveTo(21, 0); g.lineTo(42, -10); g.lineTo(35, 0); g.lineTo(42, 10); g.closePath(); g.fill();
        }
        g.restore();
        g.fillStyle = "#0f172a"; g.fillRect(13, 10, 12, 8);
        g.fillStyle = "#38bdf8"; g.fillRect(15, 12, 8, 4);
        g.restore();

        shots.forEach((st, idx) => {
          const flyEnd = st + 0.067;
          if (pC >= st && pC < flyEnd) {
            const f = (pC - st) / 0.067;
            const bx = lerp(395, tgtX, f);
            const by = lerp(498, tgtY, f) - Math.sin(f * Math.PI) * 92;
            g.fillStyle = "rgba(56, 189, 248, 0.38)";
            g.fillRect(Math.round(bx) - 8, Math.round(by) - 8, 16, 16);
            g.strokeStyle = "#38bdf8"; g.lineWidth = 2;
            g.strokeRect(Math.round(bx) - 5, Math.round(by) - 5, 10, 10);
            g.fillStyle = "#fef08a";
            g.fillRect(Math.round(bx) - 4, Math.round(by) - 4, 8, 8);
          }
          if (idx !== 1 && pC >= flyEnd && pC < flyEnd + 0.05) {
            const bf = (pC - flyEnd) / 0.05;
            const r = Math.round(10 + bf * 22);
            g.strokeStyle = `rgba(94, 234, 212, ${(1 - bf).toFixed(2)})`;
            g.lineWidth = 2.5;
            g.strokeRect(tgtX - r, tgtY - r, r * 2, r * 2);
          }
        });
      }

      // Surveillance Drone: original 15s keyframed flight, recharge bar, lock-on shift & 2-frame crackling bolt!
      {
        const kfNum = (t, times, vals) => {
          if (t <= times[0]) return vals[0];
          for (let i = 0; i < times.length - 1; i++) {
            if (t <= times[i + 1]) {
              const f = (t - times[i]) / Math.max(1e-5, times[i + 1] - times[i]);
              return lerp(vals[i], vals[i + 1], f);
            }
          }
          return vals[vals.length - 1];
        };
        const kfHex = (t, times, cols) => {
          for (let i = 0; i < times.length - 1; i++) {
            if (t <= times[i + 1]) {
              const f = (t - times[i]) / Math.max(1e-5, times[i + 1] - times[i]);
              const a = parseInt(cols[i].slice(1), 16), b = parseInt(cols[i + 1].slice(1), 16);
              const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, f));
              const gch = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, f));
              const bl = Math.round(lerp(a & 255, b & 255, f));
              return `rgb(${r},${gch},${bl})`;
            }
          }
          return cols[cols.length - 1];
        };

        const posTimes = [0, 0.030, 0.100, 0.165, 0.250, 0.320, 0.365, 0.410, 0.453, 0.493, 0.720, 1];
        const dx = kfNum(pC, posTimes, [785, 795, 845, 885, 835, 755, 785, 820, 855, 855, 820, 785]);
        const dy = kfNum(pC, posTimes, [265, 263, 258, 256, 265, 268, 265, 261, 258, 260, 264, 265]);
        const rx = Math.round(dx), ry = Math.round(dy);

        g.save();
        g.translate(rx, ry);

        // Scanner Beam (dims while recharging, intensifies during 2s lock & shock)
        const beamOp = kfNum(pC,
          [0, 0.260, 0.285, 0.320, 0.453, 0.472, 0.560, 0.850, 1],
          [0.32, 0.32, 0.85, 0.85, 1.0, 0.18, 0.18, 0.32, 0.32]);
        const flicker = 0.78 + 0.22 * Math.sin(tSec * 2.6);
        g.save();
        g.globalAlpha = beamOp * flicker;
        const dGrad = g.createLinearGradient(0, 16, 0, 295);
        dGrad.addColorStop(0, "rgba(34, 211, 238, 0.50)");
        dGrad.addColorStop(1, "rgba(34, 211, 238, 0.04)");
        g.fillStyle = dGrad;
        g.beginPath(); g.moveTo(0, 16); g.lineTo(-44, 295); g.lineTo(44, 295); g.closePath(); g.fill();
        g.strokeStyle = "rgba(34, 211, 238, 0.85)";
        g.lineWidth = 2; g.setLineDash([6, 6]);
        g.beginPath(); g.moveTo(0, 18); g.lineTo(0, 286); g.stroke();
        g.setLineDash([]);
        g.restore();

        // Target Lock Box (dashed rectangle on ground below drone)
        const lockOp = kfNum(pC,
          [0, 0.080, 0.170, 0.180, 0.315, 0.320, 0.435, 0.468, 0.472, 0.990, 1],
          [0.55, 0.25, 0.55, 0, 0, 0.85, 0.95, 0.95, 0, 0, 0.55]);
        if (lockOp > 0.02) {
          const lockCol = kfHex(pC,
            [0, 0.080, 0.175, 0.315, 0.355, 0.395, 0.435, 0.468, 1],
            ["#64748b", "#fbbf24", "#64748b", "#22d3ee", "#fbbf24", "#f97316", "#fef08a", "#fef08a", "#64748b"]);
          g.save();
          g.globalAlpha = lockOp;
          g.strokeStyle = lockCol;
          g.lineWidth = 2;
          g.setLineDash([6, 4]);
          g.strokeRect(-14, 274, 28, 22);
          g.setLineDash([]);
          g.restore();
        }

        // 2-Frame Crackling Stepped Pixel Lightning Bolt (exact original geometry)
        if (pC >= 0.451 && pC < 0.460) {
          g.fillStyle = "rgba(56, 189, 248, 0.80)";
          [
            [-4, 18, 8, 36], [-4, 48, 18, 9], [6, 52, 8, 44], [-12, 90, 26, 9],
            [-12, 94, 8, 48], [-12, 136, 28, 9], [8, 140, 8, 48], [-10, 182, 26, 9],
            [-10, 186, 8, 52], [-10, 232, 18, 9], [0, 236, 8, 46]
          ].forEach(([lx, ly, lw, lh]) => g.fillRect(lx, ly, lw, lh));
          g.fillStyle = "#22d3ee";
          [[14, 70, 7, 3], [-19, 116, 7, 3], [16, 164, 7, 3], [-17, 210, 7, 3]].forEach(([lx, ly, lw, lh]) => g.fillRect(lx, ly, lw, lh));
          g.fillStyle = "#fef08a";
          [
            [-2, 18, 4, 35], [-2, 50, 14, 5], [8, 53, 4, 42], [-10, 92, 22, 5],
            [-10, 95, 4, 46], [-10, 138, 24, 5], [10, 141, 4, 46], [-8, 184, 22, 5],
            [-8, 187, 4, 50], [-8, 234, 14, 5], [2, 237, 4, 45]
          ].forEach(([lx, ly, lw, lh]) => g.fillRect(lx, ly, lw, lh));
        } else if (pC >= 0.460 && pC < 0.470) {
          g.fillStyle = "rgba(56, 189, 248, 0.80)";
          [
            [-4, 18, 8, 38], [-14, 50, 18, 9], [-14, 54, 8, 46], [-14, 94, 26, 9],
            [4, 98, 8, 46], [-16, 138, 28, 9], [-16, 142, 8, 48], [-16, 184, 26, 9],
            [2, 188, 8, 50], [-8, 232, 18, 9], [-8, 236, 8, 46]
          ].forEach(([lx, ly, lw, lh]) => g.fillRect(lx, ly, lw, lh));
          g.fillStyle = "#22d3ee";
          [[-21, 74, 7, 3], [12, 120, 7, 3], [-23, 166, 7, 3], [10, 214, 7, 3]].forEach(([lx, ly, lw, lh]) => g.fillRect(lx, ly, lw, lh));
          g.fillStyle = "#fef08a";
          [
            [-2, 18, 4, 36], [-12, 52, 14, 5], [-12, 55, 4, 44], [-12, 96, 22, 5],
            [6, 99, 4, 44], [-14, 140, 24, 5], [-14, 143, 4, 46], [-14, 186, 22, 5],
            [4, 189, 4, 48], [-6, 234, 14, 5], [-6, 237, 4, 45]
          ].forEach(([lx, ly, lw, lh]) => g.fillRect(lx, ly, lw, lh));
        }

        // Electric Stun Shock Impact burst at ground level
        if (pC >= 0.452 && pC < 0.510) {
          const impOp = kfNum(pC, [0.452, 0.455, 0.485, 0.510], [0, 1, 0.75, 0]);
          g.save();
          g.globalAlpha = impOp;
          g.fillStyle = "rgba(34, 211, 238, 0.30)"; g.fillRect(-16, 274, 32, 22);
          g.strokeStyle = "#38bdf8"; g.lineWidth = 2.5; g.strokeRect(-16, 274, 32, 22);
          g.fillStyle = "rgba(254, 240, 138, 0.85)"; g.fillRect(-9, 279, 18, 12);
          g.fillStyle = "#fef08a";
          [[-22, 269], [16, 269], [-22, 297], [16, 297]].forEach(([sx, sy]) => g.fillRect(sx, sy, 6, 3));
          g.fillStyle = "#22d3ee";
          [[-25, 266], [21, 266], [-25, 300], [21, 300]].forEach(([sx, sy]) => g.fillRect(sx, sy, 4, 3));
          g.restore();
        }

        // Drone Chassis, Dual Spinning Rotors, Capacitor Bar & Gimbal Optic
        g.fillStyle = "#0f172a"; g.fillRect(-30, 4, 60, 5);
        g.fillStyle = "#334155"; g.fillRect(-26, 5, 52, 2);
        g.fillStyle = "#475569"; g.fillRect(-31, 1, 6, 5); g.fillRect(25, 1, 6, 5);
        const rScale = 0.25 + 0.75 * Math.abs(Math.cos(tSec * Math.PI * 5));
        const rW = Math.max(4, Math.round(28 * rScale));
        g.fillStyle = "#cbd5e1";
        g.fillRect(-29 - (rW >> 1), -2, rW, 4);
        g.fillRect(29 - (rW >> 1), -2, rW, 4);
        g.fillStyle = "#0f172a"; g.fillRect(-11, -3, 22, 8); g.fillRect(-15, 0, 30, 17);
        g.fillStyle = "#475569"; g.fillRect(-9, -1, 18, 4);
        g.fillStyle = "#1e293b"; g.fillRect(-13, 2, 26, 13);

        // Capacitor Recharge Bar on Hull
        const capW = Math.round(kfNum(pC,
          [0, 0.175, 0.280, 0.320, 0.451, 0.470, 0.520, 1],
          [10, 14, 18, 18, 18, 0, 0, 10]));
        const capCol = kfHex(pC,
          [0, 0.260, 0.280, 0.355, 0.395, 0.435, 0.470, 1],
          ["#38bdf8", "#38bdf8", "#5eead4", "#fbbf24", "#f97316", "#fef08a", "#ef4444", "#38bdf8"]);
        g.fillStyle = "#0f172a"; g.fillRect(-10, 5, 20, 4);
        if (capW > 0) {
          g.fillStyle = capCol;
          g.fillRect(-9, 6, capW, 2);
        }

        // Camera Gimbal Optic
        const opticCol = kfHex(pC,
          [0, 0.120, 0.220, 0.320, 0.355, 0.395, 0.435, 0.468, 0.472, 0.650, 0.850, 1],
          ["#475569", "#22d3ee", "#475569", "#22d3ee", "#fbbf24", "#f97316", "#fef08a", "#fef08a", "#334155", "#475569", "#22d3ee", "#475569"]);
        g.fillStyle = "#0f172a"; g.fillRect(-6, 11, 12, 7);
        g.fillStyle = opticCol; g.fillRect(-4, 12, 8, 5);
        g.restore();
      }

      // 8. Parked Patrol Jeep
      drawTruck(g, tSec);

      // 9. Advance & draw micro particles (campfire smoke & sparks, elephant splashes, runner dust)
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (emitParticles) {
          p.life += dtSec;
          if (p.kind === "splash") p.vy += 110 * dtSec;
          p.x += p.vx * dtSec;
          p.y += p.vy * dtSec;
        }
        if (p.life >= p.max) { particles.splice(i, 1); continue; }
        const a = 1 - p.life / p.max;
        if (p.kind === "smoke") g.fillStyle = `rgba(214, 226, 218, ${(a * 0.42).toFixed(2)})`;
        else if (p.kind === "ember") g.fillStyle = `rgba(254, 240, 138, ${a.toFixed(2)})`;
        else if (p.kind === "splash") g.fillStyle = `rgba(186, 230, 253, ${a.toFixed(2)})`;
        else g.fillStyle = `rgba(196, 172, 132, ${(a * 0.65).toFixed(2)})`;
        const sz = p.kind === "smoke" ? (p.life > 0.6 ? 6 : 4) : 3;
        g.fillRect(Math.round(p.x), Math.round(p.y), sz, sz);
      }

      // 10. Warm pixel fireflies & dusk motes
      [
        [340, 470, 0.9, 0], [480, 410, 1.1, 2], [760, 450, 0.8, 1],
        [950, 390, 1.2, 3], [235, 545, 1.0, 4], [615, 488, 0.75, 5]
      ].forEach(([fx, fy, sp, off]) => {
        const a = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * sp * 2 + off));
        g.fillStyle = `rgba(253, 230, 138, ${a.toFixed(2)})`;
        g.fillRect(
          Math.round(fx + Math.sin(tSec * sp + off) * 16),
          Math.round(fy + Math.cos(tSec * sp + off) * 14),
          4, 4
        );
      });
    }

    renderFrame(2.2, 0, homeCanvas, false);
    const loadingEl = document.getElementById("loading");
    const syncLoadingCanvas = () => {
      const ldCanvas = loadingEl && loadingEl.querySelector("canvas.scene-bg");
      if (ldCanvas) renderFrame(2.2, 0, ldCanvas, false);
    };
    syncLoadingCanvas();
    if (loadingEl) {
      new MutationObserver(() => { if (!loadingEl.hidden) syncLoadingCanvas(); })
        .observe(loadingEl, { attributes: true, attributeFilter: ["hidden"] });
    }

    if (reducedMotion) return;

    let lastNow = performance.now();
    function tick(now) {
      requestAnimationFrame(tick);
      if (document.hidden) { lastNow = now; return; }
      const homeVisible = !homeEl.hidden;
      const loadingVisible = loadingEl && !loadingEl.hidden;
      if (!homeVisible && !loadingVisible) { lastNow = now; return; }
      const dtSec = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const tSec = now / 1000;
      if (homeVisible) renderFrame(tSec, dtSec, homeCanvas, true);
      if (loadingVisible) renderFrame(tSec, 0, loadingEl.querySelector("canvas.scene-bg"), false);
    }
    requestAnimationFrame(tick);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHomeScene);
  } else {
    requestAnimationFrame(initHomeScene);
  }
})();