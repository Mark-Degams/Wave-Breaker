"use strict";

/* HOME SCREEN: 600x338 native pixel-art (scaled 2x to 1200x676) nocturnal reserve diorama.
   Poachers huddle around a hidden campfire in a forest clearing while dark silhouettes of
   reserve rangers search from behind tall forest trees with flashlights trying to find them. */
document.getElementById("home").innerHTML = `
    <canvas class="scene-bg" width="1200" height="676" aria-label="Animated pixel-art night reserve with a mountain watchtower, hovering patrol drone, poachers around a campfire, and ranger shadows searching from behind tall trees"></canvas>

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
    const OUT_W = 1200, OUT_H = 676;
    const PW = 600, PH = 338; // Crisp 2x pixel scale (600x338 -> 1200x676)
    const homeCanvas = homeEl.querySelector("canvas.scene-bg");
    if (!homeCanvas) return;

    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
    const lerp = (a, b, t) => a + (b - a) * t;
    const hash = (n) => {
      let x = Math.imul((n | 0) + 271, 1597334677);
      x = Math.imul(x ^ (x >>> 13), 1274126177);
      return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
    };

    /* 4x4 Bayer matrix for authentic pixel-art light falloff and dithered transitions */
    const BAYER4 = [
      [ 0 / 16,  8 / 16,  2 / 16, 10 / 16],
      [12 / 16,  4 / 16, 14 / 16,  6 / 16],
      [ 3 / 16, 11 / 16,  1 / 16,  9 / 16],
      [15 / 16,  7 / 16, 13 / 16,  5 / 16]
    ];
    const bayerHit = (x, y, amount) => amount > BAYER4[y & 3][x & 3];

    /* Offscreen pixel buffers */
    const pxBuf = document.createElement("canvas");
    pxBuf.width = PW;
    pxBuf.height = PH;
    const pctx = pxBuf.getContext("2d");

    const staticBuf = document.createElement("canvas");
    staticBuf.width = PW;
    staticBuf.height = PH;
    const sctx = staticBuf.getContext("2d");

    /* Midground tall trees & undergrowth standing IN FRONT of the patrolling rangers */
    const midTreesBuf = document.createElement("canvas");
    midTreesBuf.width = PW;
    midTreesBuf.height = PH;
    const mctx = midTreesBuf.getContext("2d");

    /* Extreme foreground framing trees & brush */
    const foreTreesBuf = document.createElement("canvas");
    foreTreesBuf.width = PW;
    foreTreesBuf.height = PH;
    const fctx = foreTreesBuf.getContext("2d");

    /* Left-side arched wooden footbridge over the foreground river */
    const bridgeBuf = document.createElement("canvas");
    bridgeBuf.width = PW;
    bridgeBuf.height = PH;
    const bctx = bridgeBuf.getContext("2d");

    const litLayer = document.createElement("canvas");
    litLayer.width = PW;
    litLayer.height = PH;
    const lctx = litLayer.getContext("2d");
    const beamImg = lctx.createImageData(PW, PH);

    /* =========================================================================
       1. STATIC MOONLIT FOREST & NIGHTSCAPE (600x338)
       ========================================================================= */
    const skyBands = [
      [0,   38, "#020509"],
      [38,  38, "#04080f"],
      [76,  36, "#060d15"],
      [112, 36, "#08121b"],
      [148, 36, "#0b1820"],
      [184, 34, "#0f2024"]
    ];
    skyBands.forEach(([y, h, col]) => {
      sctx.fillStyle = col;
      sctx.fillRect(0, y, PW, h);
    });
    for (let i = 0; i < skyBands.length - 1; i++) {
      const by = skyBands[i][0] + skyBands[i][1];
      for (let yOff = -2; yOff <= 1; yOff++) {
        const prob = (yOff + 2.5) / 4;
        for (let x = 0; x < PW; x++) {
          if (bayerHit(x, by + yOff, prob)) {
            sctx.fillStyle = skyBands[i + 1][2];
            sctx.fillRect(x, by + yOff, 1, 1);
          }
        }
      }
    }

    // Moonlit halo + shaded pixel crescent moon (upper-right sky)
    const moonX = 486, moonY = 58;
    for (let dy = -40; dy <= 40; dy++) {
      for (let dx = -40; dx <= 40; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 36 && bayerHit(moonX + dx, moonY + dy, (1 - d / 36) * 0.34)) {
          sctx.fillStyle = "rgba(148, 197, 232, 0.08)";
          sctx.fillRect(moonX + dx, moonY + dy, 1, 1);
        }
        if (d <= 14) {
          const cut = Math.hypot(dx - 5.4, dy + 2.6) <= 11.2;
          if (!cut) {
            const cr = hash((dx + 20) * 31 + (dy + 20) * 17);
            sctx.fillStyle = d > 11.8 ? "#93c5fd" : cr > 0.84 ? "#cbd5e1" : "#e2e8f0";
            sctx.fillRect(moonX + dx, moonY + dy, 1, 1);
          } else if (d <= 13.4) {
            sctx.fillStyle = "rgba(100, 116, 139, 0.11)";
            sctx.fillRect(moonX + dx, moonY + dy, 1, 1);
          }
        }
      }
    }

    // Distant moonlit mountain silhouettes
    const drawPixelRidge = (pts, darkCol, midCol, rimCol, snowCol, snowDepth) => {
      const yAt = (px) => {
        for (let i = 0; i < pts.length - 1; i++) {
          const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
          if (px >= x0 && px <= x1) {
            const t = x1 === x0 ? 0 : (px - x0) / (x1 - x0);
            return Math.round(y0 + (y1 - y0) * t);
          }
        }
        return pts[pts.length - 1][1];
      };
      for (let px = 0; px < PW; px++) {
        const py = yAt(px);
        sctx.fillStyle = darkCol;
        sctx.fillRect(px, py, 1, PH - py);
        const nextY = yAt(Math.min(PW - 1, px + 1));
        if (nextY >= py) {
          sctx.fillStyle = midCol;
          sctx.fillRect(px, py, 1, 10);
          sctx.fillStyle = rimCol;
          sctx.fillRect(px, py, 1, 2);
        }
      }
      if (snowDepth > 0) {
        pts.forEach(([px, py], idx) => {
          if (idx === 0 || idx === pts.length - 1) return;
          if (py <= pts[idx - 1][1] && py <= pts[idx + 1][1]) {
            for (let dy = 0; dy < snowDepth; dy++) {
              const span = Math.round(6 + dy * 1.45);
              const jag = Math.round(Math.sin(px * 0.35 + dy * 0.65) * 1.5);
              sctx.fillStyle = dy < snowDepth * 0.55 ? snowCol : rimCol;
              sctx.fillRect(px - (span >> 1) + jag, py + dy, span, 1);
            }
          }
        });
      }
    };

    drawPixelRidge([
      [0, 186], [54, 146], [108, 168], [176, 130], [244, 174],
      [310, 138], [376, 172], [446, 132], [512, 164], [568, 138], [600, 156]
    ], "#060c11", "#0c171f", "#172b35", "#6a879e", 11);

    // Mountain Watch Tower perched on the central snow-capped ridge peak (310, 138)
    (() => {
      const tx = 310, ty = 138;
      // Rocky foundation ledge anchored into the mountain peak
      sctx.fillStyle = "#081016";
      sctx.fillRect(tx - 11, ty - 1, 22, 5);
      sctx.fillStyle = "#162630";
      sctx.fillRect(tx - 10, ty - 1, 20, 2);
      sctx.fillStyle = "#486378";
      sctx.fillRect(tx - 8, ty - 1, 16, 1);

      // Angled timber/steel support stilts & X-bracing rising from ty-1 (137) to deck y=121
      const legSteps = 16;
      for (let i = 0; i <= legSteps; i++) {
        const y = ty - 1 - i;
        const inset = Math.round((i / legSteps) * 3);
        const lx = tx - 8 + inset;
        const rx = tx + 7 - inset;
        sctx.fillStyle = "#0a1116";
        sctx.fillRect(lx, y, 2, 1);
        sctx.fillRect(rx - 1, y, 2, 1);
        // Right moonlit rim on outer leg
        sctx.fillStyle = "#263f4d";
        sctx.fillRect(rx, y, 1, 1);
        // Cross-braces
        const bx1 = Math.round(lerp(lx + 1, rx - 1, i / legSteps));
        const bx2 = Math.round(lerp(rx - 1, lx + 1, i / legSteps));
        sctx.fillStyle = "#101b22";
        sctx.fillRect(bx1, y, 1, 1);
        sctx.fillRect(bx2, y, 1, 1);
      }
      // Mid-level horizontal landing tie beam
      sctx.fillStyle = "#15232b";
      sctx.fillRect(tx - 7, ty - 9, 14, 1);

      // Observation catwalk platform & guardrails (y=118..122)
      sctx.fillStyle = "#080e12";
      sctx.fillRect(tx - 9, ty - 17, 18, 2);
      sctx.fillStyle = "#243b47";
      sctx.fillRect(tx - 9, ty - 17, 18, 1);
      // Catwalk railing posts & top rail
      sctx.fillStyle = "#182933";
      sctx.fillRect(tx - 9, ty - 20, 18, 1);
      [-9, -5, 0, 5, 8].forEach((ox) => {
        sctx.fillRect(tx + ox, ty - 20, 1, 3);
      });

      // Enclosed ranger watch cabin (y=111..120, x=304..316)
      sctx.fillStyle = "#0a1217";
      sctx.fillRect(tx - 6, ty - 27, 12, 10);
      sctx.fillStyle = "#16252e";
      sctx.fillRect(tx - 5, ty - 26, 10, 8);
      // Moonlit right cabin wall edge
      sctx.fillStyle = "#2a4554";
      sctx.fillRect(tx + 5, ty - 26, 1, 8);

      // Overhanging pitched watchtower roof + subtle snow/moonlight cap
      sctx.fillStyle = "#070d11";
      sctx.fillRect(tx - 8, ty - 29, 16, 2);
      sctx.fillRect(tx - 6, ty - 31, 12, 2);
      sctx.fillRect(tx - 3, ty - 32, 6, 1);
      sctx.fillStyle = "#3c596b";
      sctx.fillRect(tx - 7, ty - 29, 14, 1);
      sctx.fillRect(tx - 5, ty - 31, 10, 1);
      sctx.fillStyle = "#6a879e";
      sctx.fillRect(tx - 2, ty - 32, 4, 1);

      // Radio antenna mast rising above roof peak (to y=100)
      sctx.fillStyle = "#223642";
      sctx.fillRect(tx, ty - 38, 1, 6);
      sctx.fillStyle = "#486378";
      sctx.fillRect(tx - 2, ty - 35, 5, 1);
    })();

    drawPixelRidge([
      [0, 206], [76, 170], [148, 194], [224, 164], [298, 196],
      [380, 170], [464, 192], [536, 166], [600, 186]
    ], "#050b0d", "#091417", "#112326", null, 0);

    // Subtle cold night mist above treeline
    for (let y = 186; y < 214; y++) {
      const a = 0.05 + ((y - 186) / 28) * 0.10;
      for (let x = 0; x < PW; x++) {
        if (bayerHit(x, y, a * 1.4)) {
          sctx.fillStyle = "rgba(110, 155, 165, 0.10)";
          sctx.fillRect(x, y, 1, 1);
        }
      }
    }

    /* Natural Tall Forest Pine Helper (sturdy bark trunk + organic asymmetric layered boughs) */
    function drawTallPine(g, bx, by, h, seed, pal) {
      const trunkVis = Math.max(16, Math.round(h * 0.27));
      const trunkW = h >= 120 ? 7 : h >= 90 ? 6 : h >= 60 ? 4 : 3;
      const canopyH = h - trunkVis;
      const canopyTop = by - h;
      const trunkTop = by - trunkVis - Math.round(canopyH * 0.35);

      // Ground root shadow + flared trunk base planted in soil
      g.fillStyle = "rgba(0,0,0,0.42)";
      g.fillRect(bx - trunkW, by - 1, trunkW * 2, 2);
      g.fillStyle = pal.trunkDark;
      g.fillRect(bx - (trunkW >> 1) - 1, by - 4, trunkW + 2, 4);
      g.fillRect(bx - (trunkW >> 1), trunkTop, trunkW, by - trunkTop);

      // Bark grain & moonlit right edge
      g.fillStyle = pal.trunkMid;
      g.fillRect(bx - (trunkW >> 1) + 1, trunkTop, Math.max(1, trunkW - 2), by - trunkTop);
      if (pal.trunkRim) {
        g.fillStyle = pal.trunkRim;
        g.fillRect(bx + (trunkW >> 1) - 1, by - trunkVis - 4, 1, trunkVis + 2);
      }
      // Subtle bark notches
      for (let y = by - trunkVis; y < by - 3; y += 6) {
        if (hash(seed + y) > 0.45) {
          g.fillStyle = pal.trunkDark;
          g.fillRect(bx - 1, y, 2, 2);
        }
      }

      // Organic layered evergreen boughs (wider, irregular silhouettes, not stiff triangles)
      const tierSize = h >= 100 ? 11 : 8;
      const maxSpan = Math.max(8, Math.round(h * 0.21));
      for (let row = 0; row <= canopyH + 4; row++) {
        const y = canopyTop + row;
        const t = row / (canopyH + 4);
        const tierIdx = Math.floor(row / tierSize);
        const inTier = (row % tierSize) / tierSize;
        const tierBias = 0.72 + hash(seed * 13 + tierIdx * 7) * 0.36;
        const tierFlare = inTier < 0.25 ? 0.56 : inTier > 0.78 ? 1.12 : lerp(0.68, 1.04, inTier);
        const baseHalf = Math.max(1, Math.round(Math.pow(t, 0.84) * maxSpan * tierFlare * tierBias));

        const jagL = Math.round((hash(seed + row * 3) - 0.35) * 2.4);
        const jagR = Math.round((hash(seed + row * 5 + 1) - 0.35) * 2.4);
        const lx = bx - baseHalf - Math.max(0, jagL);
        const rx = bx + baseHalf + Math.max(0, jagR);
        const span = rx - lx + 1;

        // Under-bough deep shadow
        g.fillStyle = pal.dark;
        g.fillRect(lx, y, span, 1);

        // Rich pine midtone needle mass
        if (span >= 4) {
          g.fillStyle = pal.mid;
          g.fillRect(lx + 1, y, Math.max(1, span - 2), 1);
        }

        // Upper-bough moonlit foliage cluster
        if (pal.light && span >= 6 && inTier < 0.52) {
          const lw = Math.max(2, Math.floor(span * 0.48));
          g.fillStyle = pal.light;
          g.fillRect(bx - Math.floor(lw * 0.25), y, lw, 1);
        }

        // Soft moonlit rim highlights on right tips
        if (pal.rim && (inTier < 0.42 || baseHalf <= 2)) {
          g.fillStyle = pal.rim;
          g.fillRect(rx - 1, y, 2, 1);
        }
      }

      // Couple of lower gnarled dead/shadowed stubs along exposed upper trunk
      if (h >= 95) {
        g.fillStyle = pal.trunkDark;
        const s1y = by - trunkVis + 4;
        g.fillRect(bx - (trunkW >> 1) - 4, s1y, 4, 1);
        g.fillRect(bx + (trunkW >> 1), s1y + 5, 4, 1);
      }
    }

    function drawFernCluster(g, fx, fy, darkCol, midCol, tipCol) {
      g.fillStyle = darkCol;
      g.fillRect(fx - 7, fy - 1, 15, 3);
      g.fillStyle = midCol;
      g.fillRect(fx - 6, fy - 4, 3, 4);
      g.fillRect(fx - 2, fy - 6, 4, 6);
      g.fillRect(fx + 3, fy - 4, 4, 4);
      if (tipCol) {
        g.fillStyle = tipCol;
        g.fillRect(fx - 5, fy - 5, 2, 1);
        g.fillRect(fx - 1, fy - 7, 2, 1);
        g.fillRect(fx + 4, fy - 5, 2, 1);
      }
    }

    // Far horizon silhouette pines across valley edge
    for (let tx = 4; tx < PW; tx += 12) {
      const h = 18 + Math.floor(hash(tx * 7) * 16);
      const y = 204 + Math.floor(Math.sin(tx * 0.035) * 4);
      drawTallPine(sctx, tx, y, h, tx, {
        trunkDark: "#040908", trunkMid: "#07100e", trunkRim: null,
        dark: "#050b0a", mid: "#081412", light: null, rim: null
      });
    }

    // Continuous deep-night forest floor (dark moody greens with clear contrast for shadow wildlife)
    const groundBands = [
      [202, 20, "#0b1710"],
      [222, 24, "#0e1d15"],
      [246, 30, "#0c1a13"],
      [276, 32, "#0a150f"],
      [308, 30, "#07100b"]
    ];
    groundBands.forEach(([y, h, col]) => {
      sctx.fillStyle = col;
      sctx.fillRect(0, y, PW, h);
    });
    for (let i = 0; i < groundBands.length - 1; i++) {
      const by = groundBands[i][0] + groundBands[i][1];
      for (let yOff = -2; yOff <= 1; yOff++) {
        for (let x = 0; x < PW; x++) {
          if (bayerHit(x, by + yOff, (yOff + 2.5) / 4)) {
            sctx.fillStyle = groundBands[i + 1][2];
            sctx.fillRect(x, by + yOff, 1, 1);
          }
        }
      }
    }

    // Subtle dark grass tufts & pine needle floor
    for (let i = 0; i < 780; i++) {
      const gx = Math.floor(hash(i * 5) * PW);
      const gy = 205 + Math.floor(hash(i * 5 + 1) * 129);
      if (i % 5 === 0) {
        sctx.fillStyle = "#14291b";
        sctx.fillRect(gx, gy, 1, 2);
        sctx.fillRect(gx + 2, gy + 1, 1, 1);
      } else {
        sctx.fillStyle = i % 2 === 0 ? "#102116" : "#060c08";
        sctx.fillRect(gx, gy, 2, 1);
      }
    }

    // Dirt clearing around the campfire (centered at campX=314, campY=266)
    const campX = 314, campY = 266;
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -92; dx <= 92; dx++) {
        const e = (dx * dx) / (92 * 92) + (dy * dy) / (25 * 25);
        if (e <= 1 && (e < 0.68 || bayerHit(campX + dx, campY + dy, 1 - e))) {
          const n = hash((campX + dx) * 19 + (campY + dy) * 37);
          sctx.fillStyle = e < 0.42
            ? (n > 0.7 ? "#2a1e15" : "#201811")
            : (n > 0.7 ? "#181510" : "#12100c");
          sctx.fillRect(campX + dx, campY + dy, 1, 1);
        }
      }
    }

    // Continuous foreground river across the bottom edge
    function riverTopY(x) {
      return Math.round(305 + Math.sin(x * 0.017) * 3 + Math.cos(x * 0.036) * 1.5);
    }

    // Subtle damp forest footpath leading onto the far end of the left wooden bridge
    for (let dy = -12; dy <= 2; dy++) {
      const py = 303 + dy;
      const hw = Math.round(13 - Math.abs(dy) * 0.25);
      for (let dx = -hw; dx <= hw; dx++) {
        const n = hash((124 + dx) * 19 + py * 31);
        if (Math.abs(dx) < hw - 2 || n > 0.48) {
          sctx.fillStyle = n > 0.72 ? "#1b241d" : n > 0.35 ? "#131b17" : "#0e1512";
          sctx.fillRect(124 + dx, py, 1, 1);
        }
      }
    }

    for (let x = 0; x < PW; x++) {
      const ry = riverTopY(x);
      // Muddy/mossy upper riverbank edge
      sctx.fillStyle = "#122419";
      sctx.fillRect(x, ry - 3, 1, 2);
      sctx.fillStyle = "#1c3322";
      sctx.fillRect(x, ry - 1, 1, 1);

      for (let y = ry; y < PH; y++) {
        const d = y - ry;
        if (d === 0 && hash(x * 13) > 0.35) {
          sctx.fillStyle = "#214e64"; // broken shoreline rim glint
        } else if (d < 4 || (d < 7 && !bayerHit(x, y, (d - 3) / 4))) {
          sctx.fillStyle = "#102c3d";
        } else if (d < 15 || (d < 19 && !bayerHit(x, y, (d - 14) / 5))) {
          sctx.fillStyle = "#0a202e";
        } else {
          sctx.fillStyle = "#071520";
        }
        sctx.fillRect(x, y, 1, 1);
      }
    }

    // Smooth river stones & reeds along the upper bank
    [
      [74, 302, 10, 5], [176, 301, 11, 5], [244, 303, 13, 6],
      [372, 301, 12, 5], [434, 303, 10, 5], [538, 304, 12, 5]
    ].forEach(([rx, ry, rw, rh]) => {
      sctx.fillStyle = "#0d161a"; sctx.fillRect(rx, ry, rw, rh);
      sctx.fillStyle = "#1a2830"; sctx.fillRect(rx + 1, ry + 1, rw - 2, rh - 2);
      sctx.fillStyle = "#2c414d"; sctx.fillRect(rx + 2, ry + 1, Math.max(2, rw - 5), 1);
    });
    [54, 186, 232, 356, 518].forEach((rx) => {
      const ry = riverTopY(rx);
      sctx.fillStyle = "#0c1f14";
      sctx.fillRect(rx - 2, ry - 6, 1, 6);
      sctx.fillRect(rx, ry - 8, 1, 8);
      sctx.fillRect(rx + 2, ry - 5, 1, 5);
      sctx.fillStyle = "#183825";
      sctx.fillRect(rx, ry - 8, 1, 3);
    });

    // BACK-ROW TALL TREES (drawn onto staticBuf, BEHIND the grounded rangers)
    const backTreePal = {
      trunkDark: "#080f0d", trunkMid: "#121d1a", trunkRim: "#22383a",
      dark: "#060e0c", mid: "#0c1c17", light: "#132c24", rim: "#1f4440"
    };
    const deepBackTrees = [
      [20, 214, 122], [58, 210, 138], [98, 215, 128], [142, 212, 118],
      [182, 216, 108], [222, 214, 92],
      [256, 212, 74], [292, 210, 68], [332, 212, 72], [374, 214, 82],
      [414, 216, 100], [454, 214, 120], [496, 212, 136], [538, 210, 144], [582, 214, 126]
    ];
    deepBackTrees.forEach(([x, y, h], idx) => drawTallPine(sctx, x, y, h, idx + 11, backTreePal));

    // Back-wood undergrowth bushes & soft moonlit forest mist behind rangers for silhouette clarity
    [[74, 218], [116, 218], [164, 218], [442, 220], [494, 218], [546, 220]].forEach(([fx, fy]) => {
      drawFernCluster(sctx, fx, fy, "#06100a", "#0d2217", "#173826");
    });
    for (let y = 196; y < 236; y++) {
      const a = 0.08 * Math.sin(((y - 196) / 40) * Math.PI);
      for (let x = 0; x < PW; x++) {
        if (bayerHit(x, y, a * 1.8)) {
          sctx.fillStyle = "rgba(86, 146, 156, 0.14)";
          sctx.fillRect(x, y, 1, 1);
        }
      }
    }

    // MIDGROUND TALL TREES (drawn onto midTreesBuf AFTER rangers & beams so rangers & flashlights emerge from BEHIND them!)
    const midTreePal = {
      trunkDark: "#060b09", trunkMid: "#181613", trunkRim: "#294142",
      dark: "#040a08", mid: "#091713", light: "#0f261f", rim: "#1d403b"
    };
    const midFrontTrees = [
      [36, 246, 152], [82, 238, 138], [126, 244, 144], [170, 234, 124], [208, 234, 104],
      [446, 236, 114], [492, 244, 140], [536, 240, 148], [576, 248, 154]
    ];
    midFrontTrees.forEach(([x, y, h], idx) => drawTallPine(mctx, x, y, h, idx + 97, midTreePal));

    // Tree branch perch stub for the shadow owl on the x=126 tall pine
    mctx.fillStyle = "#0a1410";
    mctx.fillRect(128, 195, 11, 2);
    mctx.fillRect(131, 194, 6, 1);

    // Low forest saplings & ferns around the tall tree roots
    [
      [58, 244], [104, 240], [148, 242], [188, 238], [224, 238],
      [432, 240], [468, 242], [514, 244], [556, 246]
    ].forEach(([fx, fy]) => {
      drawFernCluster(mctx, fx, fy, "#050d08", "#0c2015", "#173624");
    });

    // FOREGROUND EXTREME-EDGE FRAMING PINES & BANK BRUSH (foreTreesBuf)
    const foreTreePal = {
      trunkDark: "#030605", trunkMid: "#090a09", trunkRim: "#152322",
      dark: "#020504", mid: "#040b08", light: "#07130f", rim: "#102320"
    };
    drawTallPine(fctx, 14, 298, 160, 301, foreTreePal);
    drawTallPine(fctx, 586, 300, 164, 302, foreTreePal);
    [[34, 296], [64, 298], [528, 300], [568, 302]].forEach(([fx, fy]) => {
      drawFernCluster(fctx, fx, fy, "#030805", "#07130c", "#0e2217");
    });

    // LEFT-SIDE PERSPECTIVE WOODEN BRIDGE blended into the moonlit night river & mossy banks
    (() => {
      const y0 = 301, y1 = 337;
      const spanInfo = (y) => {
        const t = clamp((y - y0) / (y1 - y0), 0, 1);
        const cx = lerp(124, 134, t);
        const hw = lerp(12, 27, t);
        return { t, lx: Math.round(cx - hw), rx: Math.round(cx + hw), cx: Math.round(cx) };
      };

      const drawSeg = (g, x0, yy0, x1, yy1, col) => {
        const steps = Math.max(1, Math.max(Math.abs(x1 - x0), Math.abs(yy1 - yy0)));
        g.fillStyle = col;
        for (let i = 0; i <= steps; i++) {
          const px = Math.round(lerp(x0, x1, i / steps));
          const py = Math.round(lerp(yy0, yy1, i / steps));
          g.fillRect(px, py, 1, 1);
        }
      };

      // Far-bank mossy stone & dark timber abutment blended into riverbank
      const topS = spanInfo(y0);
      bctx.fillStyle = "#0b1414";
      bctx.fillRect(topS.lx - 4, y0 - 2, (topS.rx - topS.lx) + 8, 4);
      bctx.fillStyle = "#162624";
      bctx.fillRect(topS.lx - 2, y0 - 1, (topS.rx - topS.lx) + 4, 2);
      bctx.fillStyle = "#183022";
      bctx.fillRect(topS.lx - 4, y0 - 2, 4, 2);
      bctx.fillRect(topS.rx + 1, y0 - 2, 4, 2);

      // Wet dark timber support pilings flanking the outer deck edges in the river water
      [0.24, 0.56, 0.84].forEach((pt) => {
        const py = Math.round(lerp(y0, y1, pt));
        const s = spanInfo(py);
        const drop = Math.round(lerp(7, 10, pt));
        [s.lx - 2, s.rx + 1].forEach((px) => {
          const bot = Math.min(PH - 1, py + drop);
          bctx.fillStyle = "#080f12";
          bctx.fillRect(px - 1, py, 4, bot - py);
          bctx.fillStyle = "#152021";
          bctx.fillRect(px, py, 2, Math.max(1, bot - py - 3));
          bctx.fillStyle = "#060e14";
          bctx.fillRect(px - 1, bot - 3, 4, 3); // dark wet waterline
          bctx.fillStyle = "#1f4a60";
          bctx.fillRect(px - 3, bot, 8, 1); // faint moonlit water ripple ring
        });
      });

      // Soft nocturnal cast shadow on the water flanking the bridge
      for (let y = y0 + 2; y <= y1; y++) {
        const s = spanInfo(y);
        bctx.fillStyle = "rgba(3, 8, 13, 0.54)";
        bctx.fillRect(s.lx - 4, y, 4, 1);
        bctx.fillRect(s.rx + 1, y, 5, 1);
      }

      // Perspective weathered nocturnal timber planks stepping wider toward the bottom edge
      let curY = y0;
      let plankIdx = 0;
      while (curY <= y1) {
        const t = (curY - y0) / (y1 - y0);
        const plankH = t < 0.35 ? 2 : t < 0.72 ? 3 : 4;
        const endY = Math.min(y1, curY + plankH - 1);
        const tone = plankIdx % 3 === 0 ? "#182120" : plankIdx % 3 === 1 ? "#131b1a" : "#1d2725";

        for (let y = curY; y <= endY; y++) {
          const s = spanInfo(y);
          // Outer shadowed timber curb beams
          bctx.fillStyle = "#0b1212";
          bctx.fillRect(s.lx - 1, y, 3, 1);
          bctx.fillRect(s.rx - 1, y, 3, 1);
          // Moonlit curb edge glint
          bctx.fillStyle = "#223336";
          bctx.fillRect(s.rx, y, 1, 1);

          // Inner weathered horizontal plank (cool moonlit upper edge, dark seam below)
          const innerW = (s.rx - s.lx) - 3;
          bctx.fillStyle = (y === endY && y < y1) ? "#090f0f" : (y === curY ? "#27383a" : tone);
          bctx.fillRect(s.lx + 2, y, innerW, 1);

          // Subtle damp night moss & wood grain speckles along outer plank edges
          if (y !== endY && hash(plankIdx * 41 + y * 13) > 0.62) {
            bctx.fillStyle = "#13291c";
            bctx.fillRect(s.lx + 2, y, 3, 1);
          }
          if (y !== endY && hash(plankIdx * 29 + y * 17) > 0.66) {
            bctx.fillStyle = "#13291c";
            bctx.fillRect(s.rx - 4, y, 3, 1);
          }
        }
        curY = endY + 1;
        plankIdx++;
      }

      // Opposite riverbank moss & dark stones where the bridge meets the bottom of the screen
      const botS = spanInfo(y1);
      bctx.fillStyle = "#08140e";
      bctx.fillRect(botS.lx - 11, PH - 4, 11, 4);
      bctx.fillRect(botS.rx + 1, PH - 4, 12, 4);
      bctx.fillStyle = "#12261a";
      bctx.fillRect(botS.lx - 8, PH - 5, 7, 2);
      bctx.fillRect(botS.rx + 2, PH - 5, 8, 2);
      bctx.fillStyle = "#1a3524";
      bctx.fillRect(botS.lx - 5, PH - 5, 3, 1);
      bctx.fillRect(botS.rx + 3, PH - 5, 4, 1);

      // Perspective nocturnal timber handrail posts & moonlit rails along both sides
      const postTs = [0.04, 0.36, 0.68, 0.96];
      const leftPosts = [];
      const rightPosts = [];
      postTs.forEach((pt) => {
        const py = Math.round(lerp(y0, y1, pt));
        const s = spanInfo(py);
        const ph = Math.round(lerp(7, 14, pt));
        const pw = pt > 0.6 ? 3 : 2;
        leftPosts.push({ x: s.lx, y: py, top: py - ph, mid: py - Math.round(ph * 0.52), pw });
        rightPosts.push({ x: s.rx, y: py, top: py - ph, mid: py - Math.round(ph * 0.52), pw });
      });

      [leftPosts, rightPosts].forEach((posts) => {
        for (let i = 0; i < posts.length - 1; i++) {
          const a = posts[i], b = posts[i + 1];
          // Mid timber rail
          drawSeg(bctx, a.x, a.mid, b.x, b.mid, "#131c1b");
          // Top handrail + cool moonlit edge highlight
          drawSeg(bctx, a.x, a.top + 1, b.x, b.top + 1, "#1c2a2b");
          drawSeg(bctx, a.x, a.top, b.x, b.top, "#334d54");
        }
        posts.forEach((p) => {
          bctx.fillStyle = "#0a1010";
          bctx.fillRect(p.x - 1, p.top, p.pw + 1, p.y - p.top + 1);
          bctx.fillStyle = "#1a2626";
          bctx.fillRect(p.x, p.top + 1, p.pw - 1, p.y - p.top);
          // Cool moonlit post cap
          bctx.fillStyle = "#3a565e";
          bctx.fillRect(p.x - 1, p.top, p.pw + 1, 1);
          // Damp moss touch at base of post
          bctx.fillStyle = "#142b1d";
          bctx.fillRect(p.x - 1, p.y - 1, p.pw, 2);
        });
      });
    })();

    // Camp props (drawn onto staticBuf in the open clearing y = 224..274)
    // Olive-drab poacher A-frame tent (back-right of clearing: x: 368..426, y: 216..254)
    [
      [386, 216, 24, 4, "#0f170c"],
      [380, 220, 36, 5, "#0f170c"],
      [373, 225, 50, 9, "#0d140a"],
      [368, 234, 60, 20, "#0b1109"],
      [388, 218, 20, 4, "#273319"],
      [382, 222, 26, 5, "#212b15"],
      [375, 226, 33, 9, "#1c2512"],
      [370, 235, 38, 17, "#171f0f"],
      [408, 222, 7, 5,  "#11180b"],
      [408, 227, 13, 9, "#0e1409"],
      [408, 236, 18, 16, "#0b1007"],
      [410, 235, 11, 17, "#060907"],
      [412, 240, 6, 11, "rgba(217, 119, 6, 0.22)"],
      [396, 213, 3, 4, "#4f3622"],
      [362, 250, 2, 4, "#42301f"],
      [430, 250, 2, 4, "#42301f"]
    ].forEach(([x, y, w, h, col]) => { sctx.fillStyle = col; sctx.fillRect(x, y, w, h); });
    sctx.fillStyle = "#5c4a26"; sctx.fillRect(370, 235, 2, 17); sctx.fillRect(375, 226, 2, 9);

    // Campfire stone ring, ember pit & charred logs (campX = 314, campY = 266)
    [
      [-14, 2, 5, 3, "#334155"], [-9, 4, 6, 3, "#475569"], [-2, 5, 6, 3, "#334155"],
      [5, 4, 6, 3, "#475569"],   [10, 2, 5, 3, "#334155"], [-11, -2, 4, 3, "#1e293b"],
      [8, -2, 4, 3, "#1e293b"]
    ].forEach(([dx, dy, w, h, col]) => {
      sctx.fillStyle = col;
      sctx.fillRect(campX + dx, campY + dy, w, h);
    });
    sctx.fillStyle = "#7f1d1d"; sctx.fillRect(campX - 8, campY, 16, 4);
    sctx.fillStyle = "#3b2314"; sctx.fillRect(campX - 10, campY - 1, 20, 4);
    sctx.fillStyle = "#5b371e"; sctx.fillRect(campX - 7, campY - 3, 14, 3);

    // Distant perimeter boulder & clearing ferns (non-cover background props)
    sctx.fillStyle = "#0f161a"; sctx.fillRect(176, 268, 19, 11);
    sctx.fillStyle = "#1b262c"; sctx.fillRect(177, 269, 17, 9);
    sctx.fillStyle = "#293840"; sctx.fillRect(178, 269, 13, 3);
    sctx.fillStyle = "#384b54"; sctx.fillRect(179, 269, 4, 1);

    [[148, 274], [198, 270], [414, 274], [462, 282]].forEach(([fx, fy]) => {
      drawFernCluster(sctx, fx, fy, "#050e09", "#0c1e14", "#153021");
    });

    /* Cover blocks drawn dynamically around poachers so they can sit ON or hide BEHIND them */
    function drawCoverProp(g, prop) {
      if (prop === "leftRock") {
        [
          [204, 258, 18, 11], [224, 266, 12, 8]
        ].forEach(([bx, by, bw, bh]) => {
          g.fillStyle = "#0f161a"; g.fillRect(bx, by, bw, bh);
          g.fillStyle = "#1b262c"; g.fillRect(bx + 1, by + 1, bw - 2, bh - 2);
          g.fillStyle = "#293840"; g.fillRect(bx + 2, by + 1, bw - 6, 3);
          g.fillStyle = "#384b54"; g.fillRect(bx + 3, by + 1, Math.max(3, bw >> 2), 1);
        });
      } else if (prop === "log") {
        g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(250, 263, 40, 3);
        g.fillStyle = "#2b1c11"; g.fillRect(252, 255, 36, 9);
        g.fillStyle = "#452f1d"; g.fillRect(253, 256, 34, 7);
        g.fillStyle = "#66472c"; g.fillRect(254, 256, 31, 2);
        g.fillStyle = "#855e3c"; g.fillRect(284, 257, 3, 6);
        g.fillStyle = "#1f4026"; g.fillRect(258, 256, 6, 2);
      } else if (prop === "crates") {
        g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(344, 266, 40, 3);
        g.fillStyle = "#1e2612"; g.fillRect(346, 250, 21, 17);
        g.fillStyle = "#37431f"; g.fillRect(347, 251, 19, 15);
        g.fillStyle = "#4d5c2a"; g.fillRect(347, 251, 19, 3);
        g.fillStyle = "#232c13"; g.fillRect(347, 258, 19, 3);
        g.fillStyle = "#0e1d2e"; g.fillRect(368, 255, 16, 12);
        g.fillStyle = "#18334f"; g.fillRect(369, 256, 14, 10);
        g.fillStyle = "#27517a"; g.fillRect(369, 256, 14, 2);
      } else if (prop === "rightRock") {
        g.fillStyle = "#0f161a"; g.fillRect(428, 258, 18, 12);
        g.fillStyle = "#1b262c"; g.fillRect(429, 259, 16, 10);
        g.fillStyle = "#293840"; g.fillRect(430, 259, 12, 3);
        g.fillStyle = "#384b54"; g.fillRect(431, 259, 4, 1);
      }
    }

    /* =========================================================================
       2. PIXEL CHARACTERS (Natural Poachers + Grounded Ranger Silhouettes)
       ========================================================================= */

    function drawCampPoacher(g, x, y, kind, dir, pose, alertMark, tSec) {
      g.save();
      const breathe = Math.floor(tSec * 2 + x * 0.1) % 2;
      g.translate(Math.round(x), Math.round(y));
      if (dir < 0) g.scale(-1, 1);

      // Soft ground contact shadow strictly beneath character (suppressed mid-jump)
      if (pose !== "jump") {
        g.fillStyle = "rgba(0,0,0,0.36)";
        g.fillRect(pose === "prone" ? -9 : -5, -1, pose === "prone" ? 17 : 10, 2);
      }

      if (pose === "prone") {
        // Lying flat horizontally behind nearest log or boulder
        if (kind === "hunter") {
          g.fillStyle = "#2b394a"; g.fillRect(-10, -3, 7, 3);
          g.fillStyle = "#3b2618"; g.fillRect(-11, -3, 2, 3);
          g.fillStyle = "#5e3e27"; g.fillRect(-4, -5, 8, 4);
          g.fillStyle = "#c96a22"; g.fillRect(2, -5, 2, 3);
          g.fillStyle = "#991b1b"; g.fillRect(3, -5, 2, 2);
          g.fillStyle = "#d9a06c"; g.fillRect(4, -5, 4, 3);
          g.fillStyle = "#334155"; g.fillRect(3, -7, 5, 2);
        } else {
          // Saboteur lying prone behind right boulder
          g.fillStyle = "#26303d"; g.fillRect(-10, -3, 7, 3);
          g.fillStyle = "#1c2229"; g.fillRect(-11, -3, 2, 3);
          g.fillStyle = "#384354"; g.fillRect(-4, -5, 8, 4);
          g.fillStyle = "#2c3645"; g.fillRect(-3, -6, 4, 2);
          g.fillStyle = "#2d3748"; g.fillRect(3, -6, 5, 4);
          g.fillStyle = "#ef4444"; g.fillRect(6, -5, 2, 1);
        }
      } else if (pose === "jump") {
        // Dynamic mid-air dive/leap toward nearest cover block
        const coatCol = kind === "scout" ? "#6d472b" : kind === "saboteur" ? "#384354" : "#5e3e27";
        const hatCol = kind === "scout" ? "#4e3b2a" : "#2d3748";
        g.fillStyle = "#2c3b4a"; g.fillRect(-7, -4, 5, 3); g.fillRect(-5, -2, 4, 2);
        g.fillStyle = coatCol; g.fillRect(-3, -9, 7, 6);
        g.fillStyle = "#dca674"; g.fillRect(4, -7, 3, 2); // reaching arm
        g.fillStyle = "#dca674"; g.fillRect(2, -12, 4, 3);
        g.fillStyle = hatCol; g.fillRect(0, -14, 7, 2);
        if (kind === "saboteur") {
          g.fillStyle = "#ef4444"; g.fillRect(5, -11, 2, 1);
        }
      } else if (pose === "crouch") {
        // Tight low crouch tucked behind boulder or supply crate
        if (kind === "scout") {
          g.fillStyle = "#2c3b4a"; g.fillRect(-4, -4, 7, 4);
          g.fillStyle = "#3b271a"; g.fillRect(-4, -2, 3, 2); g.fillRect(1, -2, 3, 2);
          g.fillStyle = "#6d472b"; g.fillRect(-4, -9, 8, 6);
          g.fillStyle = "#c96a22"; g.fillRect(3, -8, 1, 4);
          g.fillStyle = "#dca674"; g.fillRect(-2, -12, 5, 3);
          g.fillStyle = "#4e3b2a"; g.fillRect(-6, -13, 12, 2);
          g.fillStyle = "#695039"; g.fillRect(-4, -15, 8, 2);
        } else if (kind === "porter") {
          g.fillStyle = "#2e3c4c"; g.fillRect(-4, -4, 8, 4);
          g.fillStyle = "#3d5233"; g.fillRect(-5, -10, 10, 7);
          g.fillStyle = "#546e46"; g.fillRect(-3, -9, 6, 4);
          g.fillStyle = "#dca674"; g.fillRect(-2, -12, 5, 3);
          g.fillStyle = "#475569"; g.fillRect(-3, -15, 7, 3);
          g.fillStyle = "#38bdf8"; g.fillRect(2, -13, 2, 1);
        } else {
          g.fillStyle = "#26303d"; g.fillRect(-4, -4, 8, 4);
          g.fillStyle = "#384354"; g.fillRect(-4, -9, 8, 6);
          g.fillStyle = "#2d3748"; g.fillRect(-3, -13, 6, 4);
          g.fillStyle = "#ef4444"; g.fillRect(1, -12, 2, 2);
        }
      } else if (kind === "hunter") {
        // Seated naturally on the mossy log warming hands over the campfire
        const handBob = Math.round(Math.sin(tSec * 4.5) * 1);
        g.fillStyle = "#2b394a";
        g.fillRect(-4, -7, 7, 3);
        g.fillRect(1, -5, 3, 4);
        g.fillRect(-3, -4, 3, 3);
        g.fillStyle = "#3b2618";
        g.fillRect(1, -2, 4, 2);
        g.fillRect(-3, -2, 3, 2);
        g.fillStyle = "#5e3e27"; g.fillRect(-4, -13 + breathe, 7, 7);
        g.fillStyle = "#7a5132"; g.fillRect(-3, -12 + breathe, 4, 5);
        g.fillStyle = "#c96a22"; g.fillRect(2, -13 + breathe, 2, 6);
        g.fillStyle = "#6e482c"; g.fillRect(3, -12 + breathe, 3, 2);
        g.fillStyle = "#eab37c"; g.fillRect(5, -11 + handBob, 3, 2);
        g.fillStyle = "#fde68a"; g.fillRect(7, -11 + handBob, 1, 2);
        g.fillStyle = "#991b1b"; g.fillRect(-2, -14 + breathe, 5, 2);
        g.fillStyle = "#d9a06c"; g.fillRect(-2, -18 + breathe, 5, 4);
        g.fillStyle = "#f2c699"; g.fillRect(2, -17 + breathe, 1, 3);
        g.fillStyle = "#334155"; g.fillRect(-3, -20 + breathe, 6, 3);
        g.fillStyle = "#475569"; g.fillRect(-3, -18 + breathe, 6, 1);
      } else if (kind === "porter") {
        // Heavy armored porter resting beside the supply crate, facing fire (+x)
        g.fillStyle = "#2e3c4c";
        g.fillRect(-4, -7, 3, 6);
        g.fillRect(1, -7, 3, 6);
        g.fillStyle = "#261d17";
        g.fillRect(-4, -2, 4, 2);
        g.fillRect(1, -2, 4, 2);
        g.fillStyle = "#2f3d28"; g.fillRect(-6, -14 + breathe, 2, 7);
        g.fillStyle = "#5c432b"; g.fillRect(-6, -12 + breathe, 2, 1);
        g.fillStyle = "#3d5233"; g.fillRect(-4, -15 + breathe, 9, 9);
        g.fillStyle = "#546e46"; g.fillRect(-3, -14 + breathe, 6, 5);
        g.fillStyle = "#c2661d"; g.fillRect(4, -15 + breathe, 1, 8);
        g.fillStyle = "#455c39"; g.fillRect(4, -12 + breathe, 2, 4);
        g.fillStyle = "#dca674"; g.fillRect(4, -8 + breathe, 2, 2);
        g.fillStyle = "#dca674"; g.fillRect(-2, -18 + breathe, 5, 3);
        g.fillStyle = "#475569"; g.fillRect(-3, -21 + breathe, 7, 4);
        g.fillStyle = "#64748b"; g.fillRect(-2, -21 + breathe, 4, 1);
        g.fillStyle = "#38bdf8"; g.fillRect(2, -19 + breathe, 2, 1);
      } else if (kind === "saboteur") {
        // Crouched near radio crate, facing fire (+x)
        const h = 15;
        g.fillStyle = "#26303d";
        g.fillRect(-4, -5, 3, 4);
        g.fillRect(1, -5, 4, 4);
        g.fillStyle = "#1c2229";
        g.fillRect(-4, -2, 4, 2);
        g.fillRect(1, -2, 4, 2);
        g.fillStyle = "#2c3645"; g.fillRect(-6, -h + 4, 2, 6);
        g.fillStyle = "#64748b"; g.fillRect(-6, -h - 1, 1, 5);
        g.fillStyle = "#384354"; g.fillRect(-4, -h + 4, 8, h - 8);
        g.fillStyle = "#c96a22"; g.fillRect(3, -h + 5, 1, h - 9);
        g.fillStyle = "#384354"; g.fillRect(3, -h + 7, 3, 2);
        g.fillStyle = "#d49b6a"; g.fillRect(5, -h + 7, 2, 2);
        g.fillStyle = "#2d3748"; g.fillRect(-3, -h, 6, 5);
        g.fillStyle = "#d49b6a"; g.fillRect(0, -h + 3, 3, 2);
        g.fillStyle = "#ef4444"; g.fillRect(1, -h + 1, 2, 2);
      } else if (kind === "scout") {
        // Standing perimeter lookout by boulder, facing fire (+x)
        const h = 19;
        g.fillStyle = "#2c3b4a";
        g.fillRect(-4, -6, 3, 5);
        g.fillRect(1, -6, 3, 5);
        g.fillStyle = "#3b271a";
        g.fillRect(-4, -2, 3, 2);
        g.fillRect(1, -2, 4, 2);
        g.fillStyle = "#435737"; g.fillRect(-4, -h + 6, 8, h - 11);
        g.fillStyle = "#6d472b"; g.fillRect(-3, -h + 6, 6, h - 12);
        g.fillStyle = "#c96a22"; g.fillRect(3, -h + 6, 1, h - 11);
        g.fillStyle = "#553a26"; g.fillRect(-5, -h + 7, 1, 4);
        g.fillRect(3, -h + 7, 2, 4);
        g.fillStyle = "#dca674"; g.fillRect(-2, -h + 2, 5, 4);
        g.fillStyle = "#f2c699"; g.fillRect(2, -h + 3, 1, 3);
        g.fillStyle = "#4e3b2a"; g.fillRect(-6, -h + 1, 12, 2);
        g.fillStyle = "#695039"; g.fillRect(-4, -h - 1, 8, 2);
      }

      g.restore();

      if (alertMark) {
        const markH = pose === "prone" ? 11 : pose === "crouch" ? 18 : 24;
        const ax = Math.round(x), ay = Math.round(y - markH);
        g.fillStyle = "#0b1411";
        g.fillRect(ax - 3, ay - 9, 7, 10);
        g.fillStyle = alertMark === "!" ? "#fbbf24" : "#bae6fd";
        if (alertMark === "!") {
          g.fillRect(ax, ay - 7, 1, 4);
          g.fillRect(ax, ay - 2, 1, 1);
        } else {
          g.fillRect(ax - 1, ay - 7, 3, 1);
          g.fillRect(ax + 1, ay - 6, 1, 2);
          g.fillRect(ax, ay - 4, 1, 1);
          g.fillRect(ax, ay - 2, 1, 1);
        }
      }
    }

    function getRangerTip(x, y, facing, walkPhase, crouch, aimRad) {
      const bob = walkPhase ? Math.abs(Math.sin(walkPhase)) * -1.0 : 0;
      const rx = Math.round(x), ry = Math.round(y + bob + (crouch ? 3 : 0));
      const shX = rx + facing * 3;
      const shY = ry - (crouch ? 13 : 16);
      const tx = Math.round(shX + Math.cos(aimRad) * 7);
      const ty = Math.round(shY + Math.sin(aimRad) * 7);
      return { rx, ry, shX, shY, tx, ty };
    }

    /* Grounded Dark Silhouette of a Reserve Ranger/Police searching from behind the trees */
    function drawRangerShadow(g, x, y, facing, walkPhase, crouch, aimRad, spottedCue) {
      const { rx, ry, shX, shY, tx, ty } = getRangerTip(x, y, facing, walkPhase, crouch, aimRad);
      const cOff = crouch ? 2 : 0;

      g.save();
      g.translate(rx, ry);
      if (facing < 0) g.scale(-1, 1);

      const legSwing = walkPhase ? Math.round(Math.sin(walkPhase) * 3) : 0;

      // Ground shadow under boots
      g.fillStyle = "rgba(0,0,0,0.42)";
      g.fillRect(-5, -1, 10, 2);

      // Deep dark ranger silhouette with separated legs
      g.fillStyle = "#060c0b";
      g.fillRect(-4 - legSwing, -8, 3, 8);
      g.fillRect(1 + legSwing, -8, 3, 8);
      // Flared ranger coat
      g.fillRect(-5, -18 + cOff, 10, 11 - cOff);
      g.fillRect(-4, -20 + cOff, 8, 3);
      // Head
      g.fillRect(-3, -24 + cOff, 6, 5);
      // Campaign Ranger hat
      g.fillRect(-7, -26 + cOff, 14, 2);
      g.fillRect(-4, -29 + cOff, 8, 3);
      g.fillRect(-2, -30 + cOff, 4, 1);

      // Cool moonlight rim edge so the silhouette reads cleanly against dark forest bark
      g.fillStyle = "#2b4f56";
      g.fillRect(-7, -26 + cOff, 14, 1);
      g.fillRect(-4, -29 + cOff, 3, 1);
      g.fillRect(-5, -18 + cOff, 1, 7);
      g.fillStyle = "#487c85";
      g.fillRect(-6, -26 + cOff, 3, 1);

      g.restore();

      // Articulated arm + flashlight pointing toward aimRad
      const steps = 7;
      g.fillStyle = "#081010";
      for (let i = 0; i <= steps; i++) {
        const px = Math.round(lerp(shX, tx, i / steps));
        const py = Math.round(lerp(shY, ty, i / steps));
        g.fillRect(px - 1, py - 1, 2, 2);
      }
      g.fillStyle = "#fef9c3";
      g.fillRect(tx, ty, 2, 2);

      if (spottedCue) {
        g.fillStyle = "#070e10";
        g.fillRect(rx - 3, ry - 40, 7, 10);
        g.fillStyle = "#5eead4";
        g.fillRect(rx - 1, ry - 38, 3, 1);
        g.fillRect(rx + 1, ry - 37, 1, 2);
        g.fillRect(rx, ry - 35, 1, 1);
        g.fillRect(rx, ry - 33, 1, 1);
      }
    }

    /* Nocturnal Wildlife Silhouettes (mostly deep shadow with faint moonlit edge & eyeshine) */
    function drawShadowStag(g, x, y, dir, tSec, alerted) {
      g.save();
      g.translate(Math.round(x), Math.round(y));
      if (dir < 0) g.scale(-1, 1);

      const graze = !alerted && Math.sin(tSec * 0.52) > 0.25;
      const headY = graze ? -12 : -18;
      const headX = graze ? 8 : 6;

      g.fillStyle = "rgba(0,0,0,0.4)";
      g.fillRect(-7, -1, 14, 2);

      // Pure shadow body & slender legs
      g.fillStyle = "#030606";
      g.fillRect(-5, -8, 1, 8);
      g.fillRect(-2, -8, 1, 7);
      g.fillRect(3, -8, 1, 8);
      g.fillRect(5, -8, 1, 7);
      g.fillRect(-6, -13, 13, 5);
      // Neck & head
      if (graze) {
        g.fillRect(5, -14, 4, 4);
        g.fillRect(7, -12, 5, 3);
      } else {
        g.fillRect(4, -18, 3, 6);
        g.fillRect(headX, headY, 5, 3);
        g.fillRect(headX + 4, headY + 1, 2, 1); // muzzle
      }
      // Ears & branching antlers
      g.fillRect(headX, headY - 2, 1, 2);
      g.fillRect(headX + 1, headY - 6, 1, 5);
      g.fillRect(headX - 1, headY - 5, 2, 1);
      g.fillRect(headX + 2, headY - 4, 2, 1);
      g.fillRect(headX + 2, headY - 7, 1, 2);
      // Tail
      g.fillRect(-7, -13, 1, 2);

      // Subtle cool moonlit hairline rim
      g.fillStyle = "#2b565e";
      g.fillRect(-6, -13, 11, 1);
      g.fillRect(headX + 1, headY - 6, 1, 1);
      if (!graze && Math.sin(tSec * 1.1) > -0.6) {
        g.fillStyle = alerted ? "#99f6e4" : "#5eead4";
        g.fillRect(headX + 3, headY + 1, 1, 1);
      }
      g.restore();
    }

    function drawShadowDoe(g, x, y, dir, tSec) {
      g.save();
      g.translate(Math.round(x), Math.round(y));
      if (dir < 0) g.scale(-1, 1);

      const earTwitch = Math.sin(tSec * 2.3) > 0.86 ? 1 : 0;
      g.fillStyle = "rgba(0,0,0,0.35)";
      g.fillRect(-5, -1, 10, 2);

      g.fillStyle = "#030606";
      g.fillRect(-4, -6, 1, 6);
      g.fillRect(-2, -6, 1, 5);
      g.fillRect(2, -6, 1, 6);
      g.fillRect(4, -6, 1, 5);
      g.fillRect(-5, -10, 10, 4);
      g.fillRect(3, -14, 2, 5);
      g.fillRect(4, -15, 4, 2);
      g.fillRect(3, -17 - earTwitch, 1, 2);

      g.fillStyle = "#284f57";
      g.fillRect(-5, -10, 8, 1);
      g.restore();
    }

    function drawShadowWolf(g, x, y, dir, walkPhase, tSec) {
      g.save();
      g.translate(Math.round(x), Math.round(y));
      if (dir < 0) g.scale(-1, 1);

      const stride = Math.round(Math.sin(walkPhase) * 1.5);
      g.fillStyle = "rgba(0,0,0,0.4)";
      g.fillRect(-6, -1, 12, 2);

      g.fillStyle = "#030606";
      // Stalking legs
      g.fillRect(-5 + stride, -4, 1, 4);
      g.fillRect(-2 - stride, -4, 1, 4);
      g.fillRect(2 - stride, -4, 1, 4);
      g.fillRect(4 + stride, -4, 1, 4);
      // Sleek crouched wolf/fox torso
      g.fillRect(-5, -8, 10, 4);
      g.fillRect(4, -9, 3, 4);
      // Pointed muzzle & alert ears
      g.fillRect(6, -9, 3, 2);
      g.fillRect(4, -11, 1, 2);
      g.fillRect(6, -11, 1, 2);
      // Bushy tail trailing low
      const tailBob = Math.round(Math.sin(tSec * 3.1) * 1);
      g.fillRect(-9, -7 + tailBob, 4, 2);
      g.fillRect(-10, -6 + tailBob, 2, 1);

      // Moonlit spine rim & amber eye glint
      g.fillStyle = "#284f57";
      g.fillRect(-5, -8, 9, 1);
      if (Math.sin(tSec * 1.4 + 0.5) > -0.7) {
        g.fillStyle = "#fbbf24";
        g.fillRect(6, -9, 1, 1);
      }
      g.restore();
    }

    function drawShadowOwl(g, x, y, tSec) {
      const rx = Math.round(x), ry = Math.round(y);
      g.fillStyle = "#030606";
      g.fillRect(rx - 3, ry - 7, 6, 7);
      g.fillRect(rx - 1, ry, 2, 2);
      g.fillRect(rx - 3, ry - 9, 2, 2);
      g.fillRect(rx + 1, ry - 9, 2, 2);
      g.fillStyle = "#2b565e";
      g.fillRect(rx - 2, ry - 7, 4, 1);
      const blink = Math.sin(tSec * 0.9) > 0.92;
      if (!blink) {
        g.fillStyle = "#fde68a";
        g.fillRect(rx - 2, ry - 6, 1, 1);
        g.fillRect(rx + 1, ry - 6, 1, 1);
      }
    }

    /* Hovering Recon Drone patrolling the upper midnight sky */
    function drawHoverDrone(g, x, y, vx, tSec) {
      const rx = Math.round(x), ry = Math.round(y);
      const tilt = vx > 0.35 ? 1 : vx < -0.35 ? -1 : 0;
      const spin = Math.floor(tSec * 28) % 3;

      g.save();
      g.translate(rx, ry);

      // Rear inner rotor arms & spinning blurs for depth
      g.fillStyle = "#111b27";
      g.fillRect(-5, -2 - (tilt > 0 ? 1 : 0), 3, 1);
      g.fillRect(2, -2 + (tilt < 0 ? 1 : 0), 3, 1);

      // Main left & right rotor outrigger arms
      const lArmY = -1 - tilt;
      const rArmY = -1 + tilt;
      g.fillStyle = "#0c141d";
      g.fillRect(-10, lArmY, 5, 2);
      g.fillRect(5, rArmY, 5, 2);
      g.fillStyle = "#334155";
      g.fillRect(-10, lArmY - 1, 2, 2); // left motor hub
      g.fillRect(8, rArmY - 1, 2, 2);   // right motor hub

      // Rapidly spinning pixel rotor blurs
      const bladeW = spin === 0 ? 7 : spin === 1 ? 5 : 9;
      const halfB = bladeW >> 1;
      g.fillStyle = "rgba(186, 230, 253, 0.55)";
      g.fillRect(-9 - halfB, lArmY - 2, bladeW, 1);
      g.fillRect(9 - halfB, rArmY - 2, bladeW, 1);
      g.fillStyle = "rgba(148, 163, 184, 0.36)";
      g.fillRect(-4 - (halfB >> 1), lArmY - 3, Math.max(3, bladeW - 2), 1);
      g.fillRect(4 - (halfB >> 1), rArmY - 3, Math.max(3, bladeW - 2), 1);

      // Sleek armored drone chassis & moonlit top trim
      g.fillStyle = "#080f18";
      g.fillRect(-6, -2, 12, 4);
      g.fillStyle = "#1e293b";
      g.fillRect(-5, -2, 10, 3);
      g.fillStyle = "#475569";
      g.fillRect(-4, -2, 8, 1);
      // Top GPS mast dome
      g.fillStyle = "#334155";
      g.fillRect(-1, -4, 2, 2);

      // Landing skids & underside optical gimbal pod
      g.fillStyle = "#0f172a";
      g.fillRect(-5, 2, 1, 2);
      g.fillRect(4, 2, 1, 2);
      g.fillRect(-2, 2, 4, 2);
      // Glowing cyan night-vision camera lens
      g.fillStyle = "#5eead4";
      g.fillRect(-1, 3, 2, 1);

      // Port (red) & starboard (green) navigation strobes + blinking belly beacon
      const navOn = Math.sin(tSec * 5.2) > -0.25;
      if (navOn) {
        g.fillStyle = "#ef4444";
        g.fillRect(-10, lArmY + 1, 1, 1);
        g.fillStyle = "#22c55e";
        g.fillRect(9, rArmY + 1, 1, 1);
      }
      if (Math.floor(tSec * 3.0) % 4 === 0) {
        g.fillStyle = "#bae6fd";
        g.fillRect(0, -4, 1, 1);
      }

      g.restore();
    }

    /* =========================================================================
       3. VOLUMETRIC BAYER-DITHERED FLASHLIGHT CONES & CAMPFIRE GLOW
       ========================================================================= */
    const particles = [];
    let accSmoke = 0, accEmber = 0;

    // Persistent cover-hiding state for each poacher around the campfire
    const hideState = {
      scout:    { t: 0, hold: 0, diving: false },
      hunter:   { t: 0, hold: 0, diving: false },
      porter:   { t: 0, hold: 0, diving: false },
      saboteur: { t: 0, hold: 0, diving: false }
    };
    function updateHideState(st, danger, dt) {
      if (danger) {
        st.hold = 1.4;
        if (st.t < 1) {
          st.diving = true;
          st.t = Math.min(1, st.t + (dt || 0.016) * 4.4);
        } else {
          st.diving = false;
        }
      } else {
        st.hold = Math.max(0, st.hold - (dt || 0));
        if (st.hold <= 0 && st.t > 0) {
          st.diving = false;
          st.t = Math.max(0, st.t - (dt || 0.016) * 1.35);
        }
      }
      return st.t;
    }

    const pointer = { active: false, x: 300, y: 240, lastMove: 0 };
    const droneState = {
      x: lerp(128, 412, 0.5 + 0.5 * Math.sin(2.4 * 0.24)),
      y: 72,
      vx: 0
    };
    function clientToPixel(e) {
      const rect = homeCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const scale = Math.max(rect.width / OUT_W, rect.height / OUT_H);
      const renW = OUT_W * scale, renH = OUT_H * scale;
      const offX = (rect.width - renW) * 0.5, offY = (rect.height - renH) * 0.5;
      const cx = (e.clientX - rect.left - offX) / scale;
      const cy = (e.clientY - rect.top - offY) / scale;
      pointer.x = clamp((cx / OUT_W) * PW, 0, PW);
      pointer.y = clamp((cy / OUT_H) * PH, 0, PH);
      pointer.active = true;
      pointer.lastMove = performance.now();
    }
    homeEl.addEventListener("mousemove", clientToPixel);
    homeEl.addEventListener("mouseleave", () => { pointer.active = false; });

    // Pre-bake 3 crisp Bayer-dithered campfire glow frames
    const glowFrames = [0.88, 0.96, 1.04].map((scale) => {
      const c = document.createElement("canvas");
      c.width = 188;
      c.height = 104;
      const g = c.getContext("2d");
      const glowR = 86 * scale;
      for (let dy = -62; dy <= 40; dy++) {
        for (let dx = -92; dx <= 92; dx++) {
          const d = Math.hypot(dx * 0.92, dy * 1.38);
          if (d > glowR) continue;
          const power = (1 - d / glowR) * 0.68;
          if (bayerHit(campX + dx, campY + dy, power)) {
            g.fillStyle = power > 0.42
              ? "rgba(253, 224, 71, 0.24)"
              : power > 0.22
              ? "rgba(249, 115, 22, 0.18)"
              : "rgba(217, 119, 6, 0.10)";
            g.fillRect(dx + 94, dy + 64, 1, 1);
          }
        }
      }
      return c;
    });

    function drawPixelFlashlightBeam(data, ox, oy, angle, length, spread, intensity, tint) {
      const cosA = Math.cos(angle), sinA = Math.sin(angle);
      const minX = clamp(Math.floor(Math.min(ox, ox + Math.cos(angle - spread) * length, ox + Math.cos(angle + spread) * length) - 2), 0, PW - 1);
      const maxX = clamp(Math.ceil(Math.max(ox, ox + Math.cos(angle - spread) * length, ox + Math.cos(angle + spread) * length) + 2), 0, PW - 1);
      const minY = clamp(Math.floor(Math.min(oy, oy + Math.sin(angle - spread) * length, oy + Math.sin(angle + spread) * length) - 2), 0, PH - 1);
      const maxY = clamp(Math.ceil(Math.max(oy, oy + Math.sin(angle - spread) * length, oy + Math.sin(angle + spread) * length) + 2), 0, PH - 1);

      for (let py = minY; py <= maxY; py++) {
        const dy = py - oy;
        const rowOff = py * PW;
        for (let px = minX; px <= maxX; px++) {
          const dx = px - ox;
          const dist = Math.hypot(dx, dy);
          if (dist < 3 || dist > length) continue;
          const dot = (dx / dist) * cosA + (dy / dist) * sinA;
          const ang = Math.acos(clamp(dot, -1, 1));
          if (ang > spread) continue;

          const radial = 1 - dist / length;
          const edge = 1 - ang / spread;
          const power = radial * Math.pow(edge, 0.72) * intensity;
          if (power <= 0.04) continue;

          if (bayerHit(px, py, power * 0.85)) {
            const idx = (rowOff + px) * 4;
            let r, gr, b, a;
            if (tint === "cyan") {
              if (power > 0.42) {
                r = 153; gr = 246; b = 228; a = 44;
              } else if (power > 0.20) {
                r = 94; gr = 234; b = 212; a = 30;
              } else {
                r = 45; gr = 212; b = 191; a = 18;
              }
            } else if (tint === "amber") {
              if (power > 0.36) {
                r = 254; gr = 240; b = 138; a = 36;
              } else if (power > 0.16) {
                r = 251; gr = 191; b = 36; a = 24;
              } else {
                r = 217; gr = 119; b = 6; a = 14;
              }
            } else {
              if (power > 0.54) {
                r = 254; gr = 249; b = 195; a = 54;
              } else if (power > 0.25) {
                r = 186; gr = 230; b = 253; a = 36;
              } else {
                r = 125; gr = 211; b = 252; a = 20;
              }
            }
            if (a > data[idx + 3]) {
              data[idx] = r;
              data[idx + 1] = gr;
              data[idx + 2] = b;
              data[idx + 3] = a;
            }
          }
        }
      }
    }

    function pointInBeam(px, py, ox, oy, angle, length, spread) {
      const dx = px - ox, dy = py - oy;
      const dist = Math.hypot(dx, dy);
      if (dist < 3 || dist > length) return false;
      const dot = (dx / dist) * Math.cos(angle) + (dy / dist) * Math.sin(angle);
      return Math.acos(clamp(dot, -1, 1)) <= spread;
    }

    /* =========================================================================
       4. FRAME RENDERER (60FPS PIXEL SCENE)
       ========================================================================= */
    function renderFrame(tSec, dtSec, targetCanvas, emitParticles) {
      if (!targetCanvas) return;

      pctx.imageSmoothingEnabled = false;
      pctx.drawImage(staticBuf, 0, 0);

      // 1. Twinkling pixel stars across darker midnight sky
      [
        [52, 22, 1.4], [122, 36, 2.0], [202, 16, 1.7], [268, 44, 2.3],
        [348, 24, 1.5], [414, 42, 1.9], [548, 28, 2.2], [86, 62, 1.3],
        [228, 68, 2.1], [382, 66, 1.6], [574, 72, 1.8], [312, 34, 1.2],
        [164, 52, 1.5], [292, 18, 1.9], [442, 20, 2.4], [520, 48, 1.6]
      ].forEach(([sx, sy, sp], idx) => {
        const tw = 0.18 + 0.72 * (0.5 + 0.5 * Math.sin(tSec * sp + idx * 1.7));
        pctx.fillStyle = `rgba(214, 236, 255, ${tw.toFixed(2)})`;
        pctx.fillRect(sx, sy, idx % 4 === 0 ? 2 : 1, 1);
      });

      // 2. Drifting faint night clouds & flitting shadow bats in the upper sky
      [
        { y: 38, w: 68, sp: 6.5, off: 60, a: 0.06 },
        { y: 64, w: 54, sp: 9.0, off: 320, a: 0.05 }
      ].forEach((c) => {
        const cx = Math.round(((tSec * c.sp + c.off) % (PW + 150)) - 90);
        pctx.fillStyle = `rgba(148, 197, 232, ${c.a})`;
        pctx.fillRect(cx, c.y, c.w, 4);
        pctx.fillRect(cx + 12, c.y - 3, c.w - 24, 3);
      });
      [
        { x0: 190, y0: 92, sp: 16, flap: 11, amp: 5 },
        { x0: 360, y0: 54, sp: -13, flap: 9, amp: 4 }
      ].forEach((b) => {
        const bx = Math.round(((b.x0 + tSec * b.sp) % PW + PW) % PW);
        const by = Math.round(b.y0 + Math.sin(tSec * 1.8 + b.x0) * b.amp);
        const up = Math.sin(tSec * b.flap) > 0;
        pctx.fillStyle = "#03070b";
        pctx.fillRect(bx, by, 2, 1);
        pctx.fillRect(bx - 2, up ? by - 1 : by + 1, 2, 1);
        pctx.fillRect(bx + 2, up ? by - 1 : by + 1, 2, 1);
      });

      // 3. Mountain Watch Tower warm cabin glow, lookout silhouette & blinking roof beacon (at 310, 138)
      const wtX = 310, wtY = 138;
      pctx.fillStyle = "rgba(251, 191, 36, 0.24)";
      pctx.fillRect(wtX - 5, wtY - 25, 10, 5);
      pctx.fillStyle = "#f59e0b";
      pctx.fillRect(wtX - 4, wtY - 24, 8, 3);
      pctx.fillStyle = "#fde68a";
      pctx.fillRect(wtX - 3, wtY - 24, 6, 2);
      // Tiny ranger lookout silhouette shifting inside the watch cabin window
      const wtShift = Math.sin(tSec * 0.55) > 0.3 ? 1 : -1;
      pctx.fillStyle = "#0a1217";
      pctx.fillRect(wtX + wtShift, wtY - 24, 2, 3);
      // Blinking red radio mast beacon at peak
      if (Math.floor(tSec * 1.6) % 3 === 0) {
        pctx.fillStyle = "rgba(239, 68, 68, 0.35)";
        pctx.fillRect(wtX - 1, wtY - 40, 3, 3);
        pctx.fillStyle = "#ef4444";
        pctx.fillRect(wtX, wtY - 39, 1, 2);
      }

      // 4. Foreground river animated water currents, campfire reflection, & moonlight shimmer
      for (let i = 0; i < 20; i++) {
        const rx = Math.round(((hash(i * 17) * PW + tSec * (8 + (i % 4) * 3)) % (PW + 24)) - 12);
        const ry = 309 + (i % 6) * 4 + (i % 2);
        const rw = 6 + (i % 4) * 3;
        pctx.fillStyle = (i % 3 === 0) ? "rgba(125, 198, 232, 0.20)" : "rgba(56, 118, 150, 0.24)";
        pctx.fillRect(rx, ry, rw, 1);
      }
      // Shimmering campfire glow reflected on the front river water
      for (let ry = 310; ry <= 333; ry += 3) {
        const sway = Math.round(Math.sin(tSec * 6.5 + ry * 0.7) * 3);
        const span = Math.max(4, 22 - Math.abs(ry - 319));
        pctx.fillStyle = (ry % 6 === 1) ? "rgba(253, 224, 71, 0.20)" : "rgba(249, 115, 22, 0.22)";
        pctx.fillRect(campX - (span >> 1) + sway, ry, span, 1);
      }
      // Shimmering crescent moon glint on the right river channel
      for (let ry = 309; ry <= 334; ry += 4) {
        const sway = Math.round(Math.cos(tSec * 3.8 + ry) * 2);
        const span = 8 + ((ry * 3) % 7);
        pctx.fillStyle = "rgba(186, 230, 253, 0.24)";
        pctx.fillRect(moonX - (span >> 1) + sway, ry, span, 1);
      }

      // 5. Compute Grounded Rangers patrolling & peering from behind the tall trees
      const now = performance.now();
      const usePointer = pointer.active && (now - pointer.lastMove) < 4000;

      // Ranger 1: Left-woods patrol grounded at y=228 behind tall pines (x=82, 126, 170)
      const r1WalkT = tSec * 0.42;
      const r1X = lerp(76, 144, 0.5 + 0.5 * Math.sin(r1WalkT));
      const r1Y = 228;
      const r1Facing = Math.cos(r1WalkT) >= 0 ? 1 : -1;
      const r1WalkPhase = Math.sin(r1WalkT) * 6;
      const r1Aim = 0.22 + Math.sin(tSec * 0.92) * 0.28;

      // Ranger 2: Back-left lookout tucked behind tall pine at x=170 (grounded y=222)
      const r2Peek = 0.5 + 0.5 * Math.sin(tSec * 0.68 + 1.1);
      const r2X = lerp(176, 196, r2Peek);
      const r2Y = 222;
      const r2Aim = 0.28 + Math.sin(tSec * 1.12 + 0.8) * 0.26;

      // Ranger 3: Back-right lookout peeking from behind tall pine at x=446 (grounded y=224)
      const r3Peek = 0.5 + 0.5 * Math.sin(tSec * 0.62 + 2.4);
      const r3X = lerp(448, 464, r3Peek);
      const r3Y = 224;
      const r3Aim = Math.PI - 0.24 + Math.sin(tSec * 0.96 + 2.0) * 0.24;

      // Ranger 4: Right-woods patrol grounded at y=230 behind tall pines (x=492, 536)
      const r4WalkT = tSec * 0.48 + 1.8;
      const r4X = lerp(496, 552, 0.5 + 0.5 * Math.sin(r4WalkT));
      const r4Y = 230;
      const r4Facing = Math.cos(r4WalkT) >= 0 ? 1 : -1;
      const r4WalkPhase = Math.sin(r4WalkT) * 5;
      const r4Aim = Math.PI - 0.16 + Math.sin(tSec * 0.85) * 0.24;

      // Hovering Drone: patrols the upper sky or smoothly follows the pointer arrow
      const dronePatrolLoop = tSec * 0.24;
      const droneTargetX = usePointer
        ? clamp(pointer.x, 24, PW - 24)
        : lerp(128, 412, 0.5 + 0.5 * Math.sin(dronePatrolLoop));
      const droneTargetY = usePointer
        ? clamp(pointer.y - 26, 26, 136)
        : 72;
      if (dtSec > 0) {
        const followRate = 1 - Math.exp(-dtSec * 4.2);
        const prevX = droneState.x;
        droneState.x = lerp(droneState.x, droneTargetX, followRate);
        droneState.y = lerp(droneState.y, droneTargetY, followRate);
        droneState.vx = clamp(((droneState.x - prevX) / Math.max(0.008, dtSec)) / 90, -1.2, 1.2);
      }
      const droneX = droneState.x;
      const droneY = droneState.y + Math.sin(tSec * 2.6) * 2.2 + Math.cos(tSec * 1.3) * 1.0;
      const droneVx = dtSec > 0 ? droneState.vx : Math.cos(dronePatrolLoop);
      let droneAim, droneBeamLen;
      if (usePointer) {
        const ddx = pointer.x - droneX;
        const ddy = Math.max(18, pointer.y - (droneY + 4));
        droneAim = Math.atan2(ddy, ddx);
        droneBeamLen = clamp(Math.hypot(ddx, ddy) + 28, 120, 245);
      } else {
        droneAim = Math.PI * 0.5 + Math.sin(tSec * 1.15) * 0.26 + clamp(-droneVx * 0.14, -0.16, 0.16);
        droneBeamLen = 148;
      }

      const t1 = getRangerTip(r1X, r1Y, r1Facing, r1WalkPhase, false, r1Aim);
      const t2 = getRangerTip(r2X, r2Y, 1, 0, true, r2Aim);
      const t3 = getRangerTip(r3X, r3Y, -1, 0, true, r3Aim);
      const t4 = getRangerTip(r4X, r4Y, r4Facing, r4WalkPhase, false, r4Aim);

      const beams = [
        { ox: t1.tx + 1, oy: t1.ty + 1, ang: r1Aim, len: 218, spr: 0.20, int: 0.92 },
        { ox: t2.tx + 1, oy: t2.ty + 1, ang: r2Aim, len: 168, spr: 0.18, int: 0.88 },
        { ox: t3.tx + 1, oy: t3.ty + 1, ang: r3Aim, len: 178, spr: 0.19, int: 0.90 },
        { ox: t4.tx + 1, oy: t4.ty + 1, ang: r4Aim, len: 214, spr: 0.17, int: 0.78 }
      ];
      const droneBeam = {
        ox: Math.round(droneX),
        oy: Math.round(droneY + 4),
        ang: droneAim,
        len: droneBeamLen,
        spr: 0.11,
        int: 0.56
      };
      const allSpotBeams = usePointer ? beams.concat([droneBeam]) : beams;

      const scoutLit = allSpotBeams.some(b => pointInBeam(236, 256, b.ox, b.oy, b.ang, b.len, b.spr + 0.02));
      const hunterLit = allSpotBeams.some(b => pointInBeam(270, 252, b.ox, b.oy, b.ang, b.len, b.spr + 0.02));
      const porterLit = allSpotBeams.some(b => pointInBeam(356, 252, b.ox, b.oy, b.ang, b.len, b.spr + 0.02));
      const sabLit = allSpotBeams.some(b => pointInBeam(392, 258, b.ox, b.oy, b.ang, b.len, b.spr + 0.02));
      const nearMiss = !scoutLit && allSpotBeams.some(b => pointInBeam(212, 256, b.ox, b.oy, b.ang, b.len, b.spr));

      const dtStep = emitParticles ? dtSec : 0;
      const sT = updateHideState(hideState.scout, scoutLit, dtStep);
      const hT = updateHideState(hideState.hunter, hunterLit, dtStep);
      const pT = updateHideState(hideState.porter, porterLit, dtStep);
      const bT = updateHideState(hideState.saboteur, sabLit, dtStep);

      // 6. Draw Grounded Ranger Shadows (BEHIND the tall midground trees)
      drawRangerShadow(pctx, r1X, r1Y, r1Facing, r1WalkPhase, false, r1Aim, hunterLit || scoutLit);
      drawRangerShadow(pctx, r2X, r2Y, 1, 0, true, r2Aim, nearMiss);
      drawRangerShadow(pctx, r3X, r3Y, -1, 0, true, r3Aim, sabLit || porterLit);
      drawRangerShadow(pctx, r4X, r4Y, r4Facing, r4WalkPhase, false, r4Aim, false);

      // 7. Render Flashlight Beams, Mountain Watchtower Spotlight, & Hovering Drone Scan Cone
      const towerAim = Math.PI * 0.5 + Math.sin(tSec * 0.42 + 0.6) * 0.68;

      beamImg.data.fill(0);
      for (const b of beams) {
        drawPixelFlashlightBeam(beamImg.data, b.ox, b.oy, b.ang, b.len, b.spr, b.int);
      }
      // Distant watchtower ridge spotlight sweep
      drawPixelFlashlightBeam(beamImg.data, wtX, wtY - 22, towerAim, 88, 0.10, 0.48, "amber");
      // Hovering drone downward night-vision scan cone
      drawPixelFlashlightBeam(beamImg.data, droneBeam.ox, droneBeam.oy, droneBeam.ang, droneBeam.len, droneBeam.spr, droneBeam.int, "cyan");

      lctx.putImageData(beamImg, 0, 0);
      pctx.save();
      pctx.globalCompositeOperation = "lighter";
      pctx.drawImage(litLayer, 0, 0);
      pctx.restore();

      // Draw Hovering Recon Drone in the upper sky (after additive beam so silhouette stays crisp)
      drawHoverDrone(pctx, droneX, droneY, droneVx, tSec);

      // 8. Draw Tall Midground Pines & Undergrowth IN FRONT of rangers & beam origins
      //    plus the Shadow Owl perched on the tall pine branch
      pctx.drawImage(midTreesBuf, 0, 0);
      drawShadowOwl(pctx, 134, 194, tSec);

      // 9. Campfire animated pixel glow across clearing (additive warmth)
      const glowIdx = Math.floor(tSec * 9) % glowFrames.length;
      pctx.save();
      pctx.globalCompositeOperation = "lighter";
      pctx.globalAlpha = 0.72;
      pctx.drawImage(glowFrames[glowIdx], campX - 94, campY - 64);
      pctx.restore();

      // 10. Draw Poachers + Nearest Cover Blocks (enemies jump, crouch, or lie prone behind cover!)
      const renderCampActor = (prop, hiddenBehind, drawActor) => {
        if (hiddenBehind) {
          drawActor();
          drawCoverProp(pctx, prop);
        } else {
          drawCoverProp(pctx, prop);
          drawActor();
        }
      };

      // Scout: jumps left onto & crouches low behind the left boulder
      const scoutX = lerp(236, 213, sT);
      const scoutArc = hideState.scout.diving && sT > 0.05 && sT < 0.85 ? Math.sin(sT * Math.PI) * 9 : 0;
      const scoutY = lerp(266, 264, sT) - scoutArc;
      const scoutPose = scoutArc > 2.2 ? "jump" : sT > 0.55 ? "crouch" : "idle";
      renderCampActor("leftRock", sT > 0.52, () => {
        drawCampPoacher(pctx, scoutX, scoutY, "scout", sT > 0.2 ? -1 : 1, scoutPose, scoutLit ? "!" : nearMiss ? "?" : null, tSec);
      });

      // Hunter: drops & lies flat prone behind the mossy log
      const hunterX = lerp(270, 268, hT);
      const hunterY = lerp(262, 259, hT);
      const hunterPose = hT > 0.45 ? "prone" : hT > 0.15 ? "crouch" : "idle";
      renderCampActor("log", hT > 0.4, () => {
        drawCampPoacher(pctx, hunterX, hunterY, "hunter", 1, hunterPose, hunterLit ? "!" : null, tSec);
      });

      // Porter: ducks into tight low crouch behind the olive supply crate
      const porterX = lerp(356, 356, pT);
      const porterY = lerp(263, 259, pT);
      const porterPose = pT > 0.35 ? "crouch" : "idle";
      renderCampActor("crates", pT > 0.4, () => {
        drawCampPoacher(pctx, porterX, porterY, "porter", -1, porterPose, porterLit ? "!" : null, tSec);
      });

      // Saboteur: leaps right & lies prone behind the right boulder
      const sabX = lerp(392, 437, bT);
      const sabArc = hideState.saboteur.diving && bT > 0.05 && bT < 0.85 ? Math.sin(bT * Math.PI) * 8 : 0;
      const sabY = lerp(267, 263, bT) - sabArc;
      const sabPose = sabArc > 2.2 ? "jump" : bT > 0.55 ? "prone" : bT > 0.25 ? "crouch" : "idle";
      renderCampActor("rightRock", bT > 0.52, () => {
        drawCampPoacher(pctx, sabX, sabY, "saboteur", bT > 0.2 ? 1 : -1, sabPose, sabLit ? "!" : null, tSec);
      });

      // Blinking amber-red radio indicator on poacher crate
      if (Math.floor(tSec * 2.5) % 2 === 0) {
        pctx.fillStyle = "#ef4444";
        pctx.fillRect(372, 254, 2, 2);
      }

      // 11. Animated Pixel Campfire Flames (crisp layered tongues)
      const f1 = Math.floor(tSec * 10) % 3;
      const f2 = Math.floor(tSec * 14 + 1) % 3;
      const f3 = Math.floor(tSec * 8 + 2) % 3;
      pctx.fillStyle = "#dc2626";
      pctx.fillRect(campX - 6, campY - 6 - f1, 13, 6 + f1);
      pctx.fillRect(campX - 5, campY - 10 - f2, 10, 5);
      pctx.fillRect(campX - 2 + (f1 - 1), campY - 15 - f3, 5, 5);
      pctx.fillRect(campX + (f2 - 1), campY - 18 - f1, 2, 3);
      pctx.fillStyle = "#f59e0b";
      pctx.fillRect(campX - 4, campY - 5 - f2, 9, 5 + f2);
      pctx.fillRect(campX - 3, campY - 9 - f1, 6, 4);
      pctx.fillRect(campX - 1, campY - 12 - f2, 3, 3);
      pctx.fillStyle = "#fef08a";
      pctx.fillRect(campX - 3, campY - 3 - (f1 % 2), 6, 3 + (f1 % 2));
      pctx.fillRect(campX - 2, campY - 6 - (f2 % 2), 4, 3);
      pctx.fillStyle = "#ffffff";
      pctx.fillRect(campX - 1, campY - 3, 2, 2);

      // Rising campfire smoke puffs & drifting embers
      if (emitParticles) {
        accSmoke += dtSec;
        accEmber += dtSec;
        if (accSmoke > 0.12) {
          accSmoke = 0;
          particles.push({
            kind: "smoke",
            x: campX + (Math.random() - 0.5) * 6,
            y: campY - 17,
            vx: 4 + Math.random() * 6,
            vy: -16 - Math.random() * 9,
            life: 0,
            max: 2.1
          });
        }
        if (accEmber > 0.08) {
          accEmber = 0;
          particles.push({
            kind: "ember",
            x: campX + (Math.random() - 0.5) * 9,
            y: campY - 9,
            vx: (Math.random() - 0.4) * 14,
            vy: -22 - Math.random() * 14,
            life: 0,
            max: 1.15
          });
        }
        if (particles.length > 110) particles.splice(0, particles.length - 110);
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (emitParticles) {
          p.life += dtSec;
          p.x += p.vx * dtSec;
          p.y += p.vy * dtSec;
          if (p.kind === "ember") p.vx += Math.sin(tSec * 7 + i) * 9 * dtSec;
        }
        if (p.life >= p.max) { particles.splice(i, 1); continue; }
        const a = 1 - p.life / p.max;
        if (p.kind === "smoke") {
          pctx.fillStyle = `rgba(148, 163, 184, ${(a * 0.26).toFixed(2)})`;
          const sz = p.life > 1.0 ? 4 : p.life > 0.45 ? 3 : 2;
          pctx.fillRect(Math.round(p.x), Math.round(p.y), sz, sz);
        } else {
          pctx.fillStyle = p.life < 0.45 ? `rgba(254, 240, 138, ${a.toFixed(2)})` : `rgba(249, 115, 22, ${a.toFixed(2)})`;
          pctx.fillRect(Math.round(p.x), Math.round(p.y), p.life < 0.35 ? 2 : 1, 1);
        }
      }

      // 12. Floating dust motes / fireflies (sparkle inside flashlight beams)
      [
        [142, 218, 0.9, 0], [218, 214, 1.1, 2], [422, 208, 0.8, 1],
        [496, 228, 1.2, 3], [286, 218, 0.7, 4], [366, 210, 1.0, 5],
        [182, 236, 0.95, 6], [448, 226, 0.85, 7]
      ].forEach(([fx, fy, sp, off]) => {
        const x = Math.round(fx + Math.sin(tSec * sp + off) * 7);
        const y = Math.round(fy + Math.cos(tSec * sp + off) * 5);
        const inBeam = beams.some(b => pointInBeam(x, y, b.ox, b.oy, b.ang, b.len, b.spr));
        const a = inBeam ? 0.88 : 0.24 + 0.35 * (0.5 + 0.5 * Math.sin(tSec * sp * 2 + off));
        pctx.fillStyle = inBeam ? `rgba(224, 242, 254, ${a.toFixed(2)})` : `rgba(253, 230, 138, ${a.toFixed(2)})`;
        pctx.fillRect(x, y, inBeam ? 2 : 1, 1);
      });

      // 13. Shadow wildlife along the grassy riverbank + left wooden bridge + foreground pines
      const stagAlert = beams.some(b => pointInBeam(458, 286, b.ox, b.oy, b.ang, b.len, b.spr));
      drawShadowStag(pctx, 458, 297, -1, tSec, stagAlert);
      drawShadowDoe(pctx, 488, 296, -1, tSec);

      const wolfWalk = tSec * 0.36;
      const wolfX = lerp(178, 218, 0.5 + 0.5 * Math.sin(wolfWalk));
      const wolfDir = Math.cos(wolfWalk) >= 0 ? 1 : -1;
      drawShadowWolf(pctx, wolfX, 296, wolfDir, wolfWalk * 7, tSec);

      // Draw left-side perspective wooden bridge approaching the opposite bank
      pctx.drawImage(bridgeBuf, 0, 0);

      pctx.drawImage(foreTreesBuf, 0, 0);
      if (Math.sin(tSec * 0.9) > -0.4) {
        pctx.fillStyle = "#2dd4bf";
        pctx.fillRect(28, 292, 2, 1); pctx.fillRect(33, 292, 2, 1);
      }
      if (Math.sin(tSec * 0.7 + 2.2) > -0.3) {
        pctx.fillStyle = "#fde68a";
        pctx.fillRect(566, 296, 2, 1); pctx.fillRect(571, 296, 2, 1);
      }

      // Upscale 600x338 buffer cleanly 2x onto the 1200x676 display canvas
      const g = targetCanvas.getContext("2d");
      g.imageSmoothingEnabled = false;
      g.drawImage(pxBuf, 0, 0, OUT_W, OUT_H);
    }

    renderFrame(2.4, 0, homeCanvas, false);
    const loadingEl = document.getElementById("loading");
    const syncLoadingCanvas = () => {
      const ldCanvas = loadingEl && loadingEl.querySelector("canvas.scene-bg");
      if (ldCanvas) renderFrame(2.4, 0, ldCanvas, false);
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