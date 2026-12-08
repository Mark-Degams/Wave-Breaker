"use strict";

/* HOME SCREEN: 600x338 native pixel-art (scaled 2x to 1200x676) nocturnal reserve diorama.
   Poachers huddle around a hidden campfire in a forest clearing while dark silhouettes of
   reserve rangers search from behind tall forest trees with flashlights trying to find them. */
document.getElementById("home").innerHTML = `
    <canvas class="scene-bg" width="1200" height="676" aria-label="Animated pixel-art wildlife reserve with mountain watchtower, hovering patrol drone, poachers around a campfire, and rangers patrolling behind the trees across daylight, sunset, night, and blood moon modes"></canvas>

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
                <span>Daylight</span>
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
                <span>Sunset</span>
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
                <span>Night</span>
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
  homeEl.classList.add("before-play", "day-mode");
  document.getElementById("playIntroBtn").onclick = (e) => {
    e.stopPropagation();
    homeEl.classList.remove("before-play");
  };
  let hasSceneInteractiveHit = () => false;
  homeEl.addEventListener("click", (e) => {
    if (homeEl.classList.contains("before-play")) return;
    if (e.target.closest(".difficulty-grid, .options-dock, .hero, .sector-meta, #playIntroBtn")) return;
    if (hasSceneInteractiveHit(e)) return;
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

    /* Offscreen pixel buffers */
    const pxBuf = document.createElement("canvas");
    pxBuf.width = PW;
    pxBuf.height = PH;
    const pctx = pxBuf.getContext("2d");

    const litLayer = document.createElement("canvas");
    litLayer.width = PW;
    litLayer.height = PH;
    const lctx = litLayer.getContext("2d");

    const ORBIT_CX = 308, ORBIT_CY = 212, ORBIT_R = 188;
    const DEG = Math.PI / 180;
    const REST_ANGLE = -60 * DEG;
    const SUNSET_ANGLE = -38 * DEG;
    const MOON_REST_ANGLE = -124 * DEG;
    const BLOOD_REST_ANGLE = -56 * DEG;
    const RISE_ANGLE = -148 * DEG;
    const SET_LEFT_ANGLE = -176 * DEG;
    const SET_ANGLE = 20 * DEG;
    const orbitPoint = (ang) => ({
      x: ORBIT_CX + Math.cos(ang) * ORBIT_R,
      y: ORBIT_CY + Math.sin(ang) * ORBIT_R
    });
    const hexRgbCache = {};
    const parseHex = (hex) => {
      if (hexRgbCache[hex]) return hexRgbCache[hex];
      const v = parseInt(hex.slice(1), 16);
      return (hexRgbCache[hex] = [(v >> 16) & 255, (v >> 8) & 255, v & 255]);
    };
    const mixHex = (cDay, cSun, cNight, w, cBlood) => {
      const cb = cBlood || cNight;
      const bW = w.blood || 0;
      if (w.day >= 0.99) return cDay;
      if (w.sunset >= 0.99) return cSun;
      if (w.night >= 0.99) return cNight;
      if (bW >= 0.99) return cb;
      const a = parseHex(cDay), b = parseHex(cSun), c = parseHex(cNight), d = parseHex(cb);
      const r = Math.round(a[0] * w.day + b[0] * w.sunset + c[0] * w.night + d[0] * bW);
      const g = Math.round(a[1] * w.day + b[1] * w.sunset + c[1] * w.night + d[1] * bW);
      const bl = Math.round(a[2] * w.day + b[2] * w.sunset + c[2] * w.night + d[2] * bW);
      return `rgb(${r},${g},${bl})`;
    };
    const campX = 314, campY = 266;
    const wtX = 310, wtY = 88;
    const riverTopY = (x) => Math.round(305 + Math.sin(x * 0.017) * 3 + Math.cos(x * 0.036) * 1.5);
    const isRiverWaterPoint = (px, py) => {
      if (py < riverTopY(px) || py > PH) return false;
      if (py >= 300) {
        const bt = clamp((py - 301) / 36, 0, 1);
        const bcx = lerp(124, 134, bt);
        const bhw = lerp(12, 27, bt) + 2;
        if (Math.abs(px - bcx) <= bhw) return false;
      }
      return true;
    };

    const drawPixelRidge = (g, pts, darkCol, midCol, rimCol, snowCol, snowDepth, snowShadeCol, opts) => {
      const cfg = opts || {};
      const cragAmp = cfg.cragAmp !== undefined ? cfg.cragAmp : 3.2;
      const seedOff = cfg.seed || 0;
      const drawCliffDetail = cfg.detail !== false;

      // Build organic craggy skyline interpolation between anchor points
      const skyY = new Int16Array(PW);
      const slopeSeg = new Float32Array(PW);
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[i + 1];
        const span = Math.max(1, x1 - x0);
        for (let px = Math.max(0, x0); px <= Math.min(PW - 1, x1); px++) {
          const t = (px - x0) / span;
          const base = y0 + (y1 - y0) * t;
          // Taper crag noise to 0 at anchor peaks/saddles so landmarks (watchtower, sunset saddle) stay exact
          const env = Math.sin(t * Math.PI);
          const n1 = Math.sin(px * 0.16 + i * 2.3 + seedOff) * 0.55;
          const n2 = Math.cos(px * 0.37 - i * 1.7 + seedOff * 2) * 0.30;
          const n3 = (hash(px * 7 + i * 31 + seedOff) - 0.5) * 0.45;
          skyY[px] = Math.round(base + env * cragAmp * (n1 + n2 + n3));
          slopeSeg[px] = y1 - y0;
        }
      }

      // Compute primary peak-to-valley spine ridges & rock strata per column
      const peakIndices = [];
      for (let i = 1; i < pts.length - 1; i++) {
        if (pts[i][1] <= pts[i - 1][1] && pts[i][1] <= pts[i + 1][1]) {
          peakIndices.push(pts[i]);
        }
      }

      for (let px = 0; px < PW; px++) {
        const py = skyY[px];
        const mh = PH - py;
        // Base shadow mountain mass
        g.fillStyle = darkCol;
        g.fillRect(px, py, 1, mh);

        const prevY = skyY[Math.max(0, px - 1)];
        const nextY = skyY[Math.min(PW - 1, px + 1)];
        const isLitSlope = nextY > py || (nextY === py && slopeSeg[px] > 0);
        const spurShift = Math.round(Math.sin(px * 0.08 + seedOff) * 4);

        // Find nearest peak to sculpt a diagonal ridge-spur shadow line down the face
        let nearestPeakDist = 999;
        let onLitSideOfSpur = isLitSlope;
        for (let pi = 0; pi < peakIndices.length; pi++) {
          const [pkX, pkY] = peakIndices[pi];
          const dx = px - pkX;
          if (Math.abs(dx) < Math.abs(nearestPeakDist)) {
            nearestPeakDist = dx;
            const spurCurve = Math.round(Math.sin(Math.abs(dx) * 0.12 + pi) * 3);
            onLitSideOfSpur = dx >= spurCurve;
          }
        }

        if (onLitSideOfSpur || isLitSlope) {
          // Sunlit / moonlit faceted granite flank with stepped cliff depth
          const faceDepth = drawCliffDetail
            ? Math.max(10, Math.round((snowDepth > 0 ? 34 : 20) + Math.sin(px * 0.14 + seedOff) * 9 + spurShift))
            : 14;
          g.fillStyle = midCol;
          g.fillRect(px, py, 1, Math.min(mh, faceDepth));

          // Secondary lower crag buttresses catching rim light down the face
          if (drawCliffDetail) {
            const ledgeY = py + Math.round(faceDepth * 0.62) + Math.round(Math.cos(px * 0.23 + seedOff) * 4);
            if (ledgeY < 205) {
              g.fillStyle = darkCol;
              g.fillRect(px, ledgeY, 1, 3);
              if (hash(px * 19 + seedOff) > 0.35) {
                g.fillStyle = midCol;
                g.fillRect(px, ledgeY + 3, 1, 7);
              }
            }
            // Diagonal rock strata cracks
            if (((px + py * 2) % 9 === 0) && faceDepth > 12) {
              g.fillStyle = darkCol;
              g.fillRect(px, py + 7 + (px % 7), 1, 2);
            }
          }

          // Crisp sunlit/moonlit crest rim
          g.fillStyle = rimCol;
          g.fillRect(px, py, 1, nextY > py + 1 ? 2 : 1);
        } else if (drawCliffDetail) {
          // Shaded cliff wall: chiseled rock facets, scree chutes, and faint bounced rim light
          if (((px * 3 + py) % 11 === 0) || ((px * 5 - py) % 17 === 0)) {
            const facetOff = 5 + ((px * 7) % 16);
            g.fillStyle = midCol;
            g.fillRect(px, py + facetOff, 1, 4 + (px % 4));
          }
          if (prevY < py - 1) {
            // Catch subtle crest edge highlight on jagged shadow crags
            g.fillStyle = midCol;
            g.fillRect(px, py, 1, 1);
          }
        }
      }

      // Wind-swept alpine snowfields & glacial couloir tongues on peaks
      if (snowDepth > 0) {
        const snowShade = snowShadeCol || rimCol;
        for (let pi = 0; pi < peakIndices.length; pi++) {
          const [pkX, pkY] = peakIndices[pi];
          const maxSpread = Math.round(snowDepth * 1.45);
          for (let dx = -maxSpread; dx <= maxSpread; dx++) {
            const px = pkX + dx;
            if (px < 0 || px >= PW) continue;
            const py = skyY[px];
            const dist = Math.abs(dx);
            // Only snow high on the upper alpine shoulders, not deep in valleys
            const elevDrop = py - pkY;
            const couloir = Math.max(0, Math.round(Math.sin(dx * 0.45 + pi * 1.9) * 4.5));
            const rawSnowH = snowDepth - elevDrop * 0.82 - dist * 0.36 + couloir;
            const snowH = Math.round(rawSnowH);
            if (snowH <= 0) continue;

            // Asymmetric windward/leeward split along rugged spur spine
            const spineX = Math.round(Math.sin(elevDrop * 0.25 + pi * 1.3) * 2.5);
            const isLitSnow = dx >= spineX;
            const jagEnd = py + snowH;

            for (let sy = py; sy < jagEnd && sy < 205; sy++) {
              const depthFrac = (sy - py) / Math.max(1, snowH);
              // Leave occasional bare rock crags poking through thin snow
              if (depthFrac > 0.55 && hash(px * 23 + sy * 11 + pi) > 0.78) continue;
              if (isLitSnow) {
                g.fillStyle = depthFrac < 0.76 ? snowCol : snowShade;
              } else {
                g.fillStyle = depthFrac < 0.70 ? snowShade : rimCol;
              }
              g.fillRect(px, sy, 1, 1);
            }
          }
        }
      }
      return skyY;
    };

    /* Multi-Species Woodland Tree Helpers (spruce, weeping cedar, oak, silver birch, old-growth ponderosa pine) */
    function drawBranchSeg(g, x0, y0, x1, y1, thick, col, rimCol) {
      const steps = Math.max(1, Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const w = Math.max(1, Math.round(lerp(thick, 1, t * 0.8)));
        const px = Math.round(lerp(x0, x1, t));
        const py = Math.round(lerp(y0, y1, t));
        g.fillStyle = col;
        g.fillRect(px - (w >> 1), py, w, 1);
        if (rimCol && w > 1 && t > 0.2 && t < 0.85) {
          g.fillStyle = rimCol;
          g.fillRect(px + (w >> 1), py, 1, 1);
        }
      }
    }

    function drawTaperedTrunk(g, bx, by, topY, baseW, topW, lean, pal, isBirch, seed) {
      const totalH = Math.max(2, by - topY);
      const darkCol = pal.trunkDark;
      const midCol = isBirch ? (pal.birchMid || pal.trunkMid) : pal.trunkMid;
      const rimCol = isBirch ? (pal.birchRim !== undefined ? pal.birchRim : pal.trunkRim) : pal.trunkRim;

      // Ground contact shadow + clean 2-step root flare
      g.fillStyle = "rgba(0,0,0,0.38)";
      g.fillRect(bx - baseW - 1, by - 1, baseW * 2 + 2, 2);
      if (baseW >= 3) {
        g.fillStyle = darkCol;
        g.fillRect(bx - (baseW >> 1) - 2, by - 1, baseW + 4, 2);
        g.fillRect(bx - (baseW >> 1) - 1, by - 3, baseW + 2, 2);
        g.fillStyle = midCol;
        g.fillRect(bx - (baseW >> 1), by - 2, Math.max(1, baseW - 1), 2);
      }

      for (let r = 0; r <= totalH; r++) {
        const t = r / totalH;
        const y = by - r;
        const sway = Math.sin(t * Math.PI * 0.85) * lean;
        const cx = Math.round(bx + sway);
        const w = Math.max(topW, Math.round(lerp(baseW, topW, Math.pow(t, 0.8))));
        const lx = cx - (w >> 1);

        g.fillStyle = darkCol;
        g.fillRect(lx, y, w, 1);

        if (w >= 2) {
          g.fillStyle = midCol;
          g.fillRect(lx + (w >= 4 ? 1 : 0), y, Math.max(1, w - (w >= 4 ? 2 : 1)), 1);
        }

        if (isBirch) {
          if (rimCol && w >= 2) {
            g.fillStyle = rimCol;
            g.fillRect(lx + w - 1, y, 1, 1);
          }
          if (r > 3 && r % 6 === 0 && hash(seed * 13 + r) > 0.3) {
            g.fillStyle = darkCol;
            const knotOff = (r + seed) % Math.max(1, w - 1);
            g.fillRect(lx + knotOff, y, Math.min(2, w - knotOff), 1);
          }
        } else {
          if (w >= 5 && r % 5 === 0) {
            g.fillStyle = darkCol;
            g.fillRect(lx + 1 + (seed % 2), y, 1, 2);
          }
          if (rimCol && w >= 2 && (r + seed) % 3 !== 0) {
            g.fillStyle = rimCol;
            g.fillRect(lx + w - 1, y, 1, 1);
          }
        }
      }
    }

    function drawFoliagePad(g, cx, cy, rx, ry, seed, pal, flatUnderside) {
      const rxi = Math.max(3, Math.round(rx));
      const ryi = Math.max(2, Math.round(ry));
      const maxDy = flatUnderside ? Math.max(1, Math.round(ryi * 0.45)) : ryi;

      // Clean 4-band pixel-art foliage cushion (solid dark edge, clean mid body, blocky upper-right light & crisp rim)
      for (let dy = -ryi; dy <= maxDy; dy++) {
        const normY = dy / ryi;
        const curve = Math.sqrt(Math.max(0, 1 - normY * normY));
        const lobe = Math.round(Math.sin(dy * 0.75 + seed) * 0.75);
        const half = Math.max(1, Math.round(rxi * curve) + lobe);
        const lx = Math.round(cx - half);
        const span = half * 2 + 1;
        const y = Math.round(cy + dy);

        g.fillStyle = pal.dark;
        g.fillRect(lx, y, span, 1);

        const isUnderside = flatUnderside ? dy >= maxDy - 1 : dy > Math.round(ryi * 0.45);
        if (!isUnderside && span > 2 && dy > -ryi) {
          g.fillStyle = pal.mid;
          g.fillRect(lx + 1, y, span - 2, 1);
        }

        if (pal.light && dy < Math.round(ryi * 0.1) && dy > -ryi && span >= 5) {
          const lightW = Math.max(2, Math.round(span * 0.46));
          const lightX = lx + span - lightW - 1;
          g.fillStyle = pal.light;
          g.fillRect(lightX, y, lightW, 1);

          if (pal.rim && dy <= -Math.round(ryi * 0.35) && lightW >= 3) {
            g.fillStyle = pal.rim;
            g.fillRect(lightX + 1, y, Math.max(1, lightW - 2), 1);
          }
        }
      }
    }

    /* Clean Retro Stepped Conifer Bough Tier */
    function drawConiferTier(g, bx, tierY, halfW, dropH, seed, pal, isCedar) {
      const hw = Math.max(2, Math.round(halfW));
      const h = Math.max(3, Math.round(dropH));

      // Dark underside shadow lip
      g.fillStyle = pal.dark;
      g.fillRect(bx - hw, tierY + Math.max(1, h - 2), hw * 2 + 1, 2);

      // Clean stepped triangle core
      for (let dy = 0; dy < h; dy++) {
        const t = dy / Math.max(1, h - 1);
        const wFactor = isCedar ? lerp(0.28, 1.04, Math.pow(t, 0.75)) : lerp(0.22, 1.0, t);
        const spanHalf = Math.max(1, Math.round(hw * wFactor));
        const y = tierY + dy;
        const lx = bx - spanHalf;
        const span = spanHalf * 2 + 1;

        g.fillStyle = dy >= h - 1 ? pal.dark : pal.mid;
        g.fillRect(lx, y, span, 1);

        if (pal.light && dy < Math.ceil(h * 0.62) && span >= 4) {
          const lw = Math.max(2, Math.round(span * 0.44));
          g.fillStyle = pal.light;
          g.fillRect(bx - (spanHalf > 3 ? 0 : 1), y, Math.min(lw, span - 1), 1);
        }
        if (pal.rim && dy < 2 && span >= 3) {
          g.fillStyle = pal.rim;
          g.fillRect(bx, y, Math.max(1, Math.round(spanHalf * 0.45)), 1);
        }
      }

      // 2-3 chunky drooping bough teeth along the bottom edge for silhouette character
      const teeth = hw >= 12 ? 3 : hw >= 6 ? 2 : 0;
      for (let ti = 0; ti < teeth; ti++) {
        const side = ti === 0 ? -1 : ti === 1 ? 1 : ((seed % 2 === 0) ? 0 : -1);
        const tx = bx + Math.round(side * hw * 0.58) + ((ti + seed) % 2);
        const td = isCedar ? 2 : 1;
        g.fillStyle = pal.dark;
        g.fillRect(tx - 1, tierY + h, 3, td);
        g.fillStyle = pal.mid;
        g.fillRect(tx, tierY + h - 1, 2, 1);
      }
    }

    function drawForestTree(g, bx, by, h, seed, pal, species = "spruce") {
      if (species === "oak") {
        // Broadleaf woodland oak: clean flared trunk, limbs & cohesive foliage puffs
        const forkY = by - Math.round(h * 0.38);
        const baseW = h >= 120 ? 7 : h >= 85 ? 5 : h >= 48 ? 4 : 2;
        const crownW = Math.max(8, Math.round(h * 0.25));
        const crownTop = by - h;
        const canopyH = forkY - crownTop;
        const lean = (seed % 2 === 0 ? 1 : -1) * (h >= 90 ? 2 : 1);

        drawTaperedTrunk(g, bx, by, forkY - 4, baseW, Math.max(2, baseW - 2), lean, pal, false, seed);

        const limbThick = h >= 85 ? 2 : 1;
        const lTipX = bx - Math.round(crownW * 0.58);
        const rTipX = bx + Math.round(crownW * 0.58);
        const limbY = forkY - Math.round(canopyH * 0.28);

        drawBranchSeg(g, bx - 1, forkY + 2, lTipX, limbY, limbThick, pal.trunkDark, null);
        drawBranchSeg(g, bx + 1, forkY + 2, rTipX, limbY - 1, limbThick, pal.trunkDark, pal.trunkRim);

        const midY = forkY - Math.round(canopyH * 0.36);
        const highY = crownTop + Math.round(canopyH * 0.28);
        const shadowPal = { dark: pal.dark, mid: pal.dark, light: pal.mid, rim: null };
        drawFoliagePad(g, bx, midY + 4, crownW * 0.72, canopyH * 0.24, seed * 11 + 3, shadowPal, false);

        const puffs = [
          [lTipX,                          midY + 1,  crownW * 0.48, canopyH * 0.24],
          [rTipX,                          midY,      crownW * 0.50, canopyH * 0.25],
          [bx - Math.round(crownW * 0.30), highY + 2, crownW * 0.50, canopyH * 0.26],
          [bx + Math.round(crownW * 0.32), highY + 1, crownW * 0.52, canopyH * 0.26],
          [bx,                             crownTop + Math.round(canopyH * 0.18), crownW * 0.54, canopyH * 0.24]
        ];
        puffs.forEach(([px, py, rx, ry], pi) => {
          drawFoliagePad(g, px, py, rx, ry, seed * 17 + pi * 29, pal, false);
        });
        return;
      }

      if (species === "birch") {
        // Slender silver birch with clean pale trunk & airy foliage puffs
        const baseW = h >= 120 ? 4 : h >= 80 ? 3 : 2;
        const lean = (hash(seed * 29) - 0.5) * (h >= 85 ? 7 : 3);
        const mainTopY = by - Math.round(h * 0.82);
        const twinDir = seed % 2 === 0 ? -1 : 1;

        if (h >= 95) {
          drawTaperedTrunk(g, bx + twinDir * 2, by, by - Math.round(h * 0.68), 2, 1, twinDir * 4.5, pal, true, seed + 51);
        }
        drawTaperedTrunk(g, bx, by, mainTopY, baseW, 1, lean, pal, true, seed);

        const cR = Math.max(4, Math.round(h * 0.11));
        const topCx = Math.round(bx + lean * 0.78);
        const sideTipX = bx + twinDir * Math.round(cR * 1.05);
        const sideTipY = by - Math.round(h * 0.71);

        if (h >= 60) {
          drawBranchSeg(g, bx, by - Math.round(h * 0.48), sideTipX, sideTipY, 1, pal.birchMid || pal.trunkMid, pal.birchRim);
        }

        const clusters = h >= 60
          ? [
              [topCx - twinDir * Math.round(cR * 0.58), by - Math.round(h * 0.72), cR * 0.76, cR * 0.62],
              [sideTipX, sideTipY, cR * 0.80, cR * 0.66],
              [topCx + twinDir * Math.round(cR * 0.22), by - Math.round(h * 0.82), cR * 0.88, cR * 0.72],
              [topCx - twinDir * Math.round(cR * 0.12), by - Math.round(h * 0.91), cR * 0.72, cR * 0.58]
            ]
          : [
              [topCx - Math.round(cR * 0.48), by - Math.round(h * 0.74), cR * 0.76, cR * 0.62],
              [topCx + Math.round(cR * 0.48), by - Math.round(h * 0.75), cR * 0.76, cR * 0.62],
              [topCx,                          by - Math.round(h * 0.89), cR * 0.84, cR * 0.68]
            ];
        clusters.forEach(([px, py, rx, ry], ci) => {
          drawFoliagePad(g, px, py, rx, ry, seed * 23 + ci * 19, pal, false);
        });
        return;
      }

      if (species === "ponderosa") {
        // Ponderosa pine: tall trunk, staggered limbs & clean flat-bottomed needle cushions
        const baseW = h >= 120 ? 6 : h >= 85 ? 5 : h >= 48 ? 3 : 2;
        const crownTopY = by - Math.round(h * 0.86);
        const dir = seed % 2 === 0 ? 1 : -1;
        const padW = Math.max(6, Math.round(h * 0.17));

        drawTaperedTrunk(g, bx, by, crownTopY, baseW, 1, dir * 2, pal, false, seed);

        const b1Y = by - Math.round(h * 0.51);
        const b2Y = by - Math.round(h * 0.65);
        const limbThick = h >= 90 ? 2 : 1;
        drawBranchSeg(g, bx, b1Y + 3, bx - dir * Math.round(padW * 0.82), b1Y, limbThick, pal.trunkDark, pal.trunkRim);
        drawBranchSeg(g, bx, b2Y + 3, bx + dir * Math.round(padW * 0.86), b2Y, limbThick, pal.trunkDark, pal.trunkRim);

        const pads = [
          [bx - dir * Math.round(padW * 0.86), b1Y - 1,                 padW * 0.74, Math.max(3, h * 0.064)],
          [bx + dir * Math.round(padW * 0.88), b2Y - 1,                 padW * 0.78, Math.max(3, h * 0.068)],
          [bx - dir * Math.round(padW * 0.44), by - Math.round(h * 0.77), padW * 0.74, Math.max(3, h * 0.066)],
          [bx + dir * Math.round(padW * 0.28), by - Math.round(h * 0.85), padW * 0.82, Math.max(3, h * 0.074)],
          [bx,                                 by - Math.round(h * 0.94), padW * 0.68, Math.max(3, h * 0.064)]
        ];
        pads.forEach(([px, py, rx, ry], pi) => {
          drawFoliagePad(g, px, py, rx, ry, seed * 13 + pi * 23, pal, true);
        });
        return;
      }

      // Conifers: Alpine Cedar & Forest Spruce with clean stepped needle bough tiers
      const isCedar = species === "cedar";
      const trunkVis = Math.max(8, Math.round(h * (isCedar ? 0.21 : 0.24)));
      const baseW = h >= 120 ? 6 : h >= 90 ? 5 : h >= 60 ? 4 : 2;
      const canopyH = h - trunkVis;
      const canopyTop = by - h;
      const trunkTop = canopyTop + Math.round(canopyH * 0.16);

      drawTaperedTrunk(g, bx, by, trunkTop, baseW, 1, 0, pal, false, seed);

      // Pointed spire tip
      g.fillStyle = pal.rim || pal.light || pal.mid;
      g.fillRect(bx, canopyTop, 1, 2);
      g.fillStyle = pal.light || pal.mid;
      g.fillRect(bx - 1, canopyTop + 2, 3, 2);

      const maxSpan = Math.max(7, Math.round(h * (isCedar ? 0.20 : 0.185)));
      const tierCount = Math.max(4, Math.round(canopyH / (h >= 100 ? 11 : 8)));
      for (let ti = tierCount - 1; ti >= 0; ti--) {
        const frac = (ti + 0.45) / tierCount;
        const tierY = Math.round(canopyTop + 3 + frac * (canopyH - 3));
        const widthBias = 0.88 + hash(seed * 17 + ti * 11) * 0.24;
        const halfW = Math.max(2, Math.round(Math.pow(frac, isCedar ? 0.78 : 0.86) * maxSpan * widthBias));
        const dropH = Math.max(3, Math.round((canopyH / tierCount) * (isCedar ? 1.38 : 1.25)));
        const shiftX = Math.round((hash(seed * 29 + ti * 7) - 0.5) * 1.4);
        drawConiferTier(g, bx + shiftX, tierY, halfW, dropH, seed * 19 + ti * 31, pal, isCedar);
      }
    }

    function drawFernCluster(g, fx, fy, darkCol, midCol, tipCol) {
      // Soft ground shadow + arched fanning fern fronds
      g.fillStyle = "rgba(0,0,0,0.28)";
      g.fillRect(fx - 8, fy + 1, 17, 1);
      g.fillStyle = darkCol;
      g.fillRect(fx - 7, fy - 1, 15, 2);
      g.fillRect(fx - 4, fy - 3, 9, 2);
      // Fanning fronds (outer droop left/right + tall arched center fronds)
      [
        [-7, -2, 3, 1], [-5, -4, 3, 2], [-3, -6, 3, 3],
        [0, -7, 2, 5],
        [2, -6, 3, 3], [4, -4, 3, 2], [5, -2, 3, 1]
      ].forEach(([dx, dy, w, h]) => {
        g.fillStyle = midCol;
        g.fillRect(fx + dx, fy + dy, w, h);
      });
      if (tipCol) {
        g.fillStyle = tipCol;
        g.fillRect(fx - 7, fy - 3, 2, 1);
        g.fillRect(fx - 4, fy - 6, 2, 1);
        g.fillRect(fx - 1, fy - 8, 2, 1);
        g.fillRect(fx + 3, fy - 6, 2, 1);
        g.fillRect(fx + 6, fy - 3, 2, 1);
      }
    }

    /* =========================================================================
       1. STATIC FOREST & SKY BUILDER (DAY / SUNSET / NIGHT / BLOOD MODES, 600x338)
       ========================================================================= */
    function buildSceneTheme(mode) {
      const isDay = mode === "day";
      const isSunset = mode === "sunset";
      const isBlood = mode === "blood";
      const pick = (d, s, n, b) => (isDay ? d : isSunset ? s : isBlood ? (b !== undefined ? b : n) : n);

      const skyBuf = document.createElement("canvas");
      skyBuf.width = PW;
      skyBuf.height = 218;
      const skyCtx = skyBuf.getContext("2d");

      const staticBuf = document.createElement("canvas");
      staticBuf.width = PW;
      staticBuf.height = PH;
      const sctx = staticBuf.getContext("2d");

      const midTreesBuf = document.createElement("canvas");
      midTreesBuf.width = PW;
      midTreesBuf.height = PH;
      const mctx = midTreesBuf.getContext("2d");

      const foreTreesBuf = document.createElement("canvas");
      foreTreesBuf.width = PW;
      foreTreesBuf.height = PH;
      const fctx = foreTreesBuf.getContext("2d");

      const bridgeBuf = document.createElement("canvas");
      bridgeBuf.width = PW;
      bridgeBuf.height = PH;
      const bctx = bridgeBuf.getContext("2d");

      // Sky gradient (alpine daylight vs fiery sunset vs midnight indigo vs crimson blood moon)
      const skyGrad = skyCtx.createLinearGradient(0, 0, 0, 218);
      if (isDay) {
        skyGrad.addColorStop(0.00, "#1d5eb8");
        skyGrad.addColorStop(0.24, "#3b87d4");
        skyGrad.addColorStop(0.50, "#75bfe8");
        skyGrad.addColorStop(0.74, "#bde6f5");
        skyGrad.addColorStop(0.90, "#f5e3ba");
        skyGrad.addColorStop(1.00, "#fdecc2");
      } else if (isSunset) {
        skyGrad.addColorStop(0.00, "#1b163b");
        skyGrad.addColorStop(0.22, "#3f2254");
        skyGrad.addColorStop(0.45, "#823154");
        skyGrad.addColorStop(0.68, "#c74e3d");
        skyGrad.addColorStop(0.86, "#ec8434");
        skyGrad.addColorStop(1.00, "#fcd168");
      } else if (isBlood) {
        skyGrad.addColorStop(0.00, "#040104");
        skyGrad.addColorStop(0.24, "#0d0208");
        skyGrad.addColorStop(0.50, "#1c040e");
        skyGrad.addColorStop(0.76, "#2e0715");
        skyGrad.addColorStop(0.92, "#420a1a");
        skyGrad.addColorStop(1.00, "#590e20");
      } else {
        skyGrad.addColorStop(0.00, "#020509");
        skyGrad.addColorStop(0.22, "#04080f");
        skyGrad.addColorStop(0.45, "#060d15");
        skyGrad.addColorStop(0.68, "#08121b");
        skyGrad.addColorStop(0.86, "#0b1820");
        skyGrad.addColorStop(1.00, "#0f2024");
      }
      skyCtx.fillStyle = skyGrad;
      skyCtx.fillRect(0, 0, PW, 218);

      if (isDay) {
        const dayBloom = skyCtx.createRadialGradient(402, 52, 10, 402, 52, 165);
        dayBloom.addColorStop(0.0, "rgba(255, 251, 224, 0.28)");
        dayBloom.addColorStop(0.5, "rgba(254, 243, 199, 0.10)");
        dayBloom.addColorStop(1.0, "rgba(254, 243, 199, 0)");
        skyCtx.fillStyle = dayBloom;
        skyCtx.fillRect(0, 0, PW, 218);
      } else if (isSunset) {
        const sunPassBloom = skyCtx.createRadialGradient(456, 102, 8, 456, 102, 175);
        sunPassBloom.addColorStop(0.0, "rgba(254, 240, 138, 0.44)");
        sunPassBloom.addColorStop(0.35, "rgba(251, 146, 60, 0.24)");
        sunPassBloom.addColorStop(0.75, "rgba(225, 29, 72, 0.08)");
        sunPassBloom.addColorStop(1.0, "rgba(225, 29, 72, 0)");
        skyCtx.fillStyle = sunPassBloom;
        skyCtx.fillRect(0, 0, PW, 218);
      } else if (isBlood) {
        const bloodBloom = skyCtx.createRadialGradient(413, 56, 8, 413, 56, 185);
        bloodBloom.addColorStop(0.0, "rgba(220, 38, 38, 0.40)");
        bloodBloom.addColorStop(0.38, "rgba(153, 27, 27, 0.22)");
        bloodBloom.addColorStop(0.76, "rgba(95, 12, 24, 0.08)");
        bloodBloom.addColorStop(1.0, "rgba(95, 12, 24, 0)");
        skyCtx.fillStyle = bloodBloom;
        skyCtx.fillRect(0, 0, PW, 218);
      }

      // 1. Far distant hazy alpine spire range (deep background scale, keeps Moon/Sun sightlines clear)
      drawPixelRidge(sctx, [
        [0, 120], [32, 92], [76, 110], [116, 72], [156, 102],
        [204, 114], [258, 66], [308, 96], [358, 72], [408, 108],
        [462, 118], [504, 82], [546, 98], [600, 86]
      ],
      pick("#476f94", "#3c2647", "#0b141c", "#160610"),
      pick("#6692ba", "#693b57", "#12212b", "#2a0b17"),
      pick("#9ac0e0", "#b86452", "#203847", "#5c1623"),
      pick("#eff6ff", "#fbd5bc", "#54728c", "#8f2c38"),
      10,
      pick("#bad6f0", "#c47d72", "#395266", "#591823"),
      { cragAmp: 2.2, seed: 11, detail: false });

      // Soft aerial perspective veil separating the far spire range from the main ridge
      const farPeakHaze = sctx.createLinearGradient(0, 56, 0, 165);
      if (isDay) {
        farPeakHaze.addColorStop(0.0, "rgba(189, 230, 245, 0.04)");
        farPeakHaze.addColorStop(0.65, "rgba(219, 239, 250, 0.24)");
        farPeakHaze.addColorStop(1.0, "rgba(235, 245, 252, 0.34)");
      } else if (isSunset) {
        farPeakHaze.addColorStop(0.0, "rgba(219, 105, 86, 0.04)");
        farPeakHaze.addColorStop(0.65, "rgba(219, 105, 86, 0.20)");
        farPeakHaze.addColorStop(1.0, "rgba(251, 146, 60, 0.28)");
      } else if (isBlood) {
        farPeakHaze.addColorStop(0.0, "rgba(127, 29, 29, 0.04)");
        farPeakHaze.addColorStop(0.65, "rgba(127, 29, 29, 0.16)");
        farPeakHaze.addColorStop(1.0, "rgba(153, 27, 27, 0.24)");
      } else {
        farPeakHaze.addColorStop(0.0, "rgba(24, 52, 68, 0.04)");
        farPeakHaze.addColorStop(0.65, "rgba(24, 52, 68, 0.18)");
        farPeakHaze.addColorStop(1.0, "rgba(30, 64, 78, 0.26)");
      }
      sctx.fillStyle = farPeakHaze;
      sctx.fillRect(0, 56, PW, 109);

      // 2. Main sculpted alpine snow-capped ridge (saddle at 468,118 cradles Sunset sun; peak at 310,88 holds watchtower)
      drawPixelRidge(sctx, [
        [0, 128], [52, 74], [108, 108], [174, 58], [244, 114],
        [310, 88], [376, 112], [428, 68], [468, 118], [524, 76], [568, 72], [600, 98]
      ],
      pick("#274461", "#241933", "#050b10", "#090205"),
      pick("#476f96", "#593550", "#0d1a24", "#1b060e"),
      pick("#84b0d6", "#d47550", "#223f4d", "#881e28"),
      pick("#ffffff", "#fde4c8", "#8cb0cc", "#c73c48"),
      21,
      pick("#c4ddf5", "#d98d78", "#506e8a", "#781d27"),
      { cragAmp: 3.6, seed: 37, detail: true });

      // Distant Mountain Watch Tower perched on the central snow-capped ridge peak (310, 88)
      (() => {
        const tx = wtX, ty = wtY;
        sctx.fillStyle = pick("#203240", "#1f1826", "#081016", "#14050a");
        sctx.fillRect(tx - 7, ty - 1, 14, 4);
        sctx.fillStyle = pick("#3b5466", "#3b2c3b", "#162630", "#2b0b14");
        sctx.fillRect(tx - 6, ty - 1, 12, 2);
        sctx.fillStyle = pick("#90aec2", "#9e6658", "#486378", "#7f1d27");
        sctx.fillRect(tx - 5, ty - 1, 10, 1);

        const legSteps = 10;
        for (let i = 0; i <= legSteps; i++) {
          const y = ty - 1 - i;
          const inset = Math.round((i / legSteps) * 2);
          const lx = tx - 5 + inset;
          const rx = tx + 4 - inset;
          sctx.fillStyle = pick("#243642", "#201724", "#0a1116", "#120408");
          sctx.fillRect(lx, y, 1, 1);
          sctx.fillRect(rx, y, 1, 1);
          sctx.fillStyle = pick("#5f7e8f", "#7a4d45", "#263f4d", "#5e1720");
          sctx.fillRect(rx, y, 1, 1);
          const bx1 = Math.round(lerp(lx + 1, rx - 1, i / legSteps));
          const bx2 = Math.round(lerp(rx - 1, lx + 1, i / legSteps));
          sctx.fillStyle = pick("#364d5c", "#342430", "#101b22", "#240911");
          sctx.fillRect(bx1, y, 1, 1);
          sctx.fillRect(bx2, y, 1, 1);
        }
        sctx.fillStyle = pick("#415a69", "#422d36", "#15232b", "#2e0c16");
        sctx.fillRect(tx - 4, ty - 6, 8, 1);

        sctx.fillStyle = pick("#22323d", "#1c1521", "#080e12", "#120408");
        sctx.fillRect(tx - 6, ty - 11, 12, 2);
        sctx.fillStyle = pick("#5c798a", "#855248", "#243b47", "#611722");
        sctx.fillRect(tx - 6, ty - 11, 12, 1);
        sctx.fillStyle = pick("#425d6b", "#4f343b", "#182933", "#380f18");
        sctx.fillRect(tx - 6, ty - 13, 12, 1);
        [-6, -3, 0, 3, 5].forEach((ox) => {
          sctx.fillRect(tx + ox, ty - 13, 1, 2);
        });

        sctx.fillStyle = pick("#283d4a", "#241b29", "#0a1217", "#14050a");
        sctx.fillRect(tx - 4, ty - 18, 8, 7);
        sctx.fillStyle = pick("#4a6778", "#47323d", "#16252e", "#2b0b14");
        sctx.fillRect(tx - 3, ty - 17, 6, 5);
        sctx.fillStyle = pick("#7da0b5", "#a86852", "#2a4554", "#701924");
        sctx.fillRect(tx + 3, ty - 17, 1, 5);
        if (isDay) {
          sctx.fillStyle = "#7dd3fc";
          sctx.fillRect(tx - 2, ty - 16, 4, 2);
          sctx.fillStyle = "#e0f2fe";
          sctx.fillRect(tx - 1, ty - 16, 2, 1);
        } else if (isSunset) {
          sctx.fillStyle = "#f97316";
          sctx.fillRect(tx - 2, ty - 16, 4, 2);
          sctx.fillStyle = "#fde68a";
          sctx.fillRect(tx - 1, ty - 16, 2, 1);
        }

        sctx.fillStyle = pick("#1e2d36", "#1a1320", "#070d11", "#100307");
        sctx.fillRect(tx - 5, ty - 19, 10, 1);
        sctx.fillRect(tx - 4, ty - 20, 8, 1);
        sctx.fillRect(tx - 2, ty - 21, 4, 1);
        sctx.fillStyle = pick("#7193a6", "#a8634d", "#3c596b", "#7f1d27");
        sctx.fillRect(tx - 4, ty - 19, 8, 1);
        sctx.fillRect(tx - 3, ty - 20, 6, 1);
        sctx.fillStyle = pick("#e2e8f0", "#fed7aa", "#6a879e", "#b93842");
        sctx.fillRect(tx - 1, ty - 21, 2, 1);

        sctx.fillStyle = pick("#567485", "#694549", "#223642", "#52141e");
        sctx.fillRect(tx, ty - 25, 1, 4);
        sctx.fillStyle = pick("#94b3c4", "#c98365", "#486378", "#8f2430");
        sctx.fillRect(tx - 1, ty - 23, 3, 1);
      })();

      // Soft valley chasm mist separating main alpine peaks from rocky forested foothills
      const chasmHaze = sctx.createLinearGradient(0, 104, 0, 178);
      if (isDay) {
        chasmHaze.addColorStop(0.0, "rgba(214, 238, 250, 0)");
        chasmHaze.addColorStop(0.55, "rgba(224, 242, 254, 0.16)");
        chasmHaze.addColorStop(1.0, "rgba(232, 246, 244, 0.24)");
      } else if (isSunset) {
        chasmHaze.addColorStop(0.0, "rgba(234, 88, 12, 0)");
        chasmHaze.addColorStop(0.55, "rgba(249, 115, 22, 0.14)");
        chasmHaze.addColorStop(1.0, "rgba(253, 186, 116, 0.18)");
      } else if (isBlood) {
        chasmHaze.addColorStop(0.0, "rgba(153, 27, 27, 0)");
        chasmHaze.addColorStop(0.55, "rgba(153, 27, 27, 0.13)");
        chasmHaze.addColorStop(1.0, "rgba(185, 28, 28, 0.18)");
      } else {
        chasmHaze.addColorStop(0.0, "rgba(38, 82, 96, 0)");
        chasmHaze.addColorStop(0.55, "rgba(56, 108, 122, 0.11)");
        chasmHaze.addColorStop(1.0, "rgba(74, 130, 142, 0.14)");
      }
      sctx.fillStyle = chasmHaze;
      sctx.fillRect(0, 104, PW, 74);

      // 3. Secondary rugged foothill ridge with scattered tiny distant alpine pines
      const footY = drawPixelRidge(sctx, [
        [0, 152], [74, 112], [148, 140], [224, 108], [298, 142],
        [380, 114], [464, 138], [536, 110], [600, 134]
      ],
      pick("#1c3c34", "#1b1827", "#050b0d", "#0b0408"),
      pick("#2e5e4b", "#392a36", "#0a161a", "#1c0a12"),
      pick("#4f8f6e", "#945248", "#162e32", "#541925"),
      null, 0, null,
      { cragAmp: 2.6, seed: 73, detail: true });

      const footPineCol = pick("#153028", "#151321", "#030709", "#070205");
      const footPineLit = pick("#275240", "#382834", "#081418", "#260912");
      for (let fx = 10; fx < PW - 10; fx += 9) {
        if (hash(fx * 19 + 5) < 0.28) continue;
        const fy = footY[fx];
        if (fy < 110 || fy > 152) continue;
        const ph = 5 + Math.floor(hash(fx * 11) * 6);
        sctx.fillStyle = footPineCol;
        for (let r = 0; r < ph; r++) {
          const hw = Math.floor((r / ph) * 2.4);
          sctx.fillRect(fx - hw, fy - ph + r + 1, hw * 2 + 1, 1);
        }
        sctx.fillStyle = footPineLit;
        sctx.fillRect(fx + 1, fy - ph + 2, 1, Math.max(1, ph - 3));
      }

      // Subtle valley mist above treeline
      const ridgeMist = sctx.createLinearGradient(0, 178, 0, 218);
      if (isDay) {
        ridgeMist.addColorStop(0.0, "rgba(224, 242, 254, 0)");
        ridgeMist.addColorStop(0.55, "rgba(232, 246, 252, 0.16)");
        ridgeMist.addColorStop(1.0, "rgba(244, 250, 238, 0.24)");
      } else if (isSunset) {
        ridgeMist.addColorStop(0.0, "rgba(251, 146, 60, 0)");
        ridgeMist.addColorStop(0.55, "rgba(251, 146, 60, 0.13)");
        ridgeMist.addColorStop(1.0, "rgba(253, 186, 116, 0.18)");
      } else if (isBlood) {
        ridgeMist.addColorStop(0.0, "rgba(220, 38, 38, 0)");
        ridgeMist.addColorStop(0.55, "rgba(185, 28, 28, 0.08)");
        ridgeMist.addColorStop(1.0, "rgba(185, 28, 28, 0.15)");
      } else {
        ridgeMist.addColorStop(0.0, "rgba(110, 165, 175, 0)");
        ridgeMist.addColorStop(0.55, "rgba(110, 165, 175, 0.045)");
        ridgeMist.addColorStop(1.0, "rgba(110, 165, 175, 0.09)");
      }
      sctx.fillStyle = ridgeMist;
      sctx.fillRect(0, 178, PW, 40);

      // Far horizon mixed woodland silhouettes across valley edge
      const horizonSpecies = ["spruce", "oak", "ponderosa", "cedar", "oak", "birch"];
      const horizonPal = isDay ? {
        trunkDark: "#152b21", trunkMid: "#1e3d2e", trunkRim: null,
        birchMid: "#627d8a", birchRim: null,
        dark: "#173628", mid: "#244d38", light: "#316346", rim: null
      } : isSunset ? {
        trunkDark: "#15121f", trunkMid: "#221a2b", trunkRim: null,
        birchMid: "#4d3847", birchRim: null,
        dark: "#161424", mid: "#261f30", light: "#422c38", rim: null
      } : isBlood ? {
        trunkDark: "#080306", trunkMid: "#10060a", trunkRim: null,
        birchMid: "#1b0b12", birchRim: null,
        dark: "#070306", mid: "#12060b", light: "#240b14", rim: null
      } : {
        trunkDark: "#020404", trunkMid: "#030707", trunkRim: null,
        birchMid: "#030707", birchRim: null,
        dark: "#020505", mid: "#040908", light: null, rim: null
      };
      for (let tx = 2, hi = 0; tx < PW; tx += 8, hi++) {
        const h = 22 + Math.floor(hash(tx * 7) * 20);
        const y = 205 + Math.floor(Math.sin(tx * 0.035) * 4);
        const kind = horizonSpecies[(hi + Math.floor(hash(tx * 3) * 3)) % horizonSpecies.length];
        drawForestTree(sctx, tx, y, h, tx, horizonPal, kind);
      }

      // Forest floor meadow
      const groundGrad = sctx.createLinearGradient(0, 202, 0, PH);
      if (isDay) {
        groundGrad.addColorStop(0.00, "#23542a");
        groundGrad.addColorStop(0.18, "#337338");
        groundGrad.addColorStop(0.42, "#2c6631");
        groundGrad.addColorStop(0.72, "#204d26");
        groundGrad.addColorStop(1.00, "#173a1e");
      } else if (isSunset) {
        groundGrad.addColorStop(0.00, "#1a2b1c");
        groundGrad.addColorStop(0.18, "#263b21");
        groundGrad.addColorStop(0.42, "#20331d");
        groundGrad.addColorStop(0.72, "#172617");
        groundGrad.addColorStop(1.00, "#101c11");
      } else if (isBlood) {
        groundGrad.addColorStop(0.00, "#170b0f");
        groundGrad.addColorStop(0.18, "#1f0e13");
        groundGrad.addColorStop(0.42, "#1a0c10");
        groundGrad.addColorStop(0.72, "#14090c");
        groundGrad.addColorStop(1.00, "#0d0608");
      } else {
        groundGrad.addColorStop(0.00, "#0b1710");
        groundGrad.addColorStop(0.18, "#0e1d15");
        groundGrad.addColorStop(0.42, "#0c1a13");
        groundGrad.addColorStop(0.72, "#0a150f");
        groundGrad.addColorStop(1.00, "#07100b");
      }
      sctx.fillStyle = groundGrad;
      sctx.fillRect(0, 202, PW, PH - 202);

      // Subtle grass tufts, pine needles & sunny alpine wildflowers (day/sunset)
      for (let i = 0; i < 820; i++) {
        const gx = Math.floor(hash(i * 5) * PW);
        const gy = 205 + Math.floor(hash(i * 5 + 1) * 129);
        if (i % 5 === 0) {
          sctx.fillStyle = pick("#4c944c", "#4d612e", "#14291b", "#291218");
          sctx.fillRect(gx, gy, 1, 2);
          sctx.fillRect(gx + 2, gy + 1, 1, 1);
        } else {
          sctx.fillStyle = isDay
            ? (i % 2 === 0 ? "#3c7d40" : "#1c4522")
            : isSunset
              ? (i % 2 === 0 ? "#344a27" : "#121f13")
              : isBlood
                ? (i % 2 === 0 ? "#240e14" : "#0e0608")
                : (i % 2 === 0 ? "#102116" : "#060c08");
          sctx.fillRect(gx, gy, 2, 1);
        }
        if ((isDay || isSunset) && i % 29 === 0 && gy > 248 && gy < 302 && Math.abs(gx - campX) > 62) {
          sctx.fillStyle = isDay
            ? (i % 58 === 0 ? "#fde047" : i % 87 === 0 ? "#93c5fd" : "#f8fafc")
            : "#d97706";
          sctx.fillRect(gx, gy - 1, 1, 1);
        }
      }

      // Soft feathered dirt clearing around the campfire
      sctx.save();
      sctx.translate(campX, campY);
      sctx.scale(1, 25 / 92);
      const dirtGrad = sctx.createRadialGradient(0, 0, 8, 0, 0, 94);
      if (isDay) {
        dirtGrad.addColorStop(0.0, "rgba(116, 84, 54, 0.94)");
        dirtGrad.addColorStop(0.45, "rgba(96, 70, 46, 0.86)");
        dirtGrad.addColorStop(0.76, "rgba(66, 59, 36, 0.52)");
        dirtGrad.addColorStop(1.0, "rgba(44, 78, 38, 0)");
      } else if (isSunset) {
        dirtGrad.addColorStop(0.0, "rgba(74, 48, 32, 0.94)");
        dirtGrad.addColorStop(0.45, "rgba(58, 39, 26, 0.86)");
        dirtGrad.addColorStop(0.76, "rgba(40, 32, 22, 0.52)");
        dirtGrad.addColorStop(1.0, "rgba(28, 38, 22, 0)");
      } else {
        dirtGrad.addColorStop(0.0, "rgba(38, 27, 19, 0.94)");
        dirtGrad.addColorStop(0.45, "rgba(30, 23, 16, 0.86)");
        dirtGrad.addColorStop(0.76, "rgba(21, 19, 14, 0.52)");
        dirtGrad.addColorStop(1.0, "rgba(16, 18, 13, 0)");
      }
      sctx.fillStyle = dirtGrad;
      sctx.beginPath();
      sctx.arc(0, 0, 94, 0, Math.PI * 2);
      sctx.fill();
      sctx.restore();

      for (let i = 0; i < 420; i++) {
        const ang = hash(i * 11 + 3) * Math.PI * 2;
        const rad = Math.sqrt(hash(i * 11 + 7)) * 0.92;
        const dx = Math.round(Math.cos(ang) * rad * 88);
        const dy = Math.round(Math.sin(ang) * rad * 23);
        const n = hash(i * 19 + 5);
        sctx.fillStyle = isDay
          ? (rad < 0.48 ? (n > 0.55 ? "#8c6340" : "#61442c") : (n > 0.55 ? "#574d30" : "#3a4526"))
          : isSunset
            ? (rad < 0.48 ? (n > 0.55 ? "#573926" : "#3b2619") : (n > 0.55 ? "#362b1f" : "#222417"))
            : (rad < 0.48 ? (n > 0.55 ? "#2e2117" : "#1d150f") : (n > 0.55 ? "#1c1812" : "#12130e"));
        sctx.fillRect(campX + dx, campY + dy, n > 0.72 ? 2 : 1, 1);
      }

      // Muddy tire tracks leading in from the right forest trail to the parked black vehicle
      for (let tx = 508; tx < PW; tx++) {
        const rutY = Math.round(276 + Math.sin(tx * 0.05) * 1.2);
        const n = hash(tx * 23);
        if (n > 0.25) {
          sctx.fillStyle = isDay
            ? (n > 0.65 ? "#63462e" : "#453120")
            : isSunset
              ? (n > 0.65 ? "#3b281b" : "#261a12")
              : (n > 0.65 ? "#1b140e" : "#120f0b");
          sctx.fillRect(tx, rutY, 1, 2);
          sctx.fillRect(tx, rutY + 4, 1, 2);
        }
      }

      // Forest footpath leading onto the far end of the left wooden bridge
      for (let dy = -12; dy <= 2; dy++) {
        const py = 303 + dy;
        const hw = Math.round(13 - Math.abs(dy) * 0.25);
        for (let dx = -hw; dx <= hw; dx++) {
          const n = hash((124 + dx) * 19 + py * 31);
          if (Math.abs(dx) < hw - 2 || n > 0.48) {
            sctx.fillStyle = isDay
              ? (n > 0.72 ? "#69553d" : n > 0.35 ? "#4a4a32" : "#33452a")
              : isSunset
                ? (n > 0.72 ? "#403127" : n > 0.35 ? "#2c2b22" : "#1f291c")
                : (n > 0.72 ? "#1b241d" : n > 0.35 ? "#131b17" : "#0e1512");
            sctx.fillRect(124 + dx, py, 1, 1);
          }
        }
      }

      const riverGrad = sctx.createLinearGradient(0, 302, 0, PH);
      if (isDay) {
        riverGrad.addColorStop(0.00, "#2282bd");
        riverGrad.addColorStop(0.32, "#196aa1");
        riverGrad.addColorStop(0.65, "#125280");
        riverGrad.addColorStop(1.00, "#0b395e");
      } else if (isSunset) {
        riverGrad.addColorStop(0.00, "#323d59");
        riverGrad.addColorStop(0.32, "#262d47");
        riverGrad.addColorStop(0.65, "#1c2138");
        riverGrad.addColorStop(1.00, "#121526");
      } else if (isBlood) {
        riverGrad.addColorStop(0.00, "#24060f");
        riverGrad.addColorStop(0.32, "#19040a");
        riverGrad.addColorStop(0.65, "#110207");
        riverGrad.addColorStop(1.00, "#090104");
      } else {
        riverGrad.addColorStop(0.00, "#102c3d");
        riverGrad.addColorStop(0.32, "#0c2433");
        riverGrad.addColorStop(0.65, "#0a202e");
        riverGrad.addColorStop(1.00, "#071520");
      }

      for (let x = 0; x < PW; x++) {
        const ry = riverTopY(x);
        sctx.fillStyle = pick("#2f6937", "#233322", "#122419", "#1e070e");
        sctx.fillRect(x, ry - 3, 1, 2);
        sctx.fillStyle = pick("#4a8f4d", "#3c4d30", "#1c3322", "#330d17");
        sctx.fillRect(x, ry - 1, 1, 1);

        sctx.fillStyle = riverGrad;
        sctx.fillRect(x, ry, 1, PH - ry);
        if (hash(x * 13) > 0.35) {
          sctx.fillStyle = pick("#7dd3fc", "#f59e0b", "#214e64", "#7f1d1d");
          sctx.fillRect(x, ry, 1, 1);
        }
      }

      [
        [74, 302, 10, 5], [176, 301, 11, 5], [244, 303, 13, 6],
        [372, 301, 12, 5], [434, 303, 10, 5], [538, 304, 12, 5]
      ].forEach(([rx, ry, rw, rh]) => {
        sctx.fillStyle = pick("#30414d", "#241e2b", "#0d161a", "#170a10"); sctx.fillRect(rx, ry, rw, rh);
        sctx.fillStyle = pick("#5c7382", "#473742", "#1a2830", "#2b131d"); sctx.fillRect(rx + 1, ry + 1, rw - 2, rh - 2);
        sctx.fillStyle = pick("#a6bac7", "#b56955", "#2c414d", "#5e202c"); sctx.fillRect(rx + 2, ry + 1, Math.max(2, rw - 5), 1);
      });
      [54, 186, 232, 356, 518].forEach((rx) => {
        const ry = riverTopY(rx);
        sctx.fillStyle = pick("#225c2d", "#182919", "#0c1f14", "#1a090e");
        sctx.fillRect(rx - 2, ry - 6, 1, 6);
        sctx.fillRect(rx, ry - 8, 1, 8);
        sctx.fillRect(rx + 2, ry - 5, 1, 5);
        sctx.fillStyle = pick("#4aa152", "#47592d", "#183825", "#3d1620");
        sctx.fillRect(rx, ry - 8, 1, 3);
      });

      // DEEPEST BACK-WOODS LAYER
      const farBackPal = isDay ? {
        trunkDark: "#16291e", trunkMid: "#24402f", trunkRim: null,
        birchMid: "#6f8794", birchRim: "#9eb6c4",
        dark: "#183827", mid: "#27573b", light: "#38754d", rim: null
      } : isSunset ? {
        trunkDark: "#11161f", trunkMid: "#1d222b", trunkRim: null,
        birchMid: "#524959", birchRim: "#856a6e",
        dark: "#0f1c1d", mid: "#1b2e2a", light: "#304234", rim: null
      } : isBlood ? {
        trunkDark: "#080306", trunkMid: "#12060b", trunkRim: null,
        birchMid: "#210e16", birchRim: "#3b1721",
        dark: "#080306", mid: "#12060b", light: "#1f0b12", rim: null
      } : {
        trunkDark: "#030605", trunkMid: "#050b09", trunkRim: null,
        birchMid: "#0a1214", birchRim: "#111e22",
        dark: "#020605", mid: "#050d0a", light: "#081410", rim: null
      };
      const farBackTrees = [
        [8, 208, 76, "birch"],       [34, 207, 88, "ponderosa"],  [68, 209, 82, "oak"],
        [90, 206, 94, "cedar"],      [118, 208, 84, "oak"],       [156, 209, 78, "birch"],
        [196, 208, 72, "spruce"],    [214, 207, 64, "ponderosa"], [238, 208, 56, "cedar"],
        [268, 207, 48, "oak"],       [284, 206, 44, "spruce"],    [306, 206, 40, "birch"],
        [322, 207, 44, "oak"],       [346, 208, 48, "ponderosa"], [364, 207, 54, "birch"],
        [392, 208, 62, "spruce"],    [426, 209, 72, "oak"],       [442, 207, 80, "ponderosa"],
        [472, 208, 90, "cedar"],     [508, 207, 94, "oak"],       [528, 209, 86, "birch"],
        [554, 208, 92, "ponderosa"], [572, 207, 82, "cedar"],     [594, 209, 78, "oak"]
      ];
      farBackTrees.forEach(([x, y, h, kind], idx) => drawForestTree(sctx, x, y, h, idx + 201, farBackPal, kind));

      // BACK-ROW TALL TREES
      const backTreePal = isDay ? {
        trunkDark: "#241c14", trunkMid: "#3d2f21", trunkRim: "#634c37",
        birchMid: "#94a8b5", birchRim: "#d1dee6",
        dark: "#1b452a", mid: "#2d6940", light: "#438c54", rim: "#67b36f"
      } : isSunset ? {
        trunkDark: "#171417", trunkMid: "#291e1e", trunkRim: "#5c3930",
        birchMid: "#665c69", birchRim: "#b58573",
        dark: "#0f241c", mid: "#1c3829", light: "#304f35", rim: "#94563b"
      } : isBlood ? {
        trunkDark: "#0c0408", trunkMid: "#1a080f", trunkRim: "#4d1724",
        birchMid: "#2e151e", birchRim: "#63222e",
        dark: "#0a0407", mid: "#17080e", light: "#260d15", rim: "#5c1b28"
      } : {
        trunkDark: "#040907", trunkMid: "#09110e", trunkRim: "#132122",
        birchMid: "#142025", birchRim: "#1f3038",
        dark: "#030806", mid: "#07120e", light: "#0b1c16", rim: "#132b28"
      };
      const deepBackTrees = [
        [14, 214, 102, "oak"],        [38, 212, 108, "ponderosa"], [58, 210, 114, "spruce"],
        [78, 214, 96, "cedar"],       [98, 215, 106, "birch"],     [120, 212, 92, "oak"],
        [142, 212, 98, "ponderosa"],  [162, 215, 86, "birch"],     [182, 216, 90, "cedar"],
        [204, 213, 80, "spruce"],     [222, 214, 76, "oak"],       [240, 213, 68, "ponderosa"],
        [256, 212, 62, "birch"],      [274, 211, 58, "oak"],       [292, 210, 56, "ponderosa"],
        [312, 211, 52, "cedar"],      [332, 212, 60, "spruce"],    [352, 213, 64, "birch"],
        [374, 214, 68, "oak"],        [394, 214, 74, "ponderosa"], [414, 216, 82, "cedar"],
        [434, 213, 94, "oak"],        [454, 214, 100, "birch"],    [474, 212, 106, "spruce"],
        [496, 212, 112, "ponderosa"], [518, 214, 108, "cedar"],    [538, 210, 118, "oak"],
        [560, 213, 110, "birch"],     [582, 214, 104, "spruce"]
      ];
      deepBackTrees.forEach(([x, y, h, kind], idx) => drawForestTree(sctx, x, y, h, idx + 11, backTreePal, kind));

      [[74, 218], [116, 218], [164, 218], [442, 220], [494, 218], [546, 220]].forEach(([fx, fy]) => {
        drawFernCluster(
          sctx, fx, fy,
          pick("#193d23", "#111c14", "#040a06", "#0d0407"),
          pick("#2d663c", "#203622", "#08160f", "#1c0910"),
          pick("#4b9959", "#4f6132", "#0f2419", "#38121c")
        );
      });

      const backWoodMist = sctx.createLinearGradient(0, 192, 0, 240);
      if (isDay) {
        backWoodMist.addColorStop(0.0, "rgba(232, 248, 240, 0)");
        backWoodMist.addColorStop(0.45, "rgba(232, 248, 240, 0.13)");
        backWoodMist.addColorStop(1.0, "rgba(232, 248, 240, 0)");
      } else if (isSunset) {
        backWoodMist.addColorStop(0.0, "rgba(245, 158, 11, 0)");
        backWoodMist.addColorStop(0.45, "rgba(245, 158, 11, 0.09)");
        backWoodMist.addColorStop(1.0, "rgba(245, 158, 11, 0)");
      } else if (isBlood) {
        backWoodMist.addColorStop(0.0, "rgba(185, 28, 28, 0)");
        backWoodMist.addColorStop(0.45, "rgba(153, 27, 27, 0.09)");
        backWoodMist.addColorStop(1.0, "rgba(153, 27, 27, 0)");
      } else {
        backWoodMist.addColorStop(0.0, "rgba(74, 130, 142, 0)");
        backWoodMist.addColorStop(0.45, "rgba(74, 130, 142, 0.065)");
        backWoodMist.addColorStop(1.0, "rgba(74, 130, 142, 0)");
      }
      sctx.fillStyle = backWoodMist;
      sctx.fillRect(0, 192, PW, 48);

      // MIDGROUND TALL TREES
      const midTreePal = isDay ? {
        trunkDark: "#2b1d13", trunkMid: "#573c27", trunkRim: "#8c6142",
        birchMid: "#dce5ed", birchRim: "#ffffff",
        dark: "#1d4d2b", mid: "#337844", light: "#52a35d", rim: "#86cc78"
      } : isSunset ? {
        trunkDark: "#1c1513", trunkMid: "#3d261d", trunkRim: "#8f4e34",
        birchMid: "#8c818f", birchRim: "#f2bfa0",
        dark: "#102418", mid: "#1d3d28", light: "#315c36", rim: "#cf753c"
      } : isBlood ? {
        trunkDark: "#120609", trunkMid: "#240c12", trunkRim: "#752230",
        birchMid: "#4d2b36", birchRim: "#9e3b46",
        dark: "#0d0407", mid: "#1c0910", light: "#2e1019", rim: "#7a2330"
      } : {
        trunkDark: "#070c0a", trunkMid: "#1a1814", trunkRim: "#2d4749",
        birchMid: "#2c3f47", birchRim: "#48636e",
        dark: "#050c09", mid: "#0c1d17", light: "#143026", rim: "#234c46"
      };
      const midFrontTrees = [
        [36, 246, 152, "oak"],
        [82, 238, 138, "birch"],
        [126, 244, 144, "spruce"],
        [170, 234, 124, "ponderosa"],
        [208, 234, 104, "cedar"],
        [446, 236, 114, "oak"],
        [492, 244, 140, "ponderosa"],
        [536, 240, 148, "birch"],
        [576, 248, 154, "cedar"]
      ];
      midFrontTrees.forEach(([x, y, h, kind], idx) => drawForestTree(mctx, x, y, h, idx + 97, midTreePal, kind));

      mctx.fillStyle = pick("#452f20", "#261b18", "#0a1410", "#17080d");
      mctx.fillRect(128, 195, 11, 2);
      mctx.fillRect(131, 194, 6, 1);

      [
        [58, 244], [104, 240], [148, 242], [188, 238], [224, 238],
        [432, 240], [468, 242], [514, 244], [556, 246]
      ].forEach(([fx, fy]) => {
        drawFernCluster(
          mctx, fx, fy,
          pick("#1f4a2a", "#142115", "#06100a", "#12060a"),
          pick("#377d47", "#274023", "#0e2519", "#260d15"),
          pick("#63bd6b", "#6e7a35", "#1b3f2b", "#4f1b28")
        );
      });

      // FOREGROUND EXTREME-EDGE FRAMING WOODLAND TREES & BANK BRUSH
      const foreTreePal = isDay ? {
        trunkDark: "#1c150f", trunkMid: "#38291d", trunkRim: "#5c4430",
        birchMid: "#cbd5e1", birchRim: "#f1f5f9",
        dark: "#13361f", mid: "#245932", light: "#387d47", rim: "#5ca65f"
      } : isSunset ? {
        trunkDark: "#120f10", trunkMid: "#241916", trunkRim: "#5c3626",
        dark: "#091710", mid: "#13291b", light: "#214027", rim: "#8a4d30"
      } : isBlood ? {
        trunkDark: "#080305", trunkMid: "#14060a", trunkRim: "#42141e",
        dark: "#060204", mid: "#0f0408", light: "#1a080f", rim: "#3d121d"
      } : {
        trunkDark: "#030605", trunkMid: "#090a09", trunkRim: "#152322",
        dark: "#020504", mid: "#040b08", light: "#07130f", rim: "#102320"
      };
      drawForestTree(fctx, 14, 298, 160, 301, foreTreePal, "oak");
      drawForestTree(fctx, 586, 300, 164, 302, foreTreePal, "cedar");
      [[34, 296], [64, 298], [528, 300], [568, 302]].forEach(([fx, fy]) => {
        drawFernCluster(
          fctx, fx, fy,
          pick("#12301b", "#0b140d", "#030805", "#0a0306"),
          pick("#22542f", "#182918", "#07130c", "#17070d"),
          pick("#3b8249", "#425229", "#0e2217", "#36111c")
        );
      });

      // LEFT-SIDE PERSPECTIVE WOODEN BRIDGE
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

        const topS = spanInfo(y0);
        bctx.fillStyle = pick("#3b2c20", "#1f181a", "#0b1414");
        bctx.fillRect(topS.lx - 4, y0 - 2, (topS.rx - topS.lx) + 8, 4);
        bctx.fillStyle = pick("#6e4f37", "#3d2922", "#162624");
        bctx.fillRect(topS.lx - 2, y0 - 1, (topS.rx - topS.lx) + 4, 2);
        bctx.fillStyle = pick("#4a8a4c", "#2d3b21", "#183022");
        bctx.fillRect(topS.lx - 4, y0 - 2, 4, 2);
        bctx.fillRect(topS.rx + 1, y0 - 2, 4, 2);

        [0.24, 0.56, 0.84].forEach((pt) => {
          const py = Math.round(lerp(y0, y1, pt));
          const s = spanInfo(py);
          const drop = Math.round(lerp(7, 10, pt));
          [s.lx - 2, s.rx + 1].forEach((px) => {
            const bot = Math.min(PH - 1, py + drop);
            bctx.fillStyle = pick("#302319", "#181316", "#080f12");
            bctx.fillRect(px - 1, py, 4, bot - py);
            bctx.fillStyle = pick("#5e4431", "#33221d", "#152021");
            bctx.fillRect(px, py, 2, Math.max(1, bot - py - 3));
            bctx.fillStyle = pick("#211a14", "#141118", "#060e14");
            bctx.fillRect(px - 1, bot - 3, 4, 3);
            bctx.fillStyle = pick("#93c5fd", "#c26e48", "#1f4a60");
            bctx.fillRect(px - 3, bot, 8, 1);
          });
        });

        for (let y = y0 + 2; y <= y1; y++) {
          const s = spanInfo(y);
          bctx.fillStyle = isDay ? "rgba(8, 28, 44, 0.30)" : isSunset ? "rgba(18, 12, 22, 0.44)" : "rgba(3, 8, 13, 0.54)";
          bctx.fillRect(s.lx - 4, y, 4, 1);
          bctx.fillRect(s.rx + 1, y, 5, 1);
        }

        let curY = y0;
        let plankIdx = 0;
        while (curY <= y1) {
          const t = (curY - y0) / (y1 - y0);
          const plankH = t < 0.35 ? 2 : t < 0.72 ? 3 : 4;
          const endY = Math.min(y1, curY + plankH - 1);
          const tone = isDay
            ? (plankIdx % 3 === 0 ? "#855f42" : plankIdx % 3 === 1 ? "#704f36" : "#966d4d")
            : isSunset
              ? (plankIdx % 3 === 0 ? "#473128" : plankIdx % 3 === 1 ? "#3b2820" : "#543a2e")
              : (plankIdx % 3 === 0 ? "#182120" : plankIdx % 3 === 1 ? "#131b1a" : "#1d2725");

          for (let y = curY; y <= endY; y++) {
            const s = spanInfo(y);
            bctx.fillStyle = pick("#3b291c", "#1c1412", "#0b1212");
            bctx.fillRect(s.lx - 1, y, 3, 1);
            bctx.fillRect(s.rx - 1, y, 3, 1);
            bctx.fillStyle = pick("#b58963", "#7d4f3a", "#223336");
            bctx.fillRect(s.rx, y, 1, 1);

            const innerW = (s.rx - s.lx) - 3;
            bctx.fillStyle = (y === endY && y < y1)
              ? pick("#302217", "#181210", "#090f0f")
              : (y === curY ? pick("#c79a72", "#8f5b42", "#27383a") : tone);
            bctx.fillRect(s.lx + 2, y, innerW, 1);

            if (y !== endY && hash(plankIdx * 41 + y * 13) > 0.62) {
              bctx.fillStyle = pick("#4a8748", "#2d3b21", "#13291c");
              bctx.fillRect(s.lx + 2, y, 3, 1);
            }
            if (y !== endY && hash(plankIdx * 29 + y * 17) > 0.66) {
              bctx.fillStyle = pick("#4a8748", "#2d3b21", "#13291c");
              bctx.fillRect(s.rx - 4, y, 3, 1);
            }
          }
          curY = endY + 1;
          plankIdx++;
        }

        const botS = spanInfo(y1);
        bctx.fillStyle = pick("#224a29", "#172116", "#08140e");
        bctx.fillRect(botS.lx - 11, PH - 4, 11, 4);
        bctx.fillRect(botS.rx + 1, PH - 4, 12, 4);
        bctx.fillStyle = pick("#387840", "#293822", "#12261a");
        bctx.fillRect(botS.lx - 8, PH - 5, 7, 2);
        bctx.fillRect(botS.rx + 2, PH - 5, 8, 2);
        bctx.fillStyle = pick("#56a35a", "#4a5931", "#1a3524");
        bctx.fillRect(botS.lx - 5, PH - 5, 3, 1);
        bctx.fillRect(botS.rx + 3, PH - 5, 4, 1);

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
            drawSeg(bctx, a.x, a.mid, b.x, b.mid, pick("#634530", "#33221c", "#131c1b"));
            drawSeg(bctx, a.x, a.top + 1, b.x, b.top + 1, pick("#8a6144", "#54372c", "#1c2a2b"));
            drawSeg(bctx, a.x, a.top, b.x, b.top, pick("#cf9e74", "#9e6247", "#334d54"));
          }
          posts.forEach((p) => {
            bctx.fillStyle = pick("#3b291c", "#1a1312", "#0a1010");
            bctx.fillRect(p.x - 1, p.top, p.pw + 1, p.y - p.top + 1);
            bctx.fillStyle = pick("#735138", "#3d2820", "#1a2626");
            bctx.fillRect(p.x, p.top + 1, p.pw - 1, p.y - p.top);
            bctx.fillStyle = pick("#cf9e74", "#a8694c", "#3a565e");
            bctx.fillRect(p.x - 1, p.top, p.pw + 1, 1);
            bctx.fillStyle = pick("#4a8748", "#2d3b21", "#142b1d");
            bctx.fillRect(p.x - 1, p.y - 1, p.pw, 2);
          });
        });
      })();

      // Camp props (drawn onto staticBuf in the open clearing y = 212..274)
      // 1. Olive-drab poacher A-frame ridge tent (back-right of clearing: x: 368..428, y: 212..254)
      (() => {
        sctx.fillStyle = isDay ? "rgba(18, 32, 16, 0.34)" : "rgba(4, 8, 6, 0.55)";
        sctx.fillRect(365, 251, 66, 5);

        for (let row = 0; row < 36; row++) {
          const y = 216 + row;
          const slope = Math.min(20, Math.round(row * 0.58));
          const lx = 388 - slope;
          const rx = 408 + Math.round(row * 0.58);
          const ridgeX = 407 + Math.round(row * 0.14);

          sctx.fillStyle = pick("#182112", "#12170e", "#080d07");
          sctx.fillRect(lx - 1, y, rx - lx + 2, 1);

          const shade = isDay
            ? (row < 7 ? "#566e39" : row < 16 ? "#495e30" : row < 26 ? "#3c4f26" : "#31401e")
            : isSunset
              ? (row < 7 ? "#424a25" : row < 16 ? "#363d1e" : row < 26 ? "#2b3018" : "#212612")
              : (row < 7 ? "#2d3b1e" : row < 16 ? "#253118" : row < 26 ? "#1e2813" : "#18210f");
          sctx.fillStyle = shade;
          sctx.fillRect(lx, y, ridgeX - lx, 1);

          if (row > 5 && ((lx + row) % 9 === 0 || row === 14 || row === 24)) {
            sctx.fillStyle = pick("#2a381a", "#1c2110", "#141b0c");
            sctx.fillRect(lx + 4, y, Math.max(2, ridgeX - lx - 8), 1);
          }

          if (row >= 12) {
            sctx.fillStyle = isDay
              ? (row >= 24 ? "#6b7d42" : "#5d733c")
              : isSunset
                ? (row >= 24 ? "#855228" : "#5e4322")
                : (row >= 24 ? "#6b4b25" : "#493b1d");
            sctx.fillRect(lx, y, 2, 1);
          }

          sctx.fillStyle = pick("#263318", "#1a1f12", "#10170b");
          sctx.fillRect(ridgeX, y, rx - ridgeX, 1);
        }

        sctx.fillStyle = pick("#7d9954", "#7d683b", "#4b5e35");
        sctx.fillRect(388, 216, 20, 1);
        sctx.fillStyle = pick("#7d5a3b", "#66482e", "#5c422c");
        sctx.fillRect(395, 213, 4, 3);
        sctx.fillRect(387, 215, 22, 2);

        for (let r = 0; r < 22; r++) {
          const y = 230 + r;
          const half = Math.max(1, Math.round(r * 0.46));
          sctx.fillStyle = pick("#121710", "#0a0d08", "#040705");
          sctx.fillRect(413 - half, y, half * 2, 1);
        }
        sctx.fillStyle = pick("#4f6333", "#384222", "#2b371b");
        sctx.fillRect(403, 238, 3, 14);
        sctx.fillRect(421, 238, 3, 14);

        if (!isDay) {
          const tentGlow = sctx.createRadialGradient(413, 241, 1, 413, 243, 10);
          tentGlow.addColorStop(0, isSunset ? "rgba(253, 224, 71, 0.36)" : "rgba(253, 224, 71, 0.55)");
          tentGlow.addColorStop(0.5, "rgba(217, 119, 6, 0.20)");
          tentGlow.addColorStop(1, "rgba(217, 119, 6, 0)");
          sctx.fillStyle = tentGlow;
          sctx.fillRect(404, 233, 18, 18);
          sctx.fillStyle = "#fbbf24";
          sctx.fillRect(412, 237, 2, 3);
        } else {
          sctx.fillStyle = "#64748b";
          sctx.fillRect(412, 237, 2, 3);
        }
        sctx.fillStyle = pick("#5c442d", "#473321", "#3f2e1e");
        sctx.fillRect(408, 248, 8, 4);

        for (let i = 0; i < 6; i++) {
          sctx.fillStyle = isDay ? "rgba(226, 232, 240, 0.45)" : "rgba(148, 163, 184, 0.34)";
          sctx.fillRect(368 - i, 247 + Math.round(i * 0.7), 1, 1);
          sctx.fillRect(426 + i, 247 + Math.round(i * 0.7), 1, 1);
        }
        sctx.fillStyle = pick("#87603d", "#734e30", "#66472c");
        sctx.fillRect(361, 251, 2, 4);
        sctx.fillRect(431, 251, 2, 4);
      })();

      // 2. Neat stacked firewood pile & camp hatchet behind/right of the fire (x: 329..344, y: 244..253)
      (() => {
        sctx.fillStyle = isDay ? "rgba(0,0,0,0.28)" : "rgba(0,0,0,0.42)";
        sctx.fillRect(328, 252, 16, 2);
        [0, 5, 10].forEach((ox) => {
          sctx.fillStyle = pick("#573720", "#472c1a", "#3d2616"); sctx.fillRect(329 + ox, 248, 5, 4);
          sctx.fillStyle = pick("#805332", "#694328", "#5c3b23"); sctx.fillRect(330 + ox, 248, 3, 2);
          sctx.fillStyle = pick("#deb27c", "#cfa069", "#c2925e"); sctx.fillRect(330 + ox, 249, 2, 2);
        });
        [2, 7].forEach((ox) => {
          sctx.fillStyle = pick("#573720", "#472c1a", "#3d2616"); sctx.fillRect(329 + ox, 244, 5, 4);
          sctx.fillStyle = pick("#94613b", "#784c2e", "#6e472b"); sctx.fillRect(330 + ox, 244, 3, 2);
          sctx.fillStyle = pick("#ebc491", "#dbb079", "#cfa36e"); sctx.fillRect(330 + ox, 245, 2, 2);
        });
        sctx.fillStyle = pick("#a67647", "#96693d", "#8c6239"); sctx.fillRect(343, 244, 1, 8);
        sctx.fillStyle = pick("#cbd5e1", "#a8b3c2", "#94a3b8"); sctx.fillRect(341, 243, 3, 3);
        sctx.fillStyle = pick("#f1f5f9", "#e2e8f0", "#cbd5e1"); sctx.fillRect(341, 243, 1, 2);
      })();

      // 3. Detailed campfire stone hearth, glowing coal pit & crisscrossed firewood (campX = 314, campY = 266)
      (() => {
        sctx.fillStyle = isDay ? "rgba(28, 22, 16, 0.45)" : "rgba(10, 7, 5, 0.72)";
        sctx.fillRect(campX - 15, campY - 3, 31, 11);

        [
          [-12, -3, 5, 3, pick("#475569", "#2f3342", "#1e293b"), pick("#94a3b8", "#645d69", "#334155")],
          [-6, -4, 6, 3, pick("#475569", "#2f3342", "#1e293b"), pick("#cbd5e1", "#78696e", "#475569")],
          [1, -4, 6, 3, pick("#475569", "#2f3342", "#1e293b"), pick("#94a3b8", "#645d69", "#334155")],
          [8, -3, 5, 3, pick("#475569", "#2f3342", "#1e293b"), pick("#cbd5e1", "#78696e", "#475569")]
        ].forEach(([dx, dy, w, h, dark, top]) => {
          sctx.fillStyle = dark; sctx.fillRect(campX + dx, campY + dy, w, h);
          sctx.fillStyle = top;  sctx.fillRect(campX + dx + 1, campY + dy, w - 2, 1);
        });

        sctx.fillStyle = "#450a0a"; sctx.fillRect(campX - 9, campY - 1, 18, 6);
        sctx.fillStyle = "#991b1b"; sctx.fillRect(campX - 7, campY, 14, 4);
        sctx.fillStyle = "#ea580c"; sctx.fillRect(campX - 5, campY + 1, 10, 2);
        sctx.fillStyle = "#facc15"; sctx.fillRect(campX - 2, campY + 1, 4, 1);

        sctx.fillStyle = "#2b190e";
        sctx.fillRect(campX - 10, campY + 1, 11, 3);
        sctx.fillRect(campX, campY + 1, 10, 3);
        sctx.fillStyle = "#4d2f1b";
        sctx.fillRect(campX - 9, campY, 9, 2);
        sctx.fillRect(campX + 1, campY, 8, 2);
        sctx.fillStyle = "#6e4427";
        sctx.fillRect(campX - 8, campY - 2, 16, 2);
        sctx.fillStyle = "#f97316";
        sctx.fillRect(campX - 3, campY, 6, 2);
        sctx.fillStyle = "#fde047";
        sctx.fillRect(campX - 1, campY, 2, 1);

        [
          [-14, 1, 5, 4, pick("#475569", "#2f3342", "#1e293b"), pick("#64748b", "#524c59", "#334155"), pick("#94a3b8", "#9e6644", "#7c4728")],
          [-9, 3, 6, 4, pick("#526173", "#363947", "#273444"), pick("#94a3b8", "#645a63", "#475569"), pick("#cbd5e1", "#b0724b", "#8c522d")],
          [-2, 4, 6, 4, pick("#475569", "#2f3342", "#1e293b"), pick("#94a3b8", "#645a63", "#475569"), pick("#cbd5e1", "#bd794f", "#9a5a30")],
          [5, 3, 6, 4, pick("#526173", "#363947", "#273444"), pick("#94a3b8", "#645a63", "#475569"), pick("#cbd5e1", "#b0724b", "#8c522d")],
          [10, 1, 5, 4, pick("#475569", "#2f3342", "#1e293b"), pick("#64748b", "#524c59", "#334155"), pick("#94a3b8", "#9e6644", "#7c4728")]
        ].forEach(([dx, dy, w, h, base, mid, rim]) => {
          sctx.fillStyle = pick("#1e293b", "#151621", "#0b1116"); sctx.fillRect(campX + dx, campY + dy, w, h);
          sctx.fillStyle = base;      sctx.fillRect(campX + dx + 1, campY + dy + 1, w - 2, h - 2);
          sctx.fillStyle = mid;       sctx.fillRect(campX + dx + 1, campY + dy + 1, w - 2, 1);
          sctx.fillStyle = rim;       sctx.fillRect(campX + dx + 1, campY + dy, Math.max(2, w - 3), 1);
        });
      })();

      // Distant perimeter boulder & clearing ferns (non-cover background props)
      sctx.fillStyle = pick("#2a3742", "#1b1d26", "#0d1418"); sctx.fillRect(176, 268, 19, 11);
      sctx.fillStyle = pick("#4c5f6e", "#34323d", "#19242a"); sctx.fillRect(177, 269, 17, 9);
      sctx.fillStyle = pick("#738b9c", "#544c54", "#283842"); sctx.fillRect(178, 269, 13, 3);
      sctx.fillStyle = pick("#a6bac7", "#996957", "#3c5260"); sctx.fillRect(179, 269, 5, 1);

      [[148, 274], [198, 270], [414, 274], [462, 282]].forEach(([fx, fy]) => {
        drawFernCluster(
          sctx, fx, fy,
          pick("#1a4224", "#121e14", "#050e09"),
          pick("#307040", "#213820", "#0c1e14"),
          pick("#53ab63", "#5c6b2f", "#153021")
        );
      });

      return { skyBuf, staticBuf, midTreesBuf, foreTreesBuf, bridgeBuf };
    }

    const dayScene = buildSceneTheme("day");
    const sunsetScene = buildSceneTheme("sunset");
    const nightScene = buildSceneTheme("night");
    const bloodScene = buildSceneTheme("blood");

    /* Cover blocks drawn dynamically around poachers so they can sit ON or hide BEHIND them */
    function drawCoverProp(g, prop, w) {
      const rockOut = mixHex("#2a3742", "#1b1d26", "#0d1418", w);
      const rockBody = mixHex("#4c5f6e", "#34323d", "#19242a", w);
      const rockTop = mixHex("#738b9c", "#544c54", "#283842", w);
      const rockHigh = mixHex("#a6bac7", "#996957", "#3e5461", w);
      const rockRim = mixHex("#8a9ba8", "#8f5438", "#4c3926", w);

      if (prop === "leftRock") {
        [
          [204, 258, 19, 11], [224, 266, 12, 8]
        ].forEach(([bx, by, bw, bh]) => {
          g.fillStyle = "rgba(0,0,0,0.38)"; g.fillRect(bx - 1, by + bh - 1, bw + 2, 2);
          g.fillStyle = rockOut; g.fillRect(bx, by, bw, bh);
          g.fillStyle = rockBody; g.fillRect(bx + 1, by + 1, bw - 2, bh - 2);
          g.fillStyle = rockTop; g.fillRect(bx + 2, by + 1, bw - 5, 3);
          g.fillStyle = rockHigh; g.fillRect(bx + 3, by + 1, Math.max(3, bw >> 2), 1);
          g.fillStyle = rockRim; g.fillRect(bx + bw - 2, by + 2, 1, Math.max(2, bh - 4));
        });
      } else if (prop === "log") {
        g.fillStyle = "rgba(0,0,0,0.44)"; g.fillRect(250, 263, 40, 3);
        g.fillStyle = mixHex("#3d2616", "#2e1c11", "#24160d", w); g.fillRect(252, 255, 36, 9);
        g.fillStyle = mixHex("#6e472b", "#543520", "#452d1b", w); g.fillRect(253, 256, 34, 7);
        g.fillStyle = mixHex("#9c6841", "#825232", "#69472b", w); g.fillRect(254, 256, 31, 2);
        g.fillStyle = mixHex("#52331d", "#3d2516", "#332013", w); g.fillRect(256, 259, 25, 1); g.fillRect(260, 261, 18, 1);
        g.fillStyle = mixHex("#cfa06e", "#b5804e", "#9c7046", w); g.fillRect(284, 257, 3, 6);
        g.fillStyle = mixHex("#edd2a8", "#d4a472", "#c29463", w); g.fillRect(285, 258, 1, 4);
        g.fillStyle = mixHex("#2d6637", "#263d23", "#1e4226", w); g.fillRect(257, 255, 7, 2); g.fillRect(272, 256, 5, 1);
        g.fillStyle = mixHex("#4da157", "#48612f", "#2e5e36", w); g.fillRect(258, 255, 4, 1);
      } else if (prop === "crates") {
        g.fillStyle = "rgba(0,0,0,0.42)"; g.fillRect(344, 266, 42, 3);
        g.fillStyle = mixHex("#293818", "#202914", "#18200f", w); g.fillRect(346, 249, 22, 18);
        g.fillStyle = mixHex("#556b30", "#455224", "#36441f", w); g.fillRect(347, 250, 20, 16);
        g.fillStyle = mixHex("#769143", "#697032", "#4c5e2b", w); g.fillRect(347, 250, 20, 3);
        g.fillStyle = mixHex("#394a20", "#2c3617", "#242e14", w); g.fillRect(347, 257, 20, 2);
        g.fillStyle = mixHex("#455727", "#36401c", "#2b3618", w); g.fillRect(350, 253, 14, 10);
        g.fillStyle = mixHex("#769143", "#697032", "#4c5e2b", w); g.fillRect(351, 254, 3, 2); g.fillRect(355, 257, 3, 2); g.fillRect(359, 260, 3, 2);
        g.fillStyle = "#d97706"; g.fillRect(356, 252, 2, 2);
        g.fillStyle = mixHex("#8ca653", "#856233", "#6e5229", w); g.fillRect(347, 251, 1, 14);
        g.fillStyle = mixHex("#162c45", "#122133", "#0c1928", w); g.fillRect(369, 255, 16, 12);
        g.fillStyle = mixHex("#285280", "#213f61", "#18334f", w); g.fillRect(370, 256, 14, 10);
        g.fillStyle = mixHex("#4a88c4", "#406c99", "#2c5a85", w); g.fillRect(370, 256, 14, 2);
        g.fillStyle = mixHex("#1a3859", "#152b45", "#0f2236", w); g.fillRect(370, 261, 14, 1);
      } else if (prop === "rightRock") {
        g.fillStyle = "rgba(0,0,0,0.38)"; g.fillRect(427, 269, 20, 2);
        g.fillStyle = rockOut; g.fillRect(428, 258, 18, 12);
        g.fillStyle = rockBody; g.fillRect(429, 259, 16, 10);
        g.fillStyle = rockTop; g.fillRect(430, 259, 12, 3);
        g.fillStyle = rockHigh; g.fillRect(431, 259, 4, 1);
        g.fillStyle = rockRim; g.fillRect(429, 261, 1, 6);
      }
    }

    /* Parked / Driving Black Poacher SUV / Van on the right trail shoulder (facing left toward clearing) */
    function drawBlackPoacherCar(g, x, y, tSec, carState, lightsOut) {
      const phase = carState ? carState.phase : "parked";
      const active = phase === "starting" || phase === "forward" || phase === "returning";
      const revVib = phase === "starting" && (Math.floor(carState.t * 44) % 2 === 0) ? -1 : 0;
      const driveBounce = (phase === "forward" || phase === "returning") && Math.abs(carState.vx) > 8 && (Math.floor(carState.wheelSpin * 0.45) % 2 === 0) ? -1 : 0;
      const braking = phase === "returning" && (carState.x - 502) < 52;

      g.save();
      g.translate(Math.round(x), Math.round(y + revVib + driveBounce));

      // Ground contact shadow beneath chassis & tires
      g.fillStyle = "rgba(2, 5, 9, 0.66)";
      g.fillRect(0, 21, 55, 3);
      g.fillRect(3, 20, 49, 2);

      // Roof rack rails & strapped dark cargo bag
      g.fillStyle = "#0a0e13";
      g.fillRect(17, 1, 28, 2);
      g.fillStyle = "#252f3d";
      g.fillRect(19, 0, 12, 2);
      g.fillStyle = "#3a4659";
      g.fillRect(20, 0, 9, 1);
      g.fillStyle = "#475569";
      g.fillRect(18, 2, 26, 1);

      // Upper cabin outline & sleek black body silhouette
      g.fillStyle = "#070b0f";
      g.fillRect(14, 3, 35, 7);
      g.fillRect(12, 5, 38, 5);
      g.fillRect(2, 9, 50, 11);
      g.fillRect(0, 13, 54, 6);

      // Cool moonlit roof & hood top bevels
      g.fillStyle = "#3a4659";
      g.fillRect(15, 3, 33, 1);
      g.fillRect(3, 10, 11, 1);

      // Cabin pillars & dark charcoal-black body panels
      g.fillStyle = "#1c2430";
      g.fillRect(13, 4, 35, 6);
      g.fillRect(2, 11, 49, 6);
      g.fillStyle = "#273142";
      g.fillRect(3, 11, 47, 2);
      g.fillStyle = "#121720";
      g.fillRect(2, 16, 49, 3);

      // Tinted windshield + side windows with diagonal glints
      g.fillStyle = "#172130";
      g.fillRect(12, 5, 5, 4);
      g.fillStyle = "#475569";
      g.fillRect(13, 5, 2, 3);
      g.fillStyle = "#94a3b8";
      g.fillRect(14, 5, 1, 2);

      g.fillStyle = "#172130";
      g.fillRect(19, 5, 11, 4);
      g.fillStyle = "#334155";
      g.fillRect(20, 5, 4, 3);
      g.fillStyle = "#64748b";
      g.fillRect(21, 5, 2, 2);

      g.fillStyle = "#172130";
      g.fillRect(33, 5, 13, 4);
      g.fillStyle = "#334155";
      g.fillRect(34, 5, 5, 3);
      g.fillStyle = "#64748b";
      g.fillRect(35, 5, 2, 2);

      // Door seams, side mirror & handles
      g.fillStyle = "#0a0e13";
      g.fillRect(18, 10, 1, 7);
      g.fillRect(31, 10, 1, 7);
      g.fillStyle = "#64748b";
      g.fillRect(27, 12, 2, 1);
      g.fillRect(40, 12, 2, 1);
      g.fillStyle = "#2b3647";
      g.fillRect(12, 9, 3, 2);

      // Front grille, bumper & headlights (amber parked vs bright white-gold headlights when driving forward/returning)
      g.fillStyle = "#0b0f14";
      g.fillRect(0, 12, 3, 6);
      g.fillStyle = "#4c3824";
      g.fillRect(2, 11, 3, 3);
      if (lightsOut) {
        g.fillStyle = "#1c1917";
        g.fillRect(1, 13, 2, 2);
      } else if (active) {
        g.fillStyle = "#ffffff";
        g.fillRect(0, 13, 2, 2);
        g.fillStyle = "rgba(254, 249, 195, 0.62)";
        g.fillRect(-3, 12, 4, 4);
      } else {
        g.fillStyle = "#f59e0b";
        g.fillRect(1, 13, 2, 2);
        g.fillStyle = "rgba(251, 191, 36, 0.28)";
        g.fillRect(0, 12, 2, 4);
      }

      // Rear bumper & taillight (bright brake glow when decelerating into spot)
      g.fillStyle = "#0b0f14";
      g.fillRect(51, 13, 3, 5);
      const blinkOn = !lightsOut && (braking || (phase === "parked" && (Math.floor(tSec * 2.0) % 3 === 0)));
      g.fillStyle = blinkOn ? "#ef4444" : "#2b0b0e";
      g.fillRect(51, 12, 2, 2);
      if (blinkOn) {
        g.fillStyle = braking ? "rgba(239, 68, 68, 0.56)" : "rgba(239, 68, 68, 0.34)";
        g.fillRect(51, 11, 4, 4);
      }

      // Muddy lower rocker trim + off-road wheels & forward-spinning rims
      g.fillStyle = "#2a2018";
      g.fillRect(18, 18, 18, 1);
      const wheelActive = phase === "forward" || phase === "returning";
      const spokeStep = wheelActive ? (Math.floor(carState.wheelSpin * 0.65) & 1) : 0;
      [8, 39].forEach((wx) => {
        g.fillStyle = "#05070a";
        g.fillRect(wx - 1, 16, 10, 6);
        g.fillStyle = "#14181f";
        g.fillRect(wx, 17, 8, 6);
        g.fillRect(wx + 1, 16, 6, 8);
        g.fillStyle = "#475569";
        g.fillRect(wx + 2, 18, 4, 4);
        g.fillStyle = "#94a3b8";
        g.fillRect(wx + 3, 19, 2, 2);
        if (wheelActive) {
          g.fillStyle = "#cbd5e1";
          g.fillRect(wx + 2 + spokeStep * 2, 19, 1, 2);
        }
      });

      g.restore();
    }

    /* =========================================================================
       2. PIXEL CHARACTERS (Natural Human Poachers + Grounded Ranger Silhouettes)
       ========================================================================= */

    function drawCampPoacher(g, x, y, kind, dir, pose, alertMark, tSec) {
      g.save();
      const breathe = Math.floor(tSec * 2 + x * 0.1) % 2;
      g.translate(Math.round(x), Math.round(y));
      if (dir < 0) g.scale(-1, 1);

      // Soft ground contact shadow strictly beneath character (suppressed mid-jump)
      if (pose !== "jump") {
        g.fillStyle = "rgba(0,0,0,0.40)";
        g.fillRect(pose === "prone" ? -9 : -5, -1, pose === "prone" ? 18 : 10, 2);
      }

      if (pose === "prone") {
        // Lying flat horizontally behind nearest log or boulder
        if (kind === "hunter") {
          g.fillStyle = "#2b3e54"; g.fillRect(-10, -3, 7, 3); // jeans
          g.fillStyle = "#3b2618"; g.fillRect(-11, -3, 2, 3); // boot
          g.fillStyle = "#4f3723"; g.fillRect(-4, -5, 8, 4);  // jacket
          g.fillStyle = "#b9544c"; g.fillRect(0, -5, 4, 2);   // flannel
          g.fillStyle = "#dca674"; g.fillRect(4, -5, 4, 3);   // face
          g.fillStyle = "#1e242b"; g.fillRect(6, -4, 1, 1);   // eye
          g.fillStyle = "#8c2f2f"; g.fillRect(3, -7, 6, 2);   // red hunting cap
        } else {
          // Saboteur in hoodie & red bandana lying prone behind right boulder
          g.fillStyle = "#26303d"; g.fillRect(-10, -3, 7, 3);
          g.fillStyle = "#1c2229"; g.fillRect(-11, -3, 2, 3);
          g.fillStyle = "#384354"; g.fillRect(-4, -5, 8, 4);
          g.fillStyle = "#2c3645"; g.fillRect(3, -6, 5, 4);   // dark hood
          g.fillStyle = "#dca674"; g.fillRect(5, -5, 3, 1);   // brow/eyes
          g.fillStyle = "#b91c1c"; g.fillRect(5, -4, 3, 2);   // red cloth bandana
        }
      } else if (pose === "jump") {
        // Dynamic mid-air dive/leap toward nearest cover block
        const coatCol = kind === "scout" ? "#6d472b" : "#384354";
        const hatCol = kind === "scout" ? "#5c432d" : "#2c3645";
        g.fillStyle = "#2b3e54"; g.fillRect(-7, -4, 5, 3); g.fillRect(-5, -2, 4, 2);
        g.fillStyle = coatCol; g.fillRect(-3, -9, 7, 6);
        g.fillStyle = "#dca674"; g.fillRect(4, -7, 3, 2);   // reaching bare arm
        g.fillStyle = "#dca674"; g.fillRect(2, -12, 4, 3);
        g.fillStyle = hatCol; g.fillRect(0, -14, 7, 2);
        if (kind === "saboteur") {
          g.fillStyle = "#b91c1c"; g.fillRect(4, -10, 2, 1);
        }
      } else if (pose === "crouch") {
        // Tight low crouch tucked behind boulder or supply crate
        if (kind === "scout") {
          g.fillStyle = "#2b3e54"; g.fillRect(-4, -4, 7, 4);
          g.fillStyle = "#3b271a"; g.fillRect(-4, -2, 3, 2); g.fillRect(1, -2, 3, 2);
          g.fillStyle = "#435737"; g.fillRect(-4, -9, 8, 6);
          g.fillStyle = "#7a5132"; g.fillRect(-3, -8, 5, 4);
          g.fillStyle = "#d97706"; g.fillRect(2, -9, 2, 2);   // orange scarf
          g.fillStyle = "#dca674"; g.fillRect(-2, -12, 5, 3);
          g.fillStyle = "#1e242b"; g.fillRect(1, -11, 1, 1);
          g.fillStyle = "#4e3b2a"; g.fillRect(-6, -13, 12, 2);
          g.fillStyle = "#695039"; g.fillRect(-4, -15, 8, 2);
        } else if (kind === "porter") {
          // Unarmored porter in red plaid & burlap pack crouching behind crate
          g.fillStyle = "#2b3e54"; g.fillRect(-4, -4, 8, 4);
          g.fillStyle = "#826949"; g.fillRect(-6, -10, 3, 6); // canvas rucksack
          g.fillStyle = "#8b3b38"; g.fillRect(-4, -10, 8, 6); // flannel shirt
          g.fillStyle = "#b9544c"; g.fillRect(-2, -9, 4, 4);
          g.fillStyle = "#dca674"; g.fillRect(3, -8, 2, 3);   // bare forearm
          g.fillStyle = "#dca674"; g.fillRect(-2, -13, 5, 3);
          g.fillStyle = "#1e242b"; g.fillRect(1, -12, 1, 1);
          g.fillStyle = "#644a2e"; g.fillRect(-3, -15, 6, 3); // brown knit beanie
        } else {
          g.fillStyle = "#26303d"; g.fillRect(-4, -4, 8, 4);
          g.fillStyle = "#384354"; g.fillRect(-4, -9, 8, 6);
          g.fillStyle = "#2c3645"; g.fillRect(-3, -13, 6, 4);
          g.fillStyle = "#dca674"; g.fillRect(-1, -12, 4, 1);
          g.fillStyle = "#b91c1c"; g.fillRect(-1, -11, 4, 2);
        }
      } else if (kind === "hunter" && pose === "stoke") {
        // Leaning up from the log poking the campfire with a stick to stoke the flames
        const poke = Math.round(Math.sin(tSec * 16) * 2);
        g.fillStyle = "#2b3e54";
        g.fillRect(-4, -6, 3, 5);
        g.fillRect(1, -6, 3, 5);
        g.fillStyle = "#3b2618";
        g.fillRect(-4, -2, 4, 2);
        g.fillRect(1, -2, 4, 2);
        g.fillStyle = "#3d4f2b"; g.fillRect(-3, -14, 7, 8);
        g.fillStyle = "#b9544c"; g.fillRect(0, -14, 3, 7);
        g.fillStyle = "#4d6332"; g.fillRect(3, -13, 4, 2);
        g.fillStyle = "#dca674"; g.fillRect(6 + poke, -12, 2, 2);
        // Wooden fire poker stick reaching toward the hearth
        g.fillStyle = "#6e4427"; g.fillRect(7 + poke, -11, 8, 1);
        g.fillStyle = "#f97316"; g.fillRect(14 + poke, -11, 2, 1);
        // Head + red cap
        g.fillStyle = "#d9a06c"; g.fillRect(-1, -19, 5, 5);
        g.fillStyle = "#1e242b"; g.fillRect(2, -18, 1, 1);
        g.fillStyle = "#8c2f2f"; g.fillRect(-2, -21, 6, 2);
        g.fillStyle = "#b93838"; g.fillRect(-1, -20, 7, 1);
      } else if (kind === "hunter") {
        // Seated naturally on the mossy log warming hands over the campfire
        const handBob = Math.round(Math.sin(tSec * 4.5) * 1);
        g.fillStyle = "#2b3e54";
        g.fillRect(-4, -7, 7, 3);
        g.fillRect(1, -5, 3, 4);
        g.fillRect(-3, -4, 3, 3);
        g.fillStyle = "#3b2618";
        g.fillRect(1, -2, 4, 2);
        g.fillRect(-3, -2, 3, 2);
        // Hunting rifle propped beside his knee on the log
        g.fillStyle = "#7a5132"; g.fillRect(-6, -10, 2, 6);
        g.fillStyle = "#64748b"; g.fillRect(-6, -15, 1, 5);
        // Olive jacket over red plaid flannel
        g.fillStyle = "#3d4f2b"; g.fillRect(-4, -13 + breathe, 7, 7);
        g.fillStyle = "#b9544c"; g.fillRect(-1, -13 + breathe, 3, 6);
        g.fillStyle = "#f2a65a"; g.fillRect(2, -12 + breathe, 1, 4); // warm fire catch
        g.fillStyle = "#4d6332"; g.fillRect(2, -12 + breathe, 4, 2);
        g.fillStyle = "#dca674"; g.fillRect(5, -11 + handBob, 3, 2); // bare hands warming
        g.fillStyle = "#fde68a"; g.fillRect(7, -11 + handBob, 1, 1);
        // Natural human head + red hunting cap
        g.fillStyle = "#d9a06c"; g.fillRect(-2, -18 + breathe, 5, 5);
        g.fillStyle = "#5c3b23"; g.fillRect(-2, -15 + breathe, 3, 2); // beard scruff
        g.fillStyle = "#1e242b"; g.fillRect(1, -17 + breathe, 1, 1);  // eye
        g.fillStyle = "#f2c699"; g.fillRect(2, -17 + breathe, 1, 3);  // firelit nose/cheek
        g.fillStyle = "#8c2f2f"; g.fillRect(-3, -20 + breathe, 6, 2);
        g.fillStyle = "#b93838"; g.fillRect(-2, -19 + breathe, 7, 1); // curved cap peak
      } else if (kind === "porter") {
        // Unarmored human poacher porter by the supply crate, in red flannel & burlap rucksack
        g.fillStyle = "#2b3e54"; // denim jeans
        g.fillRect(-4, -7, 3, 6);
        g.fillRect(1, -7, 3, 6);
        g.fillStyle = "#3b2618"; // worn leather boots
        g.fillRect(-4, -2, 4, 2);
        g.fillRect(1, -2, 4, 2);
        // Burlap/canvas rucksack slung on back (-x side)
        g.fillStyle = "#644a2e"; g.fillRect(-7, -15 + breathe, 3, 8);
        g.fillStyle = "#a68a64"; g.fillRect(-6, -14 + breathe, 2, 6);
        g.fillStyle = "#826949"; g.fillRect(-6, -11 + breathe, 2, 1);
        // Red plaid flannel shirt + dark canvas vest trim
        g.fillStyle = "#8b3b38"; g.fillRect(-4, -15 + breathe, 8, 9);
        g.fillStyle = "#b9544c"; g.fillRect(-3, -14 + breathe, 5, 6);
        g.fillStyle = "#5c3a21"; g.fillRect(-2, -15 + breathe, 2, 8); // pack shoulder strap
        g.fillStyle = "#dca674"; g.fillRect(3, -10 + breathe, 2, 3); // bare forearm
        g.fillStyle = "#f2c699"; g.fillRect(-3, -13 + breathe, 1, 5); // firelit shirt edge
        // Human head & brown knit wool beanie
        g.fillStyle = "#dca674"; g.fillRect(-2, -19 + breathe, 5, 4);
        g.fillStyle = "#1e242b"; g.fillRect(0, -18 + breathe, 1, 1);  // eye (facing -x fire!)
        g.fillStyle = "#5c3b23"; g.fillRect(-2, -16 + breathe, 3, 1); // beard
        g.fillStyle = "#644a2e"; g.fillRect(-3, -22 + breathe, 7, 3); // beanie
        g.fillStyle = "#8f6d44"; g.fillRect(-2, -21 + breathe, 5, 1); // knit cuff
      } else if (kind === "saboteur") {
        // Poacher saboteur crouched by crate in hoodie + red bandana (no glowing robot eye!)
        const h = 15;
        g.fillStyle = "#26303d";
        g.fillRect(-4, -5, 3, 4);
        g.fillRect(1, -5, 4, 4);
        g.fillStyle = "#1c2229";
        g.fillRect(-4, -2, 4, 2);
        g.fillRect(1, -2, 4, 2);
        // Canvas satchel & hoodie
        g.fillStyle = "#4a3b2c"; g.fillRect(-6, -h + 5, 2, 5);
        g.fillStyle = "#384354"; g.fillRect(-4, -h + 4, 8, h - 8);
        g.fillStyle = "#4d5c6e"; g.fillRect(-2, -h + 5, 4, 4);
        // Bare hand holding small camp flare / tool
        g.fillStyle = "#384354"; g.fillRect(3, -h + 7, 3, 2);
        g.fillStyle = "#dca674"; g.fillRect(5, -h + 7, 2, 2);
        g.fillStyle = "#ef4444"; g.fillRect(7, -h + 6, 1, 2);
        g.fillStyle = "#facc15"; g.fillRect(7, -h + 5, 1, 1);
        // Hood + human eyes + red cloth bandana mask
        g.fillStyle = "#2c3645"; g.fillRect(-3, -h, 6, 5);
        g.fillStyle = "#dca674"; g.fillRect(-1, -h + 1, 4, 2); // upper face
        g.fillStyle = "#1e242b"; g.fillRect(1, -h + 2, 1, 1);  // human eye
        g.fillStyle = "#b91c1c"; g.fillRect(-1, -h + 3, 4, 2); // red cloth bandana
      } else if (kind === "scout") {
        // Standing perimeter poacher lookout by boulder with bush hat & hunting rifle
        const h = 19;
        g.fillStyle = "#2b3e54"; // jeans
        g.fillRect(-4, -6, 3, 5);
        g.fillRect(1, -6, 3, 5);
        g.fillStyle = "#3b271a"; // boots
        g.fillRect(-4, -2, 3, 2);
        g.fillRect(1, -2, 4, 2);
        // Olive shirt + tan canvas vest + orange scarf
        g.fillStyle = "#435737"; g.fillRect(-4, -h + 6, 8, h - 11);
        g.fillStyle = "#8f6d44"; g.fillRect(-3, -h + 6, 6, h - 12);
        g.fillStyle = "#d97706"; g.fillRect(-1, -h + 6, 3, 2); // orange scarf
        g.fillStyle = "#dca674"; g.fillRect(-5, -h + 9, 1, 3); g.fillRect(3, -h + 9, 2, 2); // bare forearms
        // Wood-stock hunting rifle held across hip
        g.fillStyle = "#7a5132"; g.fillRect(-5, -h + 10, 8, 2);
        g.fillStyle = "#64748b"; g.fillRect(3, -h + 10, 5, 1);
        // Human head & wide bush hat
        g.fillStyle = "#dca674"; g.fillRect(-2, -h + 2, 5, 4);
        g.fillStyle = "#1e242b"; g.fillRect(1, -h + 3, 1, 1);  // eye
        g.fillStyle = "#f2c699"; g.fillRect(2, -h + 3, 1, 3);  // firelit cheek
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
      const bob = walkPhase ? Math.abs(Math.sin(walkPhase)) * -0.7 : 0;
      const rx = Math.round(x), ry = Math.round(y + bob + (crouch ? 2 : 0));
      const shX = rx + facing * 2;
      const shY = ry - (crouch ? 8 : 10);
      const tx = Math.round(shX + Math.cos(aimRad) * 5);
      const ty = Math.round(shY + Math.sin(aimRad) * 5);
      return { rx, ry, shX, shY, tx, ty };
    }

    /* Compact Background Silhouettes of Reserve Rangers/Police searching from behind the trees */
    function drawRangerShadow(g, x, y, facing, walkPhase, crouch, aimRad, spottedCue, w) {
      const { rx, ry, shX, shY, tx, ty } = getRangerTip(x, y, facing, walkPhase, crouch, aimRad);
      const cOff = crouch ? 2 : 0;
      const bodyCol = mixHex("#182b1e", "#12171b", "#060c0b", w, "#12060a");
      const coatCol = mixHex("#29472e", "#1c2623", "#070f0e", w, "#17080d");
      const hatCol  = mixHex("#4a3a26", "#262122", "#070d0c", w, "#14070b");
      const rimCol  = mixHex("#5a8c57", "#bd6c42", "#2b4f56", w, "#752230");
      const highCol = mixHex("#82b370", "#e38c54", "#487c85", w, "#b03242");

      g.save();
      g.translate(rx, ry);
      if (facing < 0) g.scale(-1, 1);

      const legSwing = walkPhase ? Math.round(Math.sin(walkPhase) * 2) : 0;

      g.fillStyle = "rgba(0,0,0,0.36)";
      g.fillRect(-3, -1, 6, 1);

      // Legs
      g.fillStyle = bodyCol;
      g.fillRect(-2 - legSwing, -5, 2, 5);
      g.fillRect(0 + legSwing, -5, 2, 5);
      // Compact ranger jacket
      g.fillStyle = coatCol;
      g.fillRect(-3, -11 + cOff, 6, 7 - cOff);
      // Head
      g.fillStyle = mixHex("#a87e58", "#47352b", "#060c0b", w);
      g.fillRect(-2, -14 + cOff, 4, 3);
      // Campaign Ranger hat
      g.fillStyle = hatCol;
      g.fillRect(-4, -15 + cOff, 8, 1);
      g.fillRect(-2, -17 + cOff, 4, 2);

      // Subtle directional rim edge
      g.fillStyle = rimCol;
      g.fillRect(-4, -15 + cOff, 8, 1);
      g.fillRect(-3, -11 + cOff, 1, 5);
      g.fillStyle = highCol;
      g.fillRect(-3, -15 + cOff, 2, 1);

      g.restore();

      // Articulated arm + flashlight pointing toward aimRad
      const steps = 5;
      g.fillStyle = bodyCol;
      for (let i = 0; i <= steps; i++) {
        const px = Math.round(lerp(shX, tx, i / steps));
        const py = Math.round(lerp(shY, ty, i / steps));
        g.fillRect(px, py, 2, 1);
      }
      g.fillStyle = w.day > 0.7 ? "#cbd5e1" : "#fef9c3";
      g.fillRect(tx, ty, 2, 1);

      if (spottedCue && w.day < 0.7) {
        g.fillStyle = "#070e10";
        g.fillRect(rx - 2, ry - 26, 5, 7);
        g.fillStyle = "#5eead4";
        g.fillRect(rx - 1, ry - 25, 3, 1);
        g.fillRect(rx + 1, ry - 24, 1, 1);
        g.fillRect(rx, ry - 23, 1, 1);
        g.fillRect(rx, ry - 21, 1, 1);
      }
    }

    /* Reserve Wildlife along the riverbank (clean chunky pixel art with depth shading & silhouette polish) */
    function drawShadowStag(g, x, y, dir, tSec, alerted, w) {
      g.save();
      g.translate(Math.round(x), Math.round(y));
      if (dir < 0) g.scale(-1, 1);

      const graze = !alerted && Math.sin(tSec * 0.52) > 0.25;
      const headY = graze ? -12 : -19;
      const headX = graze ? 8 : 6;
      const farCol = mixHex("#59341b", "#211513", "#020404", w, "#080203");
      const coatCol = mixHex("#85522d", "#33211c", "#05090a", w, "#100306");
      const rimCol = mixHex("#b37849", "#9e5e40", "#2b565e", w, "#6e212e");
      const bellyCol = mixHex("#c49a74", "#5c3d32", "#14262b", w, "#361119");
      const antlerCol = mixHex("#dfd1bd", "#805b4d", "#183036", w, "#471a22");
      const antlerTip = mixHex("#f5ece0", "#a67c6b", "#2c545c", w, "#6b2934");
      const hoofCol = mixHex("#291a10", "#140d0b", "#010202", w, "#050102");

      // Ground shadow
      g.fillStyle = "rgba(0,0,0,0.36)";
      g.fillRect(-7, -1, 15, 2);

      // Far-side legs (darker for depth)
      g.fillStyle = farCol;
      g.fillRect(-3, -9, 2, 3);
      g.fillRect(-2, -6, 1, 5);
      g.fillRect(4, -9, 2, 3);
      g.fillRect(5, -6, 1, 5);

      // Near-side legs with upper haunch/shoulder taper + hooves
      g.fillStyle = coatCol;
      g.fillRect(-6, -10, 2, 4);
      g.fillRect(-5, -6, 1, 5);
      g.fillRect(2, -10, 2, 4);
      g.fillRect(3, -6, 1, 5);
      g.fillStyle = hoofCol;
      g.fillRect(-5, -1, 1, 1);
      g.fillRect(-2, -1, 1, 1);
      g.fillRect(3, -1, 1, 1);
      g.fillRect(5, -1, 1, 1);

      // Contoured torso, chest brisket & pale underbelly
      g.fillStyle = coatCol;
      g.fillRect(-6, -13, 13, 4);
      g.fillRect(-5, -14, 11, 1);
      g.fillRect(3, -10, 4, 2);
      g.fillStyle = bellyCol;
      g.fillRect(-3, -9, 6, 1);

      // Neck, sculpted head, snout & dual ears
      if (graze) {
        g.fillStyle = coatCol;
        g.fillRect(5, -14, 4, 4);
        g.fillRect(7, -12, 5, 3);
        g.fillRect(11, -11, 2, 1);
        g.fillRect(7, -14, 1, 2);
      } else {
        g.fillStyle = coatCol;
        g.fillRect(4, -19, 3, 7);
        g.fillRect(headX, headY, 5, 3);
        g.fillRect(headX + 4, headY + 1, 2, 2);
        g.fillStyle = farCol;
        g.fillRect(headX - 1, headY - 2, 1, 2);
        g.fillStyle = coatCol;
        g.fillRect(headX, headY - 2, 1, 2);
      }

      // Warm dorsal/chest highlight & white tail tuft
      g.fillStyle = rimCol;
      g.fillRect(-5, -14, 10, 1);
      if (!graze) g.fillRect(6, -18, 1, 4);
      g.fillStyle = mixHex("#f5ebe0", "#614237", "#0f2024", w, "#471922");
      g.fillRect(-7, -14, 1, 2);

      // Multi-tine branching antlers
      g.fillStyle = antlerCol;
      g.fillRect(headX + 1, headY - 6, 1, 6);
      g.fillRect(headX - 1, headY - 5, 2, 1);
      g.fillRect(headX + 2, headY - 4, 2, 1);
      g.fillRect(headX + 2, headY - 7, 1, 3);
      g.fillStyle = antlerTip;
      g.fillRect(headX - 1, headY - 6, 1, 1);
      g.fillRect(headX + 2, headY - 8, 1, 1);
      g.fillRect(headX + 4, headY - 5, 1, 1);

      // Nose & eye detail
      g.fillStyle = hoofCol;
      g.fillRect(graze ? 12 : headX + 5, graze ? -11 : headY + 1, 1, 1);
      if (!graze && Math.sin(tSec * 1.1) > -0.6) {
        g.fillStyle = w.day > 0.6 ? "#1e1b18" : (w.blood > 0.45 ? "#f87171" : alerted ? "#99f6e4" : "#5eead4");
        g.fillRect(headX + 3, headY + 1, 1, 1);
      }
      g.restore();
    }

    function drawShadowDoe(g, x, y, dir, tSec, w) {
      g.save();
      g.translate(Math.round(x), Math.round(y));
      if (dir < 0) g.scale(-1, 1);

      const earTwitch = Math.sin(tSec * 2.3) > 0.86 ? 1 : 0;
      const farCol = mixHex("#664024", "#241714", "#020404", w, "#080203");
      const coatCol = mixHex("#99643c", "#3a251f", "#050a0b", w, "#100306");
      const rimCol = mixHex("#c28959", "#a36345", "#284f57", w, "#6e1b29");
      const bellyCol = mixHex("#cfa984", "#66463a", "#14262b", w, "#361119");

      g.fillStyle = "rgba(0,0,0,0.32)";
      g.fillRect(-5, -1, 11, 2);

      // Far legs
      g.fillStyle = farCol;
      g.fillRect(-2, -6, 1, 6);
      g.fillRect(3, -6, 1, 6);

      // Near legs + upper haunches
      g.fillStyle = coatCol;
      g.fillRect(-5, -8, 2, 3);
      g.fillRect(-4, -5, 1, 5);
      g.fillRect(2, -7, 2, 2);
      g.fillRect(2, -5, 1, 5);

      // Slender contoured torso, neck & head
      g.fillStyle = coatCol;
      g.fillRect(-5, -10, 10, 3);
      g.fillRect(-4, -11, 8, 1);
      g.fillRect(3, -15, 2, 6);
      g.fillRect(4, -16, 4, 2);
      g.fillRect(7, -15, 1, 1);

      // Twin ears & pale belly/tail accent
      g.fillStyle = farCol;
      g.fillRect(2, -17, 1, 2);
      g.fillStyle = coatCol;
      g.fillRect(3, -18 - earTwitch, 1, 2);
      g.fillStyle = bellyCol;
      g.fillRect(-2, -7, 4, 1);
      g.fillStyle = mixHex("#f5ebe0", "#614237", "#0f2024", w, "#471922");
      g.fillRect(-6, -10, 1, 1);

      // Dorsal highlight & eye
      g.fillStyle = rimCol;
      g.fillRect(-4, -11, 7, 1);
      if (Math.sin(tSec * 1.3 + 1.1) > -0.65) {
        g.fillStyle = (w.blood || 0) > 0.35 ? "#ef4444" : w.day > 0.6 ? "#1e1b18" : "#5eead4";
        g.fillRect(6, -15, 1, 1);
      }
      g.restore();
    }

    function drawShadowWolf(g, x, y, dir, walkPhase, tSec, w) {
      g.save();
      g.translate(Math.round(x), Math.round(y));
      if (dir < 0) g.scale(-1, 1);

      const stride = Math.round(Math.sin(walkPhase) * 1.5);
      const farCol = mixHex("#403c39", "#1a171b", "#020404", w, "#050103");
      const coatCol = mixHex("#666059", "#2b262b", "#05090a", w, "#0b0306");
      const ruffCol = mixHex("#968e84", "#855847", "#284f57", w, "#6e1d2b");
      const bellyCol = mixHex("#aba298", "#614d47", "#183036", w, "#40151d");

      g.fillStyle = "rgba(0,0,0,0.35)";
      g.fillRect(-6, -1, 13, 2);

      // Far-side paws/legs
      g.fillStyle = farCol;
      g.fillRect(-2 - stride, -5, 1, 5);
      g.fillRect(2 - stride, -5, 1, 5);

      // Near-side muscular legs & stride
      g.fillStyle = coatCol;
      g.fillRect(-6, -7, 2, 3);
      g.fillRect(-5 + stride, -4, 1, 4);
      g.fillRect(3, -6, 2, 2);
      g.fillRect(4 + stride, -4, 1, 4);

      // Deep chest/shoulder torso, sculpted snout & pointed ears
      g.fillStyle = coatCol;
      g.fillRect(-5, -8, 10, 3);
      g.fillRect(2, -9, 4, 4);
      g.fillRect(4, -10, 3, 3);
      g.fillRect(7, -9, 2, 2);
      g.fillStyle = farCol;
      g.fillRect(6, -11, 1, 2);
      g.fillStyle = coatCol;
      g.fillRect(4, -12, 1, 2);

      // Bushy bobbing tail with pale tip + lighter chest/belly
      const tailBob = Math.round(Math.sin(tSec * 3.1) * 1);
      g.fillStyle = farCol;
      g.fillRect(-9, -6 + tailBob, 4, 1);
      g.fillStyle = coatCol;
      g.fillRect(-9, -7 + tailBob, 4, 1);
      g.fillStyle = bellyCol;
      g.fillRect(-10, -7 + tailBob, 1, 1);
      g.fillRect(-2, -5, 5, 1);

      // Silver back ruff & piercing eye + dark nose
      g.fillStyle = ruffCol;
      g.fillRect(-5, -8, 8, 1);
      g.fillRect(3, -9, 3, 1);
      g.fillStyle = "#0b090c";
      g.fillRect(9, -9, 1, 1);
      if (Math.sin(tSec * 1.4 + 0.5) > -0.7) {
        g.fillStyle = w.day > 0.6 ? "#292524" : (w.blood || 0) > 0.4 ? "#ef4444" : "#fbbf24";
        g.fillRect(6, -9, 1, 1);
      }
      g.restore();
    }

    function drawShadowOwl(g, x, y, tSec, flying, w) {
      const rx = Math.round(x), ry = Math.round(y);
      const bloodEyes = w && (w.blood || 0) > 0.42;
      const bodyCol = bloodEyes ? "#070204" : "#070e10";
      const wingCol = bloodEyes ? "#450a0a" : "#18333a";
      const chestCol = bloodEyes ? "#7f1d1d" : "#2b565e";
      const eyeCol = bloodEyes ? "#ef4444" : "#fde68a";

      if (flying) {
        const up = Math.sin(tSec * 28) > 0;
        g.fillStyle = bodyCol;
        g.fillRect(rx - 2, ry - 5, 4, 5);
        g.fillRect(rx - 1, ry, 2, 2);
        g.fillRect(rx - 2, ry - 7, 1, 2);
        g.fillRect(rx + 1, ry - 7, 1, 2);
        // Arched swept wing silhouette + feathered tips
        const wy = up ? ry - 7 : ry - 2;
        g.fillRect(rx - 5, wy, 4, 2);
        g.fillRect(rx + 1, wy, 4, 2);
        g.fillRect(rx - 8, up ? wy - 1 : wy + 1, 3, 1);
        g.fillRect(rx + 5, up ? wy - 1 : wy + 1, 3, 1);
        g.fillStyle = chestCol;
        g.fillRect(rx - 5, wy, 3, 1);
        g.fillRect(rx + 2, wy, 3, 1);
        g.fillStyle = eyeCol;
        g.fillRect(rx - 1, ry - 5, 1, 1);
        g.fillRect(rx + 1, ry - 5, 1, 1);
        return;
      }

      // Perched owl: rounded head/body, folded wings, pale facial brow & chest speckles
      g.fillStyle = bodyCol;
      g.fillRect(rx - 2, ry - 8, 4, 2);
      g.fillRect(rx - 3, ry - 6, 6, 6);
      g.fillRect(rx - 1, ry, 2, 2);
      g.fillRect(rx - 3, ry - 9, 1, 2);
      g.fillRect(rx + 2, ry - 9, 1, 2);
      g.fillStyle = wingCol;
      g.fillRect(rx - 3, ry - 4, 1, 3);
      g.fillRect(rx + 2, ry - 4, 1, 3);
      g.fillStyle = chestCol;
      g.fillRect(rx - 2, ry - 7, 4, 1);
      g.fillRect(rx - 1, ry - 3, 1, 1);
      g.fillRect(rx + 1, ry - 2, 1, 1);
      g.fillStyle = bloodEyes ? "#991b1b" : "#94a3b8";
      g.fillRect(rx, ry - 5, 1, 1);
      const blink = !bloodEyes && Math.sin(tSec * 0.9) > 0.92;
      if (!blink) {
        g.fillStyle = eyeCol;
        g.fillRect(rx - 2, ry - 6, 1, 1);
        g.fillRect(rx + 1, ry - 6, 1, 1);
      }
    }

    /* Gaunt Antlered Nightmare Stalker lurking behind trees during Blood Moon */
    function drawShadowStalker(g, x, y, tSec, alpha, recoiling, seed) {
      if (alpha <= 0.02) return;
      const rx = Math.round(x);
      const ry = Math.round(y + (recoiling ? 4 : 0));
      const sway = Math.round(Math.sin(tSec * 1.4 + seed) * 1);
      const twitch = Math.sin(tSec * 7.5 + seed * 3) > 0.92 ? (seed % 2 === 0 ? 1 : -1) : 0;

      g.save();
      g.globalAlpha = alpha * (recoiling ? 0.42 : 0.94);

      // Elongated gaunt shadow torso, hunched shoulders & long claw arms
      g.fillStyle = "#040103";
      g.fillRect(rx - 2, ry - 12, 1, 12);
      g.fillRect(rx + 1, ry - 12, 1, 12);
      g.fillRect(rx - 3 + sway, ry - 26, 6, 14);
      g.fillRect(rx - 5 + sway, ry - 25, 10, 4);
      // Long crooked arms hanging down toward the mist
      g.fillRect(rx - 5 + sway, ry - 22, 1, 12);
      g.fillRect(rx + 4 + sway, ry - 22, 1, 13);

      // Tilted skull-like head & gnarled branches/antlers
      const hx = rx + sway + twitch;
      const hy = ry - 32;
      g.fillRect(hx - 2, hy, 4, 6);
      // Jagged antlers
      g.fillRect(hx - 3, hy - 3, 1, 3);
      g.fillRect(hx - 5, hy - 6, 2, 3);
      g.fillRect(hx - 6, hy - 8, 1, 2);
      g.fillRect(hx + 2, hy - 3, 1, 3);
      g.fillRect(hx + 3, hy - 6, 2, 3);
      g.fillRect(hx + 5, hy - 8, 1, 2);

      // Subtle blood-red rim along shoulder & antlers
      g.fillStyle = "#6e1420";
      g.fillRect(rx - 4 + sway, ry - 25, 2, 1);
      g.fillRect(hx + 4, hy - 6, 1, 2);

      // Piercing glowing crimson eyes staring out of the dark
      if (!recoiling) {
        g.fillStyle = "rgba(239, 68, 68, 0.34)";
        g.fillRect(hx - 2, hy + 1, 5, 3);
        g.fillStyle = "#fca5a5";
        g.fillRect(hx - 1, hy + 2, 1, 1);
        g.fillRect(hx + 1, hy + 2, 1, 1);
      }
      g.restore();
    }

    function drawMoonOrb(g, mx, my, alpha, tSec, bloodMix, swallowAmt) {
      if (alpha <= 0.01) return;
      const bm = clamp(bloodMix || 0, 0, 1);
      const sw = clamp(swallowAmt || 0, 0, 1);
      const mw = { day: 0, sunset: 0, night: 1 - bm, blood: bm };

      g.save();
      g.globalAlpha = alpha;

      // Ambient silver moonlight halo -> ominous pulsing crimson Nightmare Blood Moon corona
      const haloDim = 1 - sw * 0.65;
      const haloR = (44 + bm * 22 + Math.sin((tSec || 0) * 3.1) * bm * 4) * (1 - sw * 0.18);
      const moonHalo = g.createRadialGradient(mx, my, 5, mx, my, haloR);
      if (bm > 0.4) {
        moonHalo.addColorStop(0.0, `rgba(239, 68, 68, ${(0.52 * bm * haloDim).toFixed(3)})`);
        moonHalo.addColorStop(0.35, `rgba(185, 28, 28, ${(0.30 * bm * haloDim).toFixed(3)})`);
        moonHalo.addColorStop(0.72, `rgba(110, 12, 24, ${(0.12 * bm * haloDim).toFixed(3)})`);
        moonHalo.addColorStop(1.0, "rgba(95, 10, 20, 0)");
      } else {
        moonHalo.addColorStop(0, `rgba(186, 230, 253, ${(0.18 * haloDim).toFixed(3)})`);
        moonHalo.addColorStop(0.45, `rgba(148, 197, 232, ${(0.08 * haloDim).toFixed(3)})`);
        moonHalo.addColorStop(1, "rgba(148, 197, 232, 0)");
      }
      g.fillStyle = moonHalo;
      g.beginPath();
      g.arc(mx, my, haloR, 0, Math.PI * 2);
      g.fill();

      // Pixel moon disc: silver crescent (bm=0) -> scarred crimson nightmare Blood Moon (bm=1)
      const rx = Math.round(mx), ry = Math.round(my);
      const eyeCycle = Math.sin((tSec || 0) * 0.85);
      const slitW = eyeCycle > 0.65 ? 1.8 : eyeCycle < -0.75 ? 0.6 : 1.1;
      for (let dy = -15; dy <= 15; dy++) {
        for (let dx = -15; dx <= 15; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 14) continue;
          const cut = Math.hypot(dx - 5.4, dy + 2.6) <= 11.2;
          const cr = hash((dx + 20) * 31 + (dy + 20) * 17);
          const craterDark = (Math.hypot(dx + 3, dy - 3) < 3.4) || (Math.hypot(dx - 4, dy + 4) < 2.6) || (Math.hypot(dx - 5, dy - 4) < 2.2) || cr > 0.84;
          const isSlitEye = bm > 0.35 && Math.abs(dy) <= 6 && (Math.abs(dx) <= slitW * (1 - Math.abs(dy) / 7.2));
          const isCrack = bm > 0.35 && (
            (Math.abs(dx + dy * 0.45 - 3) < 0.7 && dy < -2 && dy > -11) ||
            (Math.abs(dx - dy * 0.55 + 4) < 0.7 && dy > 2 && dy < 11)
          );

          if (!cut) {
            if (isSlitEye) {
              g.fillStyle = "#090104";
            } else if (isCrack) {
              g.fillStyle = "#2b050b";
            } else if (d > 11.8) {
              g.fillStyle = mixHex("#93c5fd", "#93c5fd", "#93c5fd", mw, "#f87171");
            } else if (craterDark) {
              g.fillStyle = mixHex("#cbd5e1", "#cbd5e1", "#cbd5e1", mw, "#5c0a12");
            } else {
              g.fillStyle = mixHex("#e2e8f0", "#e2e8f0", "#e2e8f0", mw, "#dc2626");
            }
            g.fillRect(rx + dx, ry + dy, 1, 1);
          } else {
            if (bm > 0.04) {
              g.save();
              g.globalAlpha = alpha * bm;
              if (isSlitEye) {
                g.fillStyle = "#090104";
              } else if (isCrack) {
                g.fillStyle = "#2b050b";
              } else {
                g.fillStyle = d > 12.2 ? "#ef4444" : craterDark ? "#3b060d" : "#991b1b";
              }
              g.fillRect(rx + dx, ry + dy, 1, 1);
              g.restore();
            } else if (d <= 13.4) {
              g.fillStyle = "rgba(100, 116, 139, 0.11)";
              g.fillRect(rx + dx, ry + dy, 1, 1);
            }
          }
        }
      }

      // Faint ominous iris ember inside the Blood Moon slit + slow weeping blood droplets
      if (bm > 0.45 && sw < 0.5) {
        g.save();
        g.globalAlpha = alpha * bm;
        g.fillStyle = "#fca5a5";
        g.fillRect(rx, ry - 1, 1, 2);
        [
          [-7, 0.9, 9],
          [-2, 1.3, 12],
          [5, 1.1, 10]
        ].forEach(([ox, sp, span], di) => {
          const dropY = Math.floor((((tSec || 0) * sp + di * 0.37) % 1) * span);
          g.fillStyle = dropY > span - 3 ? "#7f1d1d" : "#dc2626";
          g.fillRect(rx + ox, ry + 13 + dropY, 1, 2);
        });
        g.restore();
      }

      // Shadow-Maw Eclipse Animation ("something swallows it" right before the plunge!)
      if (sw > 0.02) {
        const jawClose = clamp(sw * 1.15, 0, 1);
        const biteDepth = Math.round(jawClose * 17);
        const mawTint = bm > 0.3 ? "#dc2626" : "#7c3aed";

        // Outer dark shadow aura enveloping the orb
        g.fillStyle = `rgba(4, 2, 10, ${(0.88 * sw).toFixed(2)})`;
        for (let dy = -16; dy <= 16; dy++) {
          for (let dx = -17; dx <= 17; dx++) {
            const d = Math.hypot(dx * 0.94, dy);
            if (d > 16.2) continue;
            const inTopJaw = dy <= -16 + biteDepth + ((Math.abs(dx) % 5 === 0) ? 2 : 0);
            const inBotJaw = dy >= 16 - biteDepth - ((Math.abs(dx + 2) % 5 === 0) ? 2 : 0);
            if (inTopJaw || inBotJaw) {
              g.fillRect(rx + dx, ry + dy, 1, 1);
            }
          }
        }
        // Jagged shadow rim & glowing eyes on upper shadow crest
        if (jawClose > 0.28) {
          g.fillStyle = mawTint;
          [-7, -2, 3, 8].forEach((tx) => {
            g.fillRect(rx + tx, ry - 16 + biteDepth, 2, 1);
            g.fillRect(rx + tx + 1, ry + 15 - biteDepth, 2, 1);
          });
          if (jawClose > 0.45) {
            g.fillStyle = "#f43f5e";
            g.fillRect(rx - 5, ry - 11 + Math.round(jawClose * 4), 2, 1);
            g.fillRect(rx + 4, ry - 11 + Math.round(jawClose * 4), 2, 1);
          }
        }
      }

      g.restore();
    }

    function drawSunOrb(g, sx, sy, alpha, tSec, sunsetMix) {
      if (alpha <= 0.01) return;
      g.save();
      g.globalAlpha = alpha;
      const sm = clamp(sunsetMix || 0, 0, 1);
      const pulse = 54 + sm * 14 + Math.sin(tSec * 2.2) * 3;
      const sunHalo = g.createRadialGradient(sx, sy, 6, sx, sy, pulse);
      sunHalo.addColorStop(0.0, sm > 0.4 ? "rgba(254, 240, 138, 0.72)" : "rgba(255, 251, 220, 0.65)");
      sunHalo.addColorStop(0.34, sm > 0.4 ? "rgba(251, 146, 60, 0.42)" : "rgba(254, 240, 138, 0.30)");
      sunHalo.addColorStop(0.70, sm > 0.4 ? "rgba(234, 88, 12, 0.18)" : "rgba(251, 191, 36, 0.12)");
      sunHalo.addColorStop(1.0, "rgba(234, 88, 12, 0)");
      g.fillStyle = sunHalo;
      g.beginPath();
      g.arc(sx, sy, pulse, 0, Math.PI * 2);
      g.fill();

      const sw = { day: 1 - sm, sunset: sm, night: 0 };
      const cCore = mixHex("#fffbeb", "#fef08a", "#fffbeb", sw);
      const cMid = mixHex("#fef08a", "#fb923c", "#fef08a", sw);
      const cEdge = mixHex("#fbbf24", "#ea580c", "#fbbf24", sw);

      for (let dy = -14; dy <= 14; dy++) {
        for (let dx = -14; dx <= 14; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 12.5) {
            g.fillStyle = d < 6.5 ? cCore : d < 10.5 ? cMid : cEdge;
            g.fillRect(Math.round(sx + dx), Math.round(sy + dy), 1, 1);
          }
        }
      }
      if (sm < 0.75) {
        const rx = Math.round(sx), ry = Math.round(sy);
        g.fillStyle = `rgba(254, 240, 138, ${(0.78 * (1 - sm)).toFixed(2)})`;
        g.fillRect(rx - 18, ry, 4, 1);
        g.fillRect(rx + 15, ry, 4, 1);
        g.fillRect(rx, ry - 18, 1, 4);
        g.fillRect(rx, ry + 15, 1, 4);
      }
      g.restore();
    }

    /* Hovering Recon Drone patrolling the upper midnight sky (supports shutdown/falling/recovery) */
    function drawHoverDrone(g, x, y, vx, tSec, dState, bloodAmt) {
      const mode = dState ? dState.mode : "patrol";
      const powered = mode === "patrol" || mode === "recovering";
      const redAlert = (bloodAmt || 0) > 0.45;
      const rx = Math.round(x), ry = Math.round(y);
      const tilt = mode === "falling"
        ? Math.round(Math.sin(tSec * 20) * 2)
        : (vx > 0.35 ? 1 : vx < -0.35 ? -1 : 0);
      const spin = Math.floor(tSec * (mode === "recovering" ? 48 : 28)) % 3;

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
      g.fillRect(-10, lArmY - 1, 2, 2);
      g.fillRect(8, rArmY - 1, 2, 2);

      if (powered) {
        // Rapidly spinning pixel rotor blurs
        const bladeW = spin === 0 ? 7 : spin === 1 ? 5 : 9;
        const halfB = bladeW >> 1;
        g.fillStyle = redAlert ? "rgba(252, 165, 165, 0.55)" : "rgba(186, 230, 253, 0.55)";
        g.fillRect(-9 - halfB, lArmY - 2, bladeW, 1);
        g.fillRect(9 - halfB, rArmY - 2, bladeW, 1);
        g.fillStyle = "rgba(148, 163, 184, 0.36)";
        g.fillRect(-4 - (halfB >> 1), lArmY - 3, Math.max(3, bladeW - 2), 1);
        g.fillRect(4 - (halfB >> 1), rArmY - 3, Math.max(3, bladeW - 2), 1);
      } else {
        // Stopped static rotor blades during shutdown & freefall
        g.fillStyle = "#1e293b";
        g.fillRect(-12, lArmY - 2, 5, 1);
        g.fillRect(7, rArmY - 2, 5, 1);
      }

      // Sleek armored drone chassis & moonlit top trim
      g.fillStyle = "#080f18";
      g.fillRect(-6, -2, 12, 4);
      g.fillStyle = "#1e293b";
      g.fillRect(-5, -2, 10, 3);
      g.fillStyle = redAlert ? "#6e1b26" : "#475569";
      g.fillRect(-4, -2, 8, 1);
      g.fillStyle = "#334155";
      g.fillRect(-1, -4, 2, 2);

      // Compact underside optical gimbal pod
      g.fillStyle = "#0f172a";
      g.fillRect(-2, 2, 4, 2);
      g.fillStyle = powered ? (redAlert ? "#ef4444" : "#5eead4") : "#1e293b";
      g.fillRect(-1, 3, 2, 1);

      // Recovery thruster glow underneath when catching itself before ground impact
      if (mode === "recovering") {
        g.fillStyle = redAlert ? "rgba(239, 68, 68, 0.55)" : "rgba(94, 234, 212, 0.55)";
        g.fillRect(-3, 4, 6, 2);
        g.fillStyle = redAlert ? "#fecaca" : "#e0f2fe";
        g.fillRect(-1, 4, 2, 1);
      }

      // Navigation strobes (off when shut down, faint fault blink right on power loss)
      if (powered) {
        const navOn = Math.sin(tSec * (redAlert ? 9.5 : 5.2)) > -0.25;
        if (navOn) {
          g.fillStyle = "#ef4444";
          g.fillRect(-10, lArmY + 1, 1, 1);
          g.fillStyle = redAlert ? "#ef4444" : "#22c55e";
          g.fillRect(9, rArmY + 1, 1, 1);
        }
        if (Math.floor(tSec * 3.0) % 4 === 0) {
          g.fillStyle = redAlert ? "#fca5a5" : "#bae6fd";
          g.fillRect(0, -4, 1, 1);
        }
      } else if (mode === "shutdown" && dState && dState.t < 0.35 && Math.floor(tSec * 22) % 2 === 0) {
        g.fillStyle = "#ef4444";
        g.fillRect(0, -4, 1, 1);
      }

      g.restore();
    }

    /* Full-canvas pixel-art Wendigo-Skull Nightmare Jumpscare */
    function drawHorrorJumpscare(g, phaseT, dur, tSec) {
      const p = clamp(phaseT / dur, 0, 1);
      const lunge = p < 0.20 ? (p / 0.20) : 1;
      const scale = lerp(0.28, 1.38, 1 - Math.pow(1 - lunge, 3)) + Math.sin(tSec * 52) * 0.05;
      const shakeMag = p < 0.14 ? 10 : 7;
      const sx = Math.round((Math.sin(tSec * 73.1) + Math.cos(tSec * 41.7)) * 0.5 * shakeMag);
      const sy = Math.round((Math.cos(tSec * 67.3) - Math.sin(tSec * 37.9)) * 0.5 * shakeMag);

      // Strobing obsidian & blood-crimson backdrop
      const strobe = Math.floor(tSec * 28) % 4;
      g.fillStyle = p < 0.07 ? "#7f1d1d" : strobe === 0 ? "#240208" : strobe === 2 ? "#0e0104" : "#030002";
      g.fillRect(0, 0, PW, PH);

      // Radial crimson shock halo behind the entity
      const jGrad = g.createRadialGradient(PW * 0.5 + sx, PH * 0.5 + sy, 12, PW * 0.5 + sx, PH * 0.5 + sy, 260);
      jGrad.addColorStop(0.0, "rgba(220, 38, 38, 0.42)");
      jGrad.addColorStop(0.55, "rgba(127, 29, 29, 0.18)");
      jGrad.addColorStop(1.0, "rgba(3, 0, 2, 0)");
      g.fillStyle = jGrad;
      g.fillRect(0, 0, PW, PH);

      g.save();
      g.translate(Math.round(PW * 0.5 + sx), Math.round(PH * 0.48 + sy));
      g.scale(scale, scale);

      // Giant gnarled dead antlers spreading across the top frame
      const drawAntler = (dir) => {
        g.fillStyle = "#080104";
        g.fillRect(dir * 34, -108, dir * 16, 48);
        g.fillRect(dir * 46, -138, dir * 14, 42);
        g.fillRect(dir * 58, -162, dir * 12, 36);
        g.fillRect(dir * 72, -132, dir * 32, 12);
        g.fillRect(dir * 96, -158, dir * 14, 34);
        g.fillRect(dir * 20, -134, dir * 18, 12);
        g.fillRect(dir * 16, -156, dir * 10, 26);
        g.fillStyle = "#4c0a16";
        g.fillRect(dir * 48, -136, dir * 4, 36);
        g.fillRect(dir * 76, -130, dir * 24, 3);
      };
      drawAntler(-1);
      drawAntler(1);

      // Shoulders & outstretched clawed hands lunging inward at the viewer
      g.fillStyle = "#050103";
      g.fillRect(-146, 36, 292, 120);
      g.fillRect(-190, 12, 48, 92);
      g.fillRect(142, 12, 48, 92);
      g.fillStyle = "#7f1d1d";
      [-158, -142, -126, 122, 138, 154].forEach((cx) => {
        g.fillRect(cx, 0, 6, 22);
        g.fillStyle = "#fecaca";
        g.fillRect(cx + 1, -6, 3, 8);
        g.fillStyle = "#7f1d1d";
      });

      // Pale bone-crimson skull cranium & sunken cheekbones
      g.fillStyle = "#0b0205";
      g.fillRect(-74, -92, 148, 114);
      g.fillStyle = "#2b070e";
      g.fillRect(-68, -86, 136, 102);
      g.fillStyle = "#5c111d";
      g.fillRect(-58, -80, 116, 44);
      g.fillRect(-66, -24, 32, 32);
      g.fillRect(34, -24, 32, 32);
      g.fillStyle = "#991b1b";
      g.fillRect(-48, -76, 96, 10);
      g.fillRect(-60, -22, 20, 12);
      g.fillRect(40, -22, 20, 12);
      g.fillStyle = "#fca5a5";
      g.fillRect(-44, -76, 88, 3);

      // Deep hollow black eye sockets with tiny razor-bright glowing eyes
      g.fillStyle = "#000000";
      g.fillRect(-54, -56, 40, 32);
      g.fillRect(14, -56, 40, 32);
      g.fillRect(-10, -22, 20, 26); // torn nasal cavity
      const jitterEye = Math.floor(tSec * 40) % 2 === 0 ? 1 : -1;
      g.fillStyle = "rgba(239, 68, 68, 0.55)";
      g.fillRect(-42, -46, 16, 12);
      g.fillRect(26, -46, 16, 12);
      g.fillStyle = "#ef4444";
      g.fillRect(-38, -44, 8, 8);
      g.fillRect(30, -44, 8, 8);
      g.fillStyle = "#ffffff";
      g.fillRect(-36 + jitterEye, -42, 4, 4);
      g.fillRect(32 - jitterEye, -42, 4, 4);

      // Gaping abyssal lower jaw & jagged fangs
      const jawOpen = 62 + Math.round(Math.sin(tSec * 48) * 6);
      g.fillStyle = "#000000";
      g.fillRect(-58, 4, 116, jawOpen + 30);
      g.fillStyle = "#3f0913";
      g.fillRect(-64, jawOpen + 18, 128, 22);
      g.fillStyle = "#7f1d1d";
      g.fillRect(-56, jawOpen + 22, 112, 10);

      // Upper & lower rows of razor fangs
      for (let fx = -48; fx <= 42; fx += 12) {
        const len = (Math.abs(fx) === 36 || Math.abs(fx) === 12) ? 24 : 17;
        g.fillStyle = "#fff1f2";
        g.fillRect(fx, 4, 7, len);
        g.fillStyle = "#dc2626";
        g.fillRect(fx + 2, 4 + len - 5, 3, 6);

        g.fillStyle = "#fecaca";
        g.fillRect(fx + 3, jawOpen + 22 - len, 6, len);
        g.fillStyle = "#b91c1c";
        g.fillRect(fx + 4, jawOpen + 20 - len, 2, 5);
      }
      g.restore();

      // Jagged crimson static scratches across the viewport edge
      for (let i = 0; i < 18; i++) {
        const y = Math.floor(hash(i * 31 + Math.floor(tSec * 45)) * PH);
        const w = 40 + Math.floor(hash(i * 19 + Math.floor(tSec * 30)) * 180);
        const x = Math.floor(hash(i * 47 + Math.floor(tSec * 33)) * (PW - w));
        g.fillStyle = i % 3 === 0 ? "rgba(255, 255, 255, 0.35)" : "rgba(220, 38, 38, 0.45)";
        g.fillRect(x, y, w, 1);
      }
    }

    /* Retro pixel-art CRT tear & chromatic glitch overlay (optionally bleeding revealBuf strips) */
    function applyPixelGlitchEffect(g, scratchCtx, intensity, tSec, revealBuf) {
      const amt = clamp(intensity, 0, 1);
      if (amt <= 0.01) return;
      scratchCtx.clearRect(0, 0, PW, PH);
      scratchCtx.drawImage(pxBuf, 0, 0);

      const frameSeed = Math.floor(tSec * 34);
      const sliceCount = Math.round(10 + amt * 22);
      for (let i = 0; i < sliceCount; i++) {
        const sy = Math.floor(hash(i * 23 + frameSeed * 7) * (PH - 14));
        const sh = 2 + Math.floor(hash(i * 11 + frameSeed * 13) * (6 + amt * 16));
        const dx = Math.round((hash(i * 37 + frameSeed * 5) - 0.5) * (14 + amt * 64));
        if (revealBuf && hash(i * 53 + frameSeed) < amt * 0.58) {
          g.drawImage(revealBuf, 0, sy, PW, sh, dx, sy, PW, sh);
        } else {
          g.drawImage(scratchCtx.canvas, 0, sy, PW, sh, dx, sy, PW, sh);
        }
        if (hash(i * 61 + frameSeed) > 0.45) {
          g.fillStyle = i % 2 === 0
            ? `rgba(239, 68, 68, ${(0.28 * amt).toFixed(2)})`
            : `rgba(56, 189, 248, ${(0.28 * amt).toFixed(2)})`;
          g.fillRect(0, sy, PW, Math.max(1, sh >> 1));
        }
      }

      // Scattered corrupted pixel blocks & horizontal static dropout bars
      const blocks = Math.round(6 + amt * 26);
      for (let b = 0; b < blocks; b++) {
        const bx = Math.floor(hash(b * 41 + frameSeed * 9) * (PW - 36));
        const by = Math.floor(hash(b * 19 + frameSeed * 17) * (PH - 8));
        const bw = 10 + Math.floor(hash(b * 71 + frameSeed) * 44);
        const bh = 1 + Math.floor(hash(b * 83 + frameSeed) * 3);
        g.fillStyle = b % 4 === 0
          ? `rgba(224, 242, 254, ${(0.55 * amt).toFixed(2)})`
          : b % 2 === 0
            ? `rgba(239, 68, 68, ${(0.52 * amt).toFixed(2)})`
            : `rgba(4, 7, 13, ${(0.72 * amt).toFixed(2)})`;
        g.fillRect(bx, by, bw, bh);
      }
    }

    function createBloodHorrorState() {
      return {
        elapsed: 0,
        phase: "escalating", // "escalating" | "darkness" | "jumpscare" | "glitch"
        phaseT: 0,
        gone: {
          scout: false,
          r2: false,
          porter: false,
          r3: false,
          saboteur: false,
          r1: false,
          hunter: false,
          drone: false,
          tower: false,
          carLightsOut: false,
          wildlife: false
        },
        fireOut: false,
        glitchSnapDone: false
      };
    }

    /* =========================================================================
       3. VOLUMETRIC FLASHLIGHT CONES, CAMPFIRE GLOW & WOODLAND FOG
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
      vx: 0,
      vy: 0,
      mode: "patrol",
      t: 0,
      smokeAcc: 0
    };

    const sceneState = {
      skyMode: "day",
      weights: { day: 1, sunset: 0, night: 0, blood: 0 },
      orbit: {
        active: false,
        from: "day",
        to: "day",
        fromWeights: { day: 1, sunset: 0, night: 0, blood: 0 },
        p: 0,
        duration: 2.35
      },
      car: {
        phase: "parked",
        x: 502,
        y: 255,
        vx: 0,
        t: 0,
        wheelSpin: 0,
        smokeAcc: 0
      },
      bats: [
        { x0: 190, y0: 112, sp: 16,  flap: 11, amp: 5, x: 190, y: 112, scared: false, gone: false, vx: 0, vy: 0, scaredT: 0 },
        { x0: 360, y0: 66,  sp: -13, flap: 9,  amp: 4, x: 360, y: 66,  scared: false, gone: false, vx: 0, vy: 0, scaredT: 0 }
      ],
      treeBat: {
        x0: 134, y0: 194, x: 134, y: 194,
        scared: false, gone: false, vx: 0, vy: 0, scaredT: 0
      },
      poachers: {
        scout:    { react: 0, dur: 1.45, x: 236, y: 266 },
        hunter:   { react: 0, dur: 1.55, x: 270, y: 262 },
        porter:   { react: 0, dur: 1.65, x: 356, y: 263 },
        saboteur: { react: 0, dur: 1.75, x: 392, y: 267 }
      },
      fireFlare: 0,
      ripples: [],
      bloodHorror: createBloodHorrorState(),
      postGlitchT: 0
    };

    function resetNocturnalWildlife() {
      sceneState.bats.forEach((b) => { b.scared = false; b.gone = false; b.x = b.x0; b.y = b.y0; });
      const tb = sceneState.treeBat;
      tb.scared = false; tb.gone = false; tb.x = tb.x0; tb.y = tb.y0;
    }

    function setSkyMode(nextMode, duration = 2.35) {
      if (nextMode !== "day" && nextMode !== "sunset" && nextMode !== "night" && nextMode !== "blood") return;
      if (sceneState.bloodHorror.phase !== "escalating") return;
      if (sceneState.skyMode === nextMode && !sceneState.orbit.active) return;
      if (sceneState.orbit.active && sceneState.orbit.to === nextMode) return;

      const prevMode = sceneState.skyMode;
      sceneState.skyMode = nextMode;
      sceneState.postGlitchT = 0;
      homeEl.classList.toggle("day-mode", nextMode === "day");
      homeEl.classList.toggle("sunset-mode", nextMode === "sunset");
      homeEl.classList.toggle("blood-mode", nextMode === "blood");

      if (reducedMotion) {
        sceneState.orbit.active = false;
        sceneState.orbit.from = nextMode;
        sceneState.orbit.to = nextMode;
        sceneState.weights = {
          day: nextMode === "day" ? 1 : 0,
          sunset: nextMode === "sunset" ? 1 : 0,
          night: nextMode === "night" ? 1 : 0,
          blood: nextMode === "blood" ? 1 : 0
        };
        if (nextMode !== "day") resetNocturnalWildlife();
        renderFrame(2.4, 0, homeCanvas, false);
      } else {
        sceneState.orbit.active = true;
        sceneState.orbit.from = prevMode;
        sceneState.orbit.to = nextMode;
        sceneState.orbit.fromWeights = { ...sceneState.weights };
        sceneState.orbit.duration = duration;
        sceneState.orbit.p = 0;
      }
    }

    const DEPTH_TO_SKY = { "1": "day", "2": "sunset", "3": "night" };
    homeEl.querySelectorAll(".difficulty[data-depth]").forEach((btn) => {
      const mode = DEPTH_TO_SKY[btn.dataset.depth];
      if (!mode) return;
      btn.addEventListener("mouseenter", () => setSkyMode(mode, 1.85));
      btn.addEventListener("focus", () => setSkyMode(mode, 1.85));
    });

    function getCelestialPositions() {
      const orb = sceneState.orbit;
      const p = orb.active ? orb.p : 0;
      const ease = p * p * (3 - 2 * p);
      let moonAng = MOON_REST_ANGLE, sunAng = RISE_ANGLE;
      let moonAlpha = 1, sunAlpha = 0, bloodMix = 0, swallowAmt = 0, moonDropY = 0;

      if (orb.active) {
        const key = `${orb.from}->${orb.to}`;
        if (key === "night->blood") {
          // Moves along the orbital arc at the exact same cycle speed as other transitions,
          // suddenly drops down behind the ridge mid-arc, then rises back up as the Blood Moon
          moonAng = lerp(MOON_REST_ANGLE, BLOOD_REST_ANGLE, ease);
          swallowAmt = 0;
          if (p < 0.36) {
            moonDropY = 0;
            bloodMix = 0;
          } else if (p < 0.48) {
            const u = (p - 0.36) / 0.12;
            moonDropY = 132 * (u * u);
            bloodMix = clamp((p - 0.45) / 0.03, 0, 1);
          } else if (p < 0.72) {
            const u = (p - 0.48) / 0.24;
            moonDropY = 132 * Math.pow(1 - u, 2.2);
            bloodMix = 1;
          } else {
            moonDropY = 0;
            bloodMix = 1;
          }
          moonAlpha = 1;
          sunAlpha = 0;
        } else if (key === "blood->night") {
          moonAng = lerp(BLOOD_REST_ANGLE, MOON_REST_ANGLE, ease);
          bloodMix = 1 - ease;
          moonAlpha = 1;
          sunAlpha = 0;
        } else if (key === "blood->day") {
          moonAng = lerp(BLOOD_REST_ANGLE, SET_ANGLE, ease);
          sunAng = lerp(RISE_ANGLE, REST_ANGLE, ease);
          moonAlpha = clamp(1 - Math.max(0, (ease - 0.55) / 0.35), 0, 1);
          sunAlpha = clamp(ease / 0.25, 0, 1);
          bloodMix = 1;
        } else if (key === "blood->sunset") {
          moonAng = lerp(BLOOD_REST_ANGLE, SET_ANGLE, ease);
          sunAng = lerp(RISE_ANGLE, SUNSET_ANGLE, ease);
          moonAlpha = clamp(1 - Math.max(0, (ease - 0.55) / 0.35), 0, 1);
          sunAlpha = clamp(ease / 0.25, 0, 1);
          bloodMix = 1;
        } else if (key === "night->day") {
          moonAng = lerp(MOON_REST_ANGLE, SET_LEFT_ANGLE, ease);
          sunAng = lerp(RISE_ANGLE, REST_ANGLE, ease);
          moonAlpha = clamp(1 - Math.max(0, (ease - 0.45) / 0.35), 0, 1);
          sunAlpha = clamp(ease / 0.25, 0, 1);
          bloodMix = 0;
        } else if (key === "night->sunset") {
          moonAng = lerp(MOON_REST_ANGLE, SET_LEFT_ANGLE, ease);
          sunAng = lerp(RISE_ANGLE, SUNSET_ANGLE, ease);
          moonAlpha = clamp(1 - Math.max(0, (ease - 0.45) / 0.35), 0, 1);
          sunAlpha = clamp(ease / 0.25, 0, 1);
          bloodMix = 0;
        } else if (key === "day->sunset") {
          sunAng = lerp(REST_ANGLE, SUNSET_ANGLE, ease);
          moonAng = SET_ANGLE;
          sunAlpha = 1;
          moonAlpha = 0;
        } else if (key === "sunset->day") {
          sunAng = lerp(SUNSET_ANGLE, REST_ANGLE, ease);
          moonAng = SET_ANGLE;
          sunAlpha = 1;
          moonAlpha = 0;
        } else if (key === "sunset->night") {
          sunAng = lerp(SUNSET_ANGLE, SET_ANGLE, ease);
          moonAng = lerp(SET_LEFT_ANGLE, MOON_REST_ANGLE, ease);
          sunAlpha = clamp(1 - Math.max(0, (ease - 0.55) / 0.35), 0, 1);
          moonAlpha = clamp(ease / 0.30, 0, 1);
          bloodMix = 0;
        } else if (key === "day->night") {
          sunAng = lerp(REST_ANGLE, SET_ANGLE, ease);
          moonAng = lerp(SET_LEFT_ANGLE, MOON_REST_ANGLE, ease);
          sunAlpha = clamp(1 - Math.max(0, (ease - 0.55) / 0.35), 0, 1);
          moonAlpha = clamp(ease / 0.30, 0, 1);
          bloodMix = 0;
        } else if (key === "day->blood" || key === "sunset->blood") {
          const fromSun = orb.from === "sunset" ? SUNSET_ANGLE : REST_ANGLE;
          sunAng = lerp(fromSun, SET_ANGLE, ease);
          moonAng = lerp(RISE_ANGLE, BLOOD_REST_ANGLE, ease);
          sunAlpha = clamp(1 - Math.max(0, (ease - 0.55) / 0.35), 0, 1);
          moonAlpha = clamp(ease / 0.25, 0, 1);
          bloodMix = 1;
        }
      } else if (sceneState.skyMode === "day") {
        sunAng = REST_ANGLE;
        moonAng = SET_ANGLE;
        moonAlpha = 0;
        sunAlpha = 1;
      } else if (sceneState.skyMode === "sunset") {
        sunAng = SUNSET_ANGLE;
        moonAng = SET_ANGLE;
        moonAlpha = 0;
        sunAlpha = 1;
      } else if (sceneState.skyMode === "blood") {
        moonAng = BLOOD_REST_ANGLE;
        sunAng = RISE_ANGLE;
        moonAlpha = 1;
        sunAlpha = 0;
        bloodMix = 1;
      } else {
        moonAng = MOON_REST_ANGLE;
        sunAng = RISE_ANGLE;
        moonAlpha = 1;
        sunAlpha = 0;
        bloodMix = 0;
      }

      const moonPt = orbitPoint(moonAng);
      moonPt.y += moonDropY;
      return {
        moon: moonPt,
        sun: orbitPoint(sunAng),
        moonAng,
        sunAng,
        moonAlpha,
        sunAlpha,
        bloodMix,
        swallowAmt
      };
    }

    function eventToPixel(e) {
      const rect = homeCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const scale = Math.max(rect.width / OUT_W, rect.height / OUT_H);
      const renW = OUT_W * scale, renH = OUT_H * scale;
      const offX = (rect.width - renW) * 0.5, offY = (rect.height - renH) * 0.5;
      const cx = (e.clientX - rect.left - offX) / scale;
      const cy = (e.clientY - rect.top - offY) / scale;
      return {
        px: clamp((cx / OUT_W) * PW, 0, PW),
        py: clamp((cy / OUT_H) * PH, 0, PH)
      };
    }

    function isOverDomButton(target) {
      return Boolean(target && target.closest && target.closest("button, a, input, select, label, .sector-meta"));
    }

    function hitTestInteractive(px, py) {
      const isBloodActive = sceneState.skyMode === "blood" && !sceneState.orbit.active;
      const bh = sceneState.bloodHorror;
      if (isBloodActive && bh.phase !== "escalating") return null;

      const w = sceneState.weights;
      const duskAmt = w.night + (w.blood || 0) + w.sunset * 0.55;
      if (duskAmt > 0.2) {
        const tb = sceneState.treeBat;
        if (!tb.scared && !tb.gone && Math.hypot(px - tb.x, py - (tb.y - 4)) <= 18) {
          return { kind: "treeBat", bat: tb };
        }
        for (const bat of sceneState.bats) {
          if (!bat.scared && !bat.gone && Math.hypot(px - bat.x, py - bat.y) <= 20) {
            return { kind: "bat", bat };
          }
        }
      }
      const cel = getCelestialPositions();
      if (!sceneState.orbit.active) {
        if (cel.moonAlpha > 0.25 && Math.hypot(px - cel.moon.x, py - cel.moon.y) <= 24) {
          return { kind: "moon" };
        }
        if (cel.sunAlpha > 0.25 && Math.hypot(px - cel.sun.x, py - cel.sun.y) <= 24) {
          return { kind: "moon" };
        }
      }
      if (!bh.gone.drone && droneState.mode === "patrol" && Math.hypot(px - droneState.x, py - droneState.y) <= 18) {
        return { kind: "drone" };
      }
      const car = sceneState.car;
      if (car.phase === "parked" && px >= car.x - 6 && px <= car.x + 60 && py >= car.y - 6 && py <= car.y + 28) {
        return { kind: "car" };
      }
      for (const pKind of ["scout", "hunter", "porter", "saboteur"]) {
        if (bh.gone[pKind]) continue;
        const p = sceneState.poachers[pKind];
        if (Math.abs(px - p.x) <= 13 && py >= p.y - 25 && py <= p.y + 5) {
          return { kind: "poacher", poacherKind: pKind, state: p };
        }
      }
      if (isRiverWaterPoint(px, py)) {
        return { kind: "water" };
      }
      return null;
    }

    hasSceneInteractiveHit = (e) => {
      if (isOverDomButton(e.target)) return false;
      const coords = eventToPixel(e);
      return Boolean(coords && hitTestInteractive(coords.px, coords.py));
    };

    function clientToPixel(e) {
      const coords = eventToPixel(e);
      if (!coords) return;
      pointer.x = coords.px;
      pointer.y = coords.py;
      pointer.active = true;
      pointer.lastMove = performance.now();

      if (isOverDomButton(e.target)) {
        homeEl.style.cursor = "";
      } else {
        homeEl.style.cursor = hitTestInteractive(coords.px, coords.py) ? "pointer" : "";
      }
    }

    homeEl.addEventListener("mousemove", clientToPixel);
    homeEl.addEventListener("mouseleave", () => {
      pointer.active = false;
      homeEl.style.cursor = "";
    });
    homeEl.addEventListener("click", (e) => {
      if (isOverDomButton(e.target)) return;
      const coords = eventToPixel(e);
      if (!coords) return;
      const hit = hitTestInteractive(coords.px, coords.py);
      if (!hit) return;

      if (hit.kind === "drone") {
        droneState.mode = "shutdown";
        droneState.t = 0;
        droneState.vy = 0;
        droneState.smokeAcc = 0;
        for (let i = 0; i < 8; i++) {
          particles.push({
            kind: i % 2 === 0 ? "spark" : "ember",
            x: droneState.x + (Math.random() - 0.5) * 8,
            y: droneState.y + (Math.random() - 0.5) * 4,
            vx: (Math.random() - 0.5) * 48,
            vy: -14 + (Math.random() - 0.5) * 32,
            life: 0,
            max: 0.48
          });
        }
        homeEl.style.cursor = "";
      } else if (hit.kind === "water") {
        sceneState.ripples.push({ x: coords.px, y: coords.py, life: 0, max: 1.45 });
        if (sceneState.ripples.length > 14) sceneState.ripples.shift();
        for (let i = 0; i < 4; i++) {
          particles.push({
            kind: "splash",
            x: coords.px + (Math.random() - 0.5) * 4,
            y: coords.py - 1,
            vx: (Math.random() - 0.5) * 26,
            vy: -26 - Math.random() * 18,
            life: 0,
            max: 0.42
          });
        }
      } else if (hit.kind === "car") {
        sceneState.car.phase = "starting";
        sceneState.car.t = 0;
        sceneState.car.vx = 0;
        homeEl.style.cursor = "";
      } else if (hit.kind === "bat" || hit.kind === "treeBat") {
        const bat = hit.bat;
        bat.scared = true;
        bat.scaredT = 0;
        const dir = bat.x >= coords.px ? 1 : -1;
        bat.vx = dir * (hit.kind === "treeBat" ? 78 : 105);
        bat.vy = hit.kind === "treeBat" ? -78 : -82;
        homeEl.style.cursor = "";
      } else if (hit.kind === "poacher") {
        const pKind = hit.poacherKind;
        const ps = hit.state;
        ps.react = ps.dur;
        if (pKind === "scout") {
          // Scout hops and fires a glowing amber-red warning flare upward
          particles.push({
            kind: "flare",
            x: ps.x + 2,
            y: ps.y - 17,
            vx: -10 + Math.random() * 6,
            vy: -108,
            life: 0,
            max: 1.25
          });
          for (let i = 0; i < 5; i++) {
            particles.push({
              kind: "ember",
              x: ps.x + 2,
              y: ps.y - 16,
              vx: (Math.random() - 0.5) * 28,
              vy: -32 - Math.random() * 24,
              life: 0,
              max: 0.65
            });
          }
        } else if (pKind === "hunter") {
          // Hunter stokes the fire, boosting flames & erupting golden embers
          sceneState.fireFlare = 1.45;
          for (let i = 0; i < 12; i++) {
            particles.push({
              kind: "ember",
              x: campX + (Math.random() - 0.5) * 10,
              y: campY - 6,
              vx: (Math.random() - 0.5) * 26,
              vy: -34 - Math.random() * 34,
              life: 0,
              max: 1.25
            });
          }
        } else if (pKind === "porter") {
          // Porter drops behind supply crate & kicks up dusty smoke puffs
          hideState.porter.hold = Math.max(hideState.porter.hold, 1.5);
          for (let i = 0; i < 5; i++) {
            particles.push({
              kind: "smoke",
              x: 358 + (Math.random() - 0.5) * 12,
              y: 256 + (Math.random() - 0.5) * 6,
              vx: (Math.random() - 0.5) * 18,
              vy: -14 - Math.random() * 12,
              life: 0,
              max: 0.95
            });
          }
        } else if (pKind === "saboteur") {
          // Saboteur pops a smoke-bomb cloud and dives behind the right boulder
          hideState.saboteur.hold = 2.2;
          hideState.saboteur.diving = true;
          for (let i = 0; i < 8; i++) {
            particles.push({
              kind: "smoke",
              x: ps.x + (Math.random() - 0.5) * 10,
              y: ps.y - 4 + (Math.random() - 0.5) * 4,
              vx: (Math.random() - 0.5) * 32,
              vy: -18 - Math.random() * 18,
              life: 0,
              max: 1.15
            });
          }
        }
      } else if (hit.kind === "moon") {
        const NEXT_SKY = { night: "blood", blood: "day", day: "sunset", sunset: "night" };
        const nextMode = NEXT_SKY[sceneState.skyMode] || "night";
        setSkyMode(nextMode, 2.35);
      }
    });

    // Pre-bake smooth warm campfire glow (no crosshatch/Bayer grid)
    const campfireGlow = (() => {
      const c = document.createElement("canvas");
      c.width = 210;
      c.height = 128;
      const g = c.getContext("2d");

      // Wide elliptical firelight cast across the dirt clearing & surrounding cover
      g.save();
      g.translate(105, 76);
      g.scale(1, 0.56);
      const groundGrad = g.createRadialGradient(0, 0, 4, 0, 0, 96);
      groundGrad.addColorStop(0.0, "rgba(255, 240, 175, 0.38)");
      groundGrad.addColorStop(0.24, "rgba(251, 146, 60, 0.24)");
      groundGrad.addColorStop(0.58, "rgba(217, 119, 6, 0.10)");
      groundGrad.addColorStop(1.0, "rgba(180, 83, 9, 0)");
      g.fillStyle = groundGrad;
      g.beginPath();
      g.arc(0, 0, 96, 0, Math.PI * 2);
      g.fill();
      g.restore();

      // Rising warm ember aura right above the flames
      const flameGrad = g.createRadialGradient(105, 64, 2, 105, 64, 42);
      flameGrad.addColorStop(0.0, "rgba(254, 249, 195, 0.34)");
      flameGrad.addColorStop(0.45, "rgba(249, 115, 22, 0.16)");
      flameGrad.addColorStop(1.0, "rgba(249, 115, 22, 0)");
      g.fillStyle = flameGrad;
      g.beginPath();
      g.arc(105, 64, 42, 0, Math.PI * 2);
      g.fill();

      return c;
    })();

    // Pre-bake organic feathered forest & log-level fog wisps (smooth gradients, zero dot patterns)
    function makeFogWisp(w, h, lobes, rgbaCore, rgbaEdge) {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d");
      for (const [cx, cy, rx, ry, a] of lobes) {
        g.save();
        g.translate(cx, cy);
        g.scale(1, ry / rx);
        const grad = g.createRadialGradient(0, 0, 2, 0, 0, rx);
        grad.addColorStop(0.0, `rgba(${rgbaCore}, ${a})`);
        grad.addColorStop(0.52, `rgba(${rgbaEdge}, ${(a * 0.48).toFixed(3)})`);
        grad.addColorStop(1.0, `rgba(${rgbaEdge}, 0)`);
        g.fillStyle = grad;
        g.beginPath();
        g.arc(0, 0, rx, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      return c;
    }

    const forestFogWisp = makeFogWisp(
      196, 42,
      [
        [64, 22, 58, 15, 0.17],
        [108, 19, 66, 17, 0.20],
        [146, 23, 48, 14, 0.15]
      ],
      "138, 192, 198",
      "94, 154, 166"
    );

    const logWoodFogWisp = makeFogWisp(
      148, 34,
      [
        [48, 18, 44, 12, 0.16],
        [82, 15, 52, 14, 0.19],
        [114, 19, 36, 11, 0.14]
      ],
      "164, 204, 198",
      "118, 168, 166"
    );

    const bloodForestFogWisp = makeFogWisp(
      196, 42,
      [
        [64, 22, 58, 15, 0.22],
        [108, 19, 66, 17, 0.25],
        [146, 23, 48, 14, 0.19]
      ],
      "185, 28, 48",
      "92, 12, 26"
    );

    const bloodLogFogWisp = makeFogWisp(
      148, 34,
      [
        [48, 18, 44, 12, 0.20],
        [82, 15, 52, 14, 0.24],
        [114, 19, 36, 11, 0.18]
      ],
      "220, 38, 56",
      "110, 16, 32"
    );

    function drawDriftingFog(g, wisp, xCenter, y, scaleX, scaleY, alpha, bloodWisp, bloodAmt) {
      const w = wisp.width * scaleX;
      const h = wisp.height * scaleY;
      const ba = clamp(bloodAmt || 0, 0, 1);
      g.save();
      g.imageSmoothingEnabled = true;
      if (!bloodWisp || ba < 0.99) {
        g.globalAlpha = alpha * (bloodWisp ? (1 - ba) : 1);
        g.drawImage(wisp, xCenter - w * 0.5, y - h * 0.5, w, h);
      }
      if (bloodWisp && ba > 0.01) {
        g.globalAlpha = alpha * ba;
        g.drawImage(bloodWisp, xCenter - w * 0.5, y - h * 0.5, w, h);
      }
      g.restore();
    }

    const BEAM_PALETTES = {
      cyan:  { outer: "45, 212, 191",  inner: "165, 243, 252", tip: "224, 247, 250" },
      amber: { outer: "245, 158, 11",  inner: "254, 240, 138", tip: "254, 249, 195" },
      red:   { outer: "220, 38, 38",   inner: "248, 113, 113", tip: "254, 202, 202" },
      white: { outer: "125, 211, 252", inner: "254, 249, 195", tip: "255, 253, 232" }
    };

    function drawVolumetricBeam(g, ox, oy, angle, length, spread, intensity, tint) {
      const pal = BEAM_PALETTES[tint] || BEAM_PALETTES.white;
      const layers = [
        { sp: spread,        len: length,        a0: 0.11 * intensity, aMid: 0.05 * intensity, rgb: pal.outer },
        { sp: spread * 0.72, len: length * 0.96, a0: 0.18 * intensity, aMid: 0.08 * intensity, rgb: pal.outer },
        { sp: spread * 0.36, len: length * 0.78, a0: 0.18 * intensity, aMid: 0.07 * intensity, rgb: pal.inner }
      ];

      for (const L of layers) {
        const grad = g.createRadialGradient(ox, oy, 2, ox, oy, L.len);
        grad.addColorStop(0.0, `rgba(${L.rgb}, ${L.a0.toFixed(3)})`);
        grad.addColorStop(0.42, `rgba(${L.rgb}, ${L.aMid.toFixed(3)})`);
        grad.addColorStop(1.0, `rgba(${L.rgb}, 0)`);

        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(ox, oy);
        g.arc(ox, oy, L.len, angle - L.sp, angle + L.sp);
        g.closePath();
        g.fill();
      }

      // Crisp lens flare hotspot at emitter origin
      const tipGrad = g.createRadialGradient(ox, oy, 0, ox, oy, 6);
      tipGrad.addColorStop(0.0, `rgba(${pal.tip}, ${(0.72 * intensity).toFixed(3)})`);
      tipGrad.addColorStop(0.45, `rgba(${pal.inner}, ${(0.28 * intensity).toFixed(3)})`);
      tipGrad.addColorStop(1.0, `rgba(${pal.inner}, 0)`);
      g.fillStyle = tipGrad;
      g.beginPath();
      g.arc(ox, oy, 6, 0, Math.PI * 2);
      g.fill();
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
    function drawBlendedSceneBuf(g, bufs, w) {
      const weights = [w.day, w.sunset, w.night, w.blood || 0];
      let sum = 0;
      for (let i = 0; i < 4; i++) {
        const wi = weights[i];
        if (wi <= 0.004) continue;
        if (sum === 0) {
          g.drawImage(bufs[i], 0, 0);
          sum = wi;
        } else {
          sum += wi;
          g.save();
          g.globalAlpha = clamp(wi / sum, 0, 1);
          g.drawImage(bufs[i], 0, 0);
          g.restore();
        }
      }
    }

    function renderFrame(tSec, dtSec, targetCanvas, emitParticles) {
      if (!targetCanvas) return;

      // Update circular celestial orbit transition, 4-way sky crossfade, and forward-then-return car cycle
      if (dtSec > 0) {
        const orb = sceneState.orbit;
        if (orb.active) {
          orb.p = Math.min(1, orb.p + dtSec / orb.duration);
          const directSunSlide = (orb.from === "day" && orb.to === "sunset") || (orb.from === "sunset" && orb.to === "day");
          const bloodPlunge = orb.from === "night" && orb.to === "blood";
          const mixT = directSunSlide
            ? clamp(orb.p, 0, 1)
            : bloodPlunge
              ? clamp((orb.p - 0.36) / 0.42, 0, 1)
              : clamp((orb.p - 0.14) / 0.72, 0, 1);
          const mixEase = mixT * mixT * (3 - 2 * mixT);
          const fw = orb.fromWeights || {
            day: orb.from === "day" ? 1 : 0,
            sunset: orb.from === "sunset" ? 1 : 0,
            night: orb.from === "night" ? 1 : 0,
            blood: orb.from === "blood" ? 1 : 0
          };
          const tw = {
            day: orb.to === "day" ? 1 : 0,
            sunset: orb.to === "sunset" ? 1 : 0,
            night: orb.to === "night" ? 1 : 0,
            blood: orb.to === "blood" ? 1 : 0
          };
          sceneState.weights = {
            day: lerp(fw.day || 0, tw.day, mixEase),
            sunset: lerp(fw.sunset || 0, tw.sunset, mixEase),
            night: lerp(fw.night || 0, tw.night, mixEase),
            blood: lerp(fw.blood || 0, tw.blood, mixEase)
          };
          if (emitParticles && bloodPlunge && orb.p > 0.38 && orb.p < 0.68 && Math.random() < dtSec * 22) {
            const celNow = getCelestialPositions();
            particles.push({
              kind: orb.p > 0.48 ? "flare" : "ember",
              x: celNow.moon.x + (Math.random() - 0.5) * 14,
              y: Math.min(118, celNow.moon.y) + (Math.random() - 0.5) * 8,
              vx: (Math.random() - 0.5) * 26,
              vy: orb.p > 0.48 ? (-24 - Math.random() * 20) : (-8 - Math.random() * 12),
              life: 0,
              max: 0.55
            });
          }
          if (orb.p >= 1) {
            orb.active = false;
            sceneState.weights = tw;
            if (orb.to !== "day") resetNocturnalWildlife();
          }
        } else {
          sceneState.weights = {
            day: sceneState.skyMode === "day" ? 1 : 0,
            sunset: sceneState.skyMode === "sunset" ? 1 : 0,
            night: sceneState.skyMode === "night" ? 1 : 0,
            blood: sceneState.skyMode === "blood" ? 1 : 0
          };
        }

        const car = sceneState.car;
        if (car.phase === "starting") {
          car.t += dtSec;
          if (car.t >= 0.28) {
            car.phase = "forward";
            car.t = 0;
          }
        } else if (car.phase === "forward") {
          car.vx = Math.max(-128, car.vx - 135 * dtSec);
          car.x += car.vx * dtSec;
          const steerT = clamp((502 - car.x) / 62, 0, 1);
          car.y = lerp(255, 273, steerT * steerT * (3 - 2 * steerT));
          car.wheelSpin += Math.abs(car.vx) * dtSec;
          if (emitParticles) {
            car.smokeAcc += dtSec;
            if (car.smokeAcc > 0.055) {
              car.smokeAcc = 0;
              particles.push({
                kind: "smoke",
                x: car.x + 53,
                y: car.y + 17 + (Math.random() - 0.5) * 3,
                vx: 16 + Math.random() * 10,
                vy: -8 - Math.random() * 8,
                life: 0,
                max: 1.05
              });
            }
          }
          if (car.x < -76) {
            car.phase = "away";
            car.t = 0;
            car.vx = 0;
          }
        } else if (car.phase === "away") {
          car.t += dtSec;
          if (car.t >= 2.4) {
            car.phase = "returning";
            car.x = PW + 18;
            car.y = 268;
            car.vx = -105;
            car.t = 0;
          }
        } else if (car.phase === "returning") {
          const dist = car.x - 502;
          const targetVx = dist > 48 ? -105 : -Math.max(16, dist * 2.2);
          car.vx = lerp(car.vx, targetVx, Math.min(1, dtSec * 6));
          car.x += car.vx * dtSec;
          const parkT = clamp((568 - car.x) / 66, 0, 1);
          car.y = lerp(268, 255, parkT * parkT * (3 - 2 * parkT));
          car.wheelSpin += Math.abs(car.vx) * dtSec;
          if (emitParticles && dist > 14) {
            car.smokeAcc += dtSec;
            if (car.smokeAcc > 0.075) {
              car.smokeAcc = 0;
              particles.push({
                kind: "smoke",
                x: car.x + 53,
                y: car.y + 17 + (Math.random() - 0.5) * 3,
                vx: 14 + Math.random() * 8,
                vy: -8 - Math.random() * 6,
                life: 0,
                max: 0.9
              });
            }
          }
          if (car.x <= 502) {
            car.x = 502;
            car.y = 255;
            car.vx = 0;
            car.t = 0;
            car.phase = "parked";
          }
        }
      }

      if (dtSec > 0) {
        if (emitParticles && sceneState.postGlitchT > 0) {
          sceneState.postGlitchT = Math.max(0, sceneState.postGlitchT - dtSec);
        }
        if (sceneState.fireFlare > 0) {
          sceneState.fireFlare = Math.max(0, sceneState.fireFlare - dtSec);
        }
        for (const pKey of ["scout", "hunter", "porter", "saboteur"]) {
          if (sceneState.poachers[pKey].react > 0) {
            sceneState.poachers[pKey].react = Math.max(0, sceneState.poachers[pKey].react - dtSec);
          }
        }
      }

      // Advance Blood Moon Escalating Horror -> Campfire Puff-out -> Jumpscare -> Glitch -> Day
      if (dtSec > 0 && emitParticles && sceneState.skyMode === "blood" && !sceneState.orbit.active) {
        const bh = sceneState.bloodHorror;
        const spawnVanishPuff = (vx, vy) => {
          for (let i = 0; i < 10; i++) {
            particles.push({
              kind: i % 4 === 0 ? "redEmber" : "shadowSmoke",
              x: vx + (Math.random() - 0.5) * 10,
              y: vy + (Math.random() - 0.5) * 12,
              vx: (Math.random() - 0.5) * 22,
              vy: -14 - Math.random() * 20,
              life: 0,
              max: 0.72 + Math.random() * 0.45
            });
          }
        };

        if (bh.phase === "escalating") {
          const hoverSpeed = pointer.active ? 1.0 : 0.45;
          bh.elapsed += dtSec * hoverSpeed;

          if (!bh.gone.scout && bh.elapsed >= 4.0) {
            bh.gone.scout = true;
            spawnVanishPuff(sceneState.poachers.scout.x, sceneState.poachers.scout.y - 10);
          }
          if (!bh.gone.r2 && bh.elapsed >= 7.2) {
            bh.gone.r2 = true;
            const r2xNow = lerp(176, 194, 0.5 + 0.5 * Math.sin(tSec * 0.68 + 1.1));
            spawnVanishPuff(r2xNow, 212);
          }
          if (!bh.gone.porter && bh.elapsed >= 10.4) {
            bh.gone.porter = true;
            spawnVanishPuff(sceneState.poachers.porter.x, sceneState.poachers.porter.y - 10);
          }
          if (!bh.gone.r3 && bh.elapsed >= 13.6) {
            bh.gone.r3 = true;
            const r3xNow = lerp(456, 522, 0.5 + 0.5 * Math.sin(tSec * 0.45 + 1.9));
            spawnVanishPuff(r3xNow, 215);
          }
          if (!bh.gone.saboteur && bh.elapsed >= 16.8) {
            bh.gone.saboteur = true;
            spawnVanishPuff(sceneState.poachers.saboteur.x, sceneState.poachers.saboteur.y - 10);
          }
          if (!bh.gone.r1 && bh.elapsed >= 20.0) {
            bh.gone.r1 = true;
            bh.gone.tower = true;
            bh.gone.drone = true;
            bh.gone.carLightsOut = true;
            bh.gone.wildlife = true;
            const r1xNow = lerp(80, 142, 0.5 + 0.5 * Math.sin(tSec * 0.42));
            spawnVanishPuff(r1xNow, 216);
            spawnVanishPuff(droneState.x, droneState.y);
          }
          if (!bh.gone.hunter && bh.elapsed >= 23.5) {
            bh.gone.hunter = true;
            spawnVanishPuff(sceneState.poachers.hunter.x, sceneState.poachers.hunter.y - 10);
          }
          if (!bh.fireOut && bh.elapsed >= 28.0) {
            bh.fireOut = true;
            bh.phase = "darkness";
            bh.phaseT = 0;
            for (let i = 0; i < 18; i++) {
              particles.push({
                kind: i % 5 === 0 ? "redEmber" : i % 2 === 0 ? "smoke" : "shadowSmoke",
                x: campX + (Math.random() - 0.5) * 10,
                y: campY - 4 - Math.random() * 6,
                vx: (Math.random() - 0.5) * 26,
                vy: -20 - Math.random() * 24,
                life: 0,
                max: 0.85 + Math.random() * 0.42
              });
            }
            if (typeof SFX !== "undefined" && SFX.fizzle) try { SFX.fizzle(); } catch (_) {}
          }
        } else if (bh.phase === "darkness") {
          bh.phaseT += dtSec;
          if (bh.phaseT >= 1.2) {
            bh.phase = "jumpscare";
            bh.phaseT = 0;
            if (typeof SFX !== "undefined" && SFX.boss) try { SFX.boss(); } catch (_) {}
          }
        } else if (bh.phase === "jumpscare") {
          bh.phaseT += dtSec;
          if (bh.phaseT >= 1.15) {
            bh.phase = "glitch";
            bh.phaseT = 0;
          }
        } else if (bh.phase === "glitch") {
          bh.phaseT += dtSec;
          if (!bh.glitchSnapDone && bh.phaseT >= 0.48) {
            bh.glitchSnapDone = true;
            sceneState.skyMode = "day";
            sceneState.weights = { day: 1, sunset: 0, night: 0, blood: 0 };
            sceneState.orbit.active = false;
            sceneState.orbit.from = "day";
            sceneState.orbit.to = "day";
            homeEl.classList.add("day-mode");
            homeEl.classList.remove("blood-mode", "sunset-mode");
            resetNocturnalWildlife();
            for (const k of ["scout", "hunter", "porter", "saboteur"]) {
              hideState[k].t = 0;
              hideState[k].hold = 0;
              hideState[k].diving = false;
              sceneState.poachers[k].react = 0;
            }
            droneState.mode = "patrol";
            droneState.y = 72;
            droneState.vy = 0;
            droneState.t = 0;
            sceneState.fireFlare = 0;
            particles.length = 0;
            sceneState.bloodHorror = createBloodHorrorState();
            sceneState.postGlitchT = 0.58;
            homeEl.style.cursor = "";
          }
        }
      }

      const isBloodActive = sceneState.skyMode === "blood" && !sceneState.orbit.active;
      const bh = sceneState.bloodHorror;
      const horrorDark = isBloodActive
        ? (bh.phase === "darkness"
            ? lerp(0.84, 0.98, clamp(bh.phaseT / 0.36, 0, 1))
            : clamp((bh.elapsed - 4.0) / 23.5, 0, 1) * 0.92)
        : 0;
      const fireLife = bh.fireOut
        ? 0
        : !isBloodActive || bh.elapsed < 23.5
          ? 1
          : clamp(1 - (bh.elapsed - 23.5) / 4.5, 0.22, 1);
      const fireSputter = (isBloodActive && bh.elapsed > 23.8 && !bh.fireOut)
        ? (0.42 + 0.58 * clamp(0.5 + 0.5 * Math.sin(tSec * 29) * Math.cos(tSec * 17), 0, 1))
        : 1;
      const fireStrength = fireLife * fireSputter;

      const w = sceneState.weights;
      const bloodAmt = w.blood || 0;
      const sunVis = w.day + w.sunset;
      const sunsetSunMix = sunVis > 0.01 ? w.sunset / sunVis : 0;
      const starAmt = clamp(w.night + bloodAmt * 0.85 + w.sunset * 0.36, 0, 1);
      const duskAmt = clamp(w.night + bloodAmt + w.sunset * 0.55, 0, 1);
      const beamStrength = clamp(w.night + bloodAmt + w.sunset * 0.42, 0, 1);
      const cel = getCelestialPositions();

      pctx.imageSmoothingEnabled = false;
      drawBlendedSceneBuf(pctx, [dayScene.skyBuf, sunsetScene.skyBuf, nightScene.skyBuf, bloodScene.skyBuf], w);

      // 1. Twinkling pixel stars across night, blood-moon & upper-dusk sky
      if (starAmt > 0.02) {
        [
          [52, 22, 1.4], [122, 36, 2.0], [202, 16, 1.7], [268, 44, 2.3],
          [348, 24, 1.5], [414, 42, 1.9], [548, 28, 2.2], [86, 62, 1.3],
          [228, 68, 2.1], [382, 66, 1.6], [574, 72, 1.8], [312, 34, 1.2],
          [164, 52, 1.5], [292, 18, 1.9], [442, 20, 2.4], [520, 48, 1.6]
        ].forEach(([sx, sy, sp], idx) => {
          const duskFade = sy > 48 ? (w.night + bloodAmt * 0.8 + w.sunset * 0.14) : starAmt;
          const tw = (0.18 + 0.72 * (0.5 + 0.5 * Math.sin(tSec * sp + idx * 1.7))) * duskFade;
          if (tw <= 0.01) return;
          pctx.fillStyle = bloodAmt > 0.45
            ? `rgba(254, 202, 202, ${tw.toFixed(2)})`
            : `rgba(214, 236, 255, ${tw.toFixed(2)})`;
          pctx.fillRect(sx, sy, idx % 4 === 0 ? 2 : 1, 1);
        });
      }

      // 1b. Nightmare Blood-Storm sheet lightning & jagged crimson sky bolts behind mountain peaks
      let stormFlash = 0;
      if (bloodAmt > 0.12) {
        const lCycle = tSec % 6.8;
        if (lCycle < 0.42) {
          const strikeA = lCycle < 0.12 ? (1 - lCycle / 0.12) : 0;
          const strikeB = (lCycle > 0.17 && lCycle < 0.40) ? Math.sin(((lCycle - 0.17) / 0.23) * Math.PI) * 0.88 : 0;
          stormFlash = Math.max(strikeA, strikeB) * bloodAmt;
          if (stormFlash > 0.04) {
            const flashGrad = pctx.createRadialGradient(178, 42, 8, 178, 42, 220);
            flashGrad.addColorStop(0.0, `rgba(254, 202, 202, ${(0.34 * stormFlash).toFixed(2)})`);
            flashGrad.addColorStop(0.45, `rgba(220, 38, 38, ${(0.22 * stormFlash).toFixed(2)})`);
            flashGrad.addColorStop(1.0, "rgba(127, 29, 29, 0)");
            pctx.fillStyle = flashGrad;
            pctx.fillRect(0, 0, PW, 165);

            // Jagged pixel lightning fork behind the left-central mountain peaks
            const boltX0 = (Math.floor(tSec / 6.8) % 2 === 0) ? 142 : 482;
            pctx.save();
            pctx.globalAlpha = clamp(stormFlash * 1.15, 0, 1);
            let bx = boltX0;
            for (let by = 6; by < 108; by += 5) {
              const step = (hash(by * 13 + Math.floor(tSec * 2)) > 0.5 ? 3 : -3);
              pctx.fillStyle = "rgba(239, 68, 68, 0.55)";
              pctx.fillRect(bx - 1, by, 3, 5);
              pctx.fillStyle = "#fff1f2";
              pctx.fillRect(bx, by, 1, 5);
              if (by === 36 || by === 61) {
                pctx.fillStyle = "#fca5a5";
                pctx.fillRect(bx + (step > 0 ? 1 : -5), by + 2, 4, 1);
                pctx.fillRect(bx + (step > 0 ? 4 : -7), by + 3, 3, 2);
              }
              bx += step;
            }
            pctx.restore();
          }
        }
      }

      // Moon (Crescent or Blood Moon) & Sun orbiting along the circular sky path BEHIND the mountains
      drawMoonOrb(pctx, cel.moon.x, cel.moon.y, cel.moonAlpha, tSec, cel.bloodMix, cel.swallowAmt);
      drawSunOrb(pctx, cel.sun.x, cel.sun.y, cel.sunAlpha, tSec, sunsetSunMix);

      // Brief crimson glow peaking behind the central-right ridge when the Blood Moon erupts back up
      if (sceneState.orbit.active && sceneState.orbit.from === "night" && sceneState.orbit.to === "blood" && sceneState.orbit.p > 0.44 && sceneState.orbit.p < 0.76) {
        const er = Math.sin(((sceneState.orbit.p - 0.44) / 0.32) * Math.PI);
        const erGrad = pctx.createRadialGradient(382, 108, 4, 382, 108, 68);
        erGrad.addColorStop(0.0, `rgba(239, 68, 68, ${(0.55 * er).toFixed(2)})`);
        erGrad.addColorStop(0.5, `rgba(185, 28, 28, ${(0.24 * er).toFixed(2)})`);
        erGrad.addColorStop(1.0, "rgba(127, 29, 29, 0)");
        pctx.fillStyle = erGrad;
        pctx.beginPath();
        pctx.arc(382, 108, 68, 0, Math.PI * 2);
        pctx.fill();
      }

      // Mountain ridges, watchtower, treeline, meadow, river & clearing drawn in front of rising/setting Sun & Moon
      drawBlendedSceneBuf(pctx, [dayScene.staticBuf, sunsetScene.staticBuf, nightScene.staticBuf, bloodScene.staticBuf], w);

      // 2. Drifting multi-puff clouds (Day puffs, Sunset amber-rose, Night cool mist, Blood Moon heavy crimson storm clouds)
      [
        { y: 34, w: 68, sp: 6.2, off: 60 },
        { y: 60, w: 54, sp: 8.6, off: 320 },
        { y: 24, w: 46, sp: 5.0, off: 470 }
      ].forEach((c) => {
        const cx = Math.round(((tSec * c.sp + c.off) % (PW + 150)) - 90);
        if (w.night > 0.02) {
          pctx.fillStyle = `rgba(148, 197, 232, ${(0.07 * w.night).toFixed(3)})`;
          pctx.fillRect(cx, c.y, c.w, 4);
          pctx.fillRect(cx + 12, c.y - 3, c.w - 24, 3);
        }
        if (bloodAmt > 0.02) {
          pctx.fillStyle = `rgba(14, 3, 8, ${(0.62 * bloodAmt).toFixed(3)})`;
          pctx.fillRect(cx, c.y - 1, c.w + 8, 6);
          pctx.fillRect(cx + 10, c.y - 5, c.w - 16, 4);
          pctx.fillStyle = `rgba(185, 28, 28, ${((0.18 + stormFlash * 0.24) * bloodAmt).toFixed(3)})`;
          pctx.fillRect(cx + 3, c.y + 4, c.w + 2, 2);
        }
        if (w.sunset > 0.02) {
          pctx.fillStyle = `rgba(217, 119, 134, ${(0.40 * w.sunset).toFixed(3)})`;
          pctx.fillRect(cx, c.y, c.w, 4);
          pctx.fillStyle = `rgba(251, 146, 60, ${(0.44 * w.sunset).toFixed(3)})`;
          pctx.fillRect(cx + 9, c.y - 3, c.w - 18, 4);
          pctx.fillStyle = `rgba(254, 240, 138, ${(0.34 * w.sunset).toFixed(3)})`;
          pctx.fillRect(cx + 18, c.y - 2, Math.max(8, c.w - 34), 2);
        }
        if (w.day > 0.02) {
          pctx.fillStyle = `rgba(203, 213, 225, ${(0.46 * w.day).toFixed(3)})`;
          pctx.fillRect(cx + 2, c.y + 3, c.w - 4, 2);
          pctx.fillStyle = `rgba(248, 250, 252, ${(0.82 * w.day).toFixed(3)})`;
          pctx.fillRect(cx, c.y, c.w, 4);
          pctx.fillRect(cx + 10, c.y - 4, c.w - 22, 4);
          pctx.fillRect(cx + 20, c.y - 6, Math.max(10, c.w - 40), 3);
          pctx.fillStyle = `rgba(255, 255, 255, ${(0.92 * w.day).toFixed(3)})`;
          pctx.fillRect(cx + 15, c.y - 3, Math.max(8, c.w - 30), 2);
        }
      });

      // Bats (interactive at dusk & night: clicking scares a bat so it flaps frantically & flies away offscreen)
      sceneState.bats.forEach((bat) => {
        if (bat.gone) return;
        if (bat.scared) {
          if (dtSec > 0) {
            bat.scaredT += dtSec;
            bat.x += bat.vx * dtSec;
            bat.y += bat.vy * dtSec;
            bat.vy -= 55 * dtSec;
            if (bat.y < -14 || bat.x < -18 || bat.x > PW + 18) {
              bat.gone = true;
              return;
            }
          }
        } else {
          bat.x = ((bat.x0 + tSec * bat.sp) % PW + PW) % PW;
          bat.y = bat.y0 + Math.sin(tSec * 1.8 + bat.x0) * bat.amp;
        }
        const batAlpha = bat.scared ? 1 : duskAmt;
        if (batAlpha <= 0.02) return;
        const bx = Math.round(bat.x);
        const by = Math.round(bat.y);
        const up = Math.sin(tSec * (bat.scared ? 34 : bat.flap)) > 0;
        pctx.save();
        pctx.globalAlpha = batAlpha;
        pctx.fillStyle = "#03070b";
        pctx.fillRect(bx, by, 2, 1);
        pctx.fillRect(bx - 2, up ? by - 1 : by + 1, 2, 1);
        pctx.fillRect(bx - 3, up ? by : by + 2, 1, 1);
        pctx.fillRect(bx + 2, up ? by - 1 : by + 1, 2, 1);
        pctx.fillRect(bx + 4, up ? by : by + 2, 1, 1);
        if (bloodAmt > 0.35) {
          pctx.fillStyle = "#ef4444";
          pctx.fillRect(bx, by, 1, 1);
        }
        pctx.restore();
      });

      // Extra nightmare omen bats circling under the Blood Moon
      if (bloodAmt > 0.25) {
        [
          { x0: 88, y0: 46, sp: 24, flap: 13, amp: 7 },
          { x0: 472, y0: 84, sp: -21, flap: 12, amp: 5 }
        ].forEach((ob) => {
          const bx = Math.round(((ob.x0 + tSec * ob.sp) % PW + PW) % PW);
          const by = Math.round(ob.y0 + Math.sin(tSec * 2.4 + ob.x0) * ob.amp);
          const up = Math.sin(tSec * ob.flap) > 0;
          pctx.save();
          pctx.globalAlpha = bloodAmt;
          pctx.fillStyle = "#050103";
          pctx.fillRect(bx, by, 3, 1);
          pctx.fillRect(bx - 3, up ? by - 1 : by + 1, 3, 1);
          pctx.fillRect(bx - 4, up ? by : by + 2, 1, 1);
          pctx.fillRect(bx + 3, up ? by - 1 : by + 1, 3, 1);
          pctx.fillRect(bx + 6, up ? by : by + 2, 1, 1);
          pctx.fillStyle = "#ef4444";
          pctx.fillRect(bx + 1, by, 1, 1);
          pctx.restore();
        });
      }

      // Soaring birds across sunlit Day & golden Sunset skies
      const birdVis = clamp(w.day + w.sunset * 0.72, 0, 1);
      if (birdVis > 0.05) {
        [
          { x0: 140, y0: 46, sp: 18, flap: 7, amp: 4 },
          { x0: 250, y0: 78, sp: 14, flap: 8.5, amp: 3 },
          { x0: 410, y0: 40, sp: 21, flap: 6.5, amp: 4 }
        ].forEach((bd) => {
          const bx = Math.round(((bd.x0 + tSec * bd.sp) % PW + PW) % PW);
          const by = Math.round(bd.y0 + Math.sin(tSec * 1.4 + bd.x0) * bd.amp);
          const up = Math.sin(tSec * bd.flap) > 0;
          pctx.fillStyle = `rgba(30, 41, 59, ${(0.82 * birdVis).toFixed(2)})`;
          pctx.fillRect(bx, by, 2, 1);
          pctx.fillRect(bx - 2, up ? by - 1 : by + 1, 2, 1);
          pctx.fillRect(bx - 3, up ? by - 1 : by + 2, 1, 1);
          pctx.fillRect(bx + 2, up ? by - 1 : by + 1, 2, 1);
          pctx.fillRect(bx + 4, up ? by - 1 : by + 2, 1, 1);
        });
      }

      // 3. Mountain Watch Tower warm cabin glow -> crimson nightmare alarm beacon during Blood Moon
      const towerGlowAmt = bh.gone.tower ? 0 : clamp(w.night + bloodAmt + w.sunset * 0.65, 0, 1);
      if (towerGlowAmt > 0.04) {
        const bloodAlarm = bloodAmt > 0.45;
        pctx.save();
        pctx.globalAlpha = towerGlowAmt;
        pctx.fillStyle = bloodAlarm ? "rgba(220, 38, 38, 0.34)" : "rgba(251, 191, 36, 0.24)";
        pctx.fillRect(wtX - 3, wtY - 17, 6, 4);
        pctx.fillStyle = bloodAlarm ? "#dc2626" : "#f59e0b";
        pctx.fillRect(wtX - 2, wtY - 16, 4, 2);
        pctx.fillStyle = bloodAlarm ? "#fca5a5" : "#fde68a";
        pctx.fillRect(wtX - 1, wtY - 16, 2, 1);
        const wtShift = Math.sin(tSec * 0.55) > 0.3 ? 0 : -1;
        pctx.fillStyle = "#0a1217";
        pctx.fillRect(wtX + wtShift, wtY - 16, 1, 2);
        const beaconOn = bloodAlarm ? (Math.floor(tSec * 4.2) % 2 === 0) : (Math.floor(tSec * 1.6) % 3 === 0);
        if (beaconOn) {
          pctx.fillStyle = bloodAlarm ? "rgba(239, 68, 68, 0.62)" : "rgba(239, 68, 68, 0.35)";
          pctx.fillRect(wtX - 1, wtY - 26, 3, 3);
          pctx.fillStyle = bloodAlarm ? "#fecaca" : "#ef4444";
          pctx.fillRect(wtX, wtY - 25, 1, 1);
        }
        pctx.restore();
      }

      // 4. Foreground river animated water currents, campfire reflection, & sun/moon shimmer
      for (let i = 0; i < 20; i++) {
        const rx = Math.round(((hash(i * 17) * PW + tSec * (8 + (i % 4) * 3)) % (PW + 24)) - 12);
        const ry = 309 + (i % 6) * 4 + (i % 2);
        const rw = 6 + (i % 4) * 3;
        if (bloodAmt > 0.45) {
          pctx.fillStyle = (i % 3 === 0) ? "rgba(248, 113, 113, 0.30)" : "rgba(185, 28, 28, 0.26)";
        } else if (w.sunset > 0.45) {
          pctx.fillStyle = (i % 3 === 0) ? "rgba(253, 186, 116, 0.34)" : "rgba(196, 181, 253, 0.24)";
        } else if (w.day > 0.45) {
          pctx.fillStyle = (i % 3 === 0) ? "rgba(224, 242, 254, 0.42)" : "rgba(125, 211, 252, 0.34)";
        } else {
          pctx.fillStyle = (i % 3 === 0) ? "rgba(125, 198, 232, 0.20)" : "rgba(56, 118, 150, 0.24)";
        }
        pctx.fillRect(rx, ry, rw, 1);
      }
      if (duskAmt > 0.05 && fireStrength > 0.02) {
        for (let ry = 310; ry <= 333; ry += 3) {
          const sway = Math.round(Math.sin(tSec * 6.5 + ry * 0.7) * 3);
          const span = Math.max(4, 22 - Math.abs(ry - 319));
          pctx.fillStyle = (ry % 6 === 1)
            ? `rgba(253, 224, 71, ${(0.20 * duskAmt * fireStrength).toFixed(3)})`
            : `rgba(249, 115, 22, ${(0.22 * duskAmt * fireStrength).toFixed(3)})`;
          pctx.fillRect(campX - (span >> 1) + sway, ry, span, 1);
        }
      }
      const glintX = sunVis >= 0.45 ? cel.sun.x : cel.moon.x;
      for (let ry = 309; ry <= 334; ry += 4) {
        const sway = Math.round(Math.cos(tSec * 3.8 + ry) * 2);
        const span = 8 + ((ry * 3) % 7);
        pctx.fillStyle = bloodAmt > 0.4
          ? `rgba(248, 113, 113, ${(0.34 * bloodAmt + 0.14).toFixed(3)})`
          : w.sunset > 0.4
            ? `rgba(251, 146, 60, ${(0.42 * w.sunset + 0.16).toFixed(3)})`
            : w.day > 0.4
              ? `rgba(254, 249, 195, ${(0.40 * w.day + 0.16).toFixed(3)})`
              : "rgba(186, 230, 253, 0.24)";
        pctx.fillRect(Math.round(glintX) - (span >> 1) + sway, ry, span, 1);
      }

      // Interactive concentric pixel water ripples on river clicks (under bridge)
      for (let ri = sceneState.ripples.length - 1; ri >= 0; ri--) {
        const rp = sceneState.ripples[ri];
        if (dtSec > 0) rp.life += dtSec;
        if (rp.life >= rp.max) {
          sceneState.ripples.splice(ri, 1);
          continue;
        }
        const prog = rp.life / rp.max;
        [0, 0.22, 0.44].forEach((delay, ringIdx) => {
          const rProg = (prog - delay) / (1 - delay);
          if (rProg <= 0 || rProg >= 1) return;
          const rx = 2 + rProg * (22 - ringIdx * 3);
          const ry = Math.max(1, rx * 0.34);
          const alpha = (1 - rProg) * (w.day > 0.5 ? 0.68 : (w.sunset > 0.5 || bloodAmt > 0.5) ? 0.56 : 0.48);
          pctx.fillStyle = bloodAmt > 0.5
            ? `rgba(252, 165, 165, ${alpha.toFixed(2)})`
            : w.sunset > 0.5
              ? `rgba(254, 215, 170, ${alpha.toFixed(2)})`
              : w.day > 0.5
                ? `rgba(224, 242, 254, ${alpha.toFixed(2)})`
                : `rgba(147, 217, 247, ${alpha.toFixed(2)})`;
          const steps = Math.max(16, Math.round(rx * 4));
          for (let s = 0; s < steps; s++) {
            const ang = (s / steps) * Math.PI * 2;
            const px = Math.round(rp.x + Math.cos(ang) * rx);
            const py = Math.round(rp.y + Math.sin(ang) * ry);
            if (px >= 0 && px < PW && py >= riverTopY(px) && py < PH) {
              pctx.fillRect(px, py, 1, 1);
            }
          }
        });
      }

      // 5. Compute 3 Compact Grounded Rangers patrolling & peering from behind the tall trees
      const now = performance.now();
      const usePointer = pointer.active && (now - pointer.lastMove) < 4000;

      const r1WalkT = tSec * 0.42;
      const r1X = lerp(80, 142, 0.5 + 0.5 * Math.sin(r1WalkT));
      const r1Y = 228;
      const r1Facing = Math.cos(r1WalkT) >= 0 ? 1 : -1;
      const r1WalkPhase = Math.sin(r1WalkT) * 6;
      const r1Aim = 0.22 + Math.sin(tSec * 0.92) * 0.28;

      const r2Peek = 0.5 + 0.5 * Math.sin(tSec * 0.68 + 1.1);
      const r2X = lerp(176, 194, r2Peek);
      const r2Y = 224;
      const r2Aim = 0.28 + Math.sin(tSec * 1.12 + 0.8) * 0.26;

      const r3WalkT = tSec * 0.45 + 1.9;
      const r3X = lerp(456, 522, 0.5 + 0.5 * Math.sin(r3WalkT));
      const r3Y = 227;
      const r3Facing = Math.cos(r3WalkT) >= 0 ? 1 : -1;
      const r3WalkPhase = Math.sin(r3WalkT) * 5.5;
      const r3Aim = Math.PI - 0.20 + Math.sin(tSec * 0.90 + 2.0) * 0.26;

      const dronePatrolLoop = tSec * 0.24;
      const droneTargetX = usePointer
        ? clamp(pointer.x, 24, PW - 24)
        : lerp(128, 412, 0.5 + 0.5 * Math.sin(dronePatrolLoop));
      const droneTargetY = usePointer
        ? clamp(pointer.y - 26, 26, 136)
        : 72;

      if (dtSec > 0) {
        if (droneState.mode === "shutdown") {
          droneState.t += dtSec;
          droneState.vx = 0;
          droneState.y += 3.5 * dtSec;
          if (emitParticles) {
            droneState.smokeAcc += dtSec;
            if (droneState.smokeAcc > 0.12) {
              droneState.smokeAcc = 0;
              particles.push({
                kind: "smoke",
                x: droneState.x + (Math.random() - 0.5) * 4,
                y: droneState.y - 2,
                vx: (Math.random() - 0.5) * 8,
                vy: -14 - Math.random() * 8,
                life: 0,
                max: 0.75
              });
            }
          }
          if (droneState.t >= 1.0) {
            droneState.mode = "falling";
            droneState.t = 0;
            droneState.vy = 20;
          }
        } else if (droneState.mode === "falling") {
          droneState.t += dtSec;
          droneState.vy = Math.min(200, droneState.vy + 235 * dtSec);
          droneState.y += droneState.vy * dtSec;
          droneState.x = clamp(droneState.x + Math.sin(droneState.t * 14) * 24 * dtSec, 24, PW - 24);
          droneState.vx = Math.cos(droneState.t * 14) * 0.9;
          if (emitParticles) {
            droneState.smokeAcc += dtSec;
            if (droneState.smokeAcc > 0.045) {
              droneState.smokeAcc = 0;
              particles.push({
                kind: "smoke",
                x: droneState.x,
                y: droneState.y - 2,
                vx: (Math.random() - 0.5) * 12,
                vy: -16 - Math.random() * 10,
                life: 0,
                max: 0.85
              });
            }
          }
          if (droneState.y >= 198) {
            // Emergency restart right before hitting the ground
            droneState.mode = "recovering";
            droneState.t = 0;
            droneState.vy = -88;
            if (emitParticles) {
              for (let i = 0; i < 6; i++) {
                particles.push({
                  kind: "spark",
                  x: droneState.x + (Math.random() - 0.5) * 8,
                  y: droneState.y + 4,
                  vx: (Math.random() - 0.5) * 38,
                  vy: 12 + Math.random() * 18,
                  life: 0,
                  max: 0.42
                });
              }
            }
          }
        } else if (droneState.mode === "recovering") {
          droneState.t += dtSec;
          const prevX = droneState.x;
          const climbTargetY = 72;
          const climbTargetX = lerp(128, 412, 0.5 + 0.5 * Math.sin(dronePatrolLoop));
          droneState.vy = lerp(droneState.vy, (climbTargetY - droneState.y) * 2.8, Math.min(1, dtSec * 4.5));
          droneState.y += droneState.vy * dtSec;
          droneState.x = lerp(droneState.x, climbTargetX, 1 - Math.exp(-dtSec * 2.2));
          droneState.vx = clamp(((droneState.x - prevX) / Math.max(0.008, dtSec)) / 90, -1.2, 1.2);
          if (droneState.y <= 78 && Math.abs(droneState.vy) < 28) {
            droneState.mode = "patrol";
            droneState.t = 0;
            droneState.vy = 0;
          }
        } else {
          const followRate = 1 - Math.exp(-dtSec * 4.2);
          const prevX = droneState.x;
          droneState.x = lerp(droneState.x, droneTargetX, followRate);
          droneState.y = lerp(droneState.y, droneTargetY, followRate);
          droneState.vx = clamp(((droneState.x - prevX) / Math.max(0.008, dtSec)) / 90, -1.2, 1.2);
        }
      }
      const droneX = droneState.x + (droneState.mode === "shutdown" ? Math.sin(tSec * 46) * 0.9 : 0);
      const droneHoverOffset = droneState.mode === "patrol"
        ? (Math.sin(tSec * 2.6) * 2.2 + Math.cos(tSec * 1.3) * 1.0)
        : 0;
      const droneY = droneState.y + droneHoverOffset;
      const droneVx = dtSec > 0 ? droneState.vx : Math.cos(dronePatrolLoop);
      let droneAim, droneBeamLen;
      if (usePointer && droneState.mode === "patrol") {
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
      const t3 = getRangerTip(r3X, r3Y, r3Facing, r3WalkPhase, false, r3Aim);

      const r1Gone = bh.gone.r1;
      const r2Gone = bh.gone.r2;
      const r3Gone = bh.gone.r3;
      const droneGone = bh.gone.drone;
      const towerGone = bh.gone.tower;

      const beams = [];
      if (!r1Gone) beams.push({ ox: t1.tx + 1, oy: t1.ty + 1, ang: r1Aim, len: 214, spr: 0.20, int: 0.92, rangerIdx: 0 });
      if (!r2Gone) beams.push({ ox: t2.tx + 1, oy: t2.ty + 1, ang: r2Aim, len: 168, spr: 0.18, int: 0.88, rangerIdx: 1 });
      if (!r3Gone) beams.push({ ox: t3.tx + 1, oy: t3.ty + 1, ang: r3Aim, len: 204, spr: 0.18, int: 0.88, rangerIdx: 2 });

      const droneBeamActive = !droneGone && (droneState.mode === "patrol" || droneState.mode === "recovering");
      const droneBeam = {
        ox: Math.round(droneX),
        oy: Math.round(droneY + 4),
        ang: droneAim,
        len: droneBeamLen,
        spr: 0.11,
        int: 0.56
      };
      const carHeadlight = (!bh.gone.carLightsOut && (sceneState.car.phase === "starting" || sceneState.car.phase === "forward"))
        ? { ox: sceneState.car.x + 1, oy: sceneState.car.y + 14, ang: Math.PI + 0.04, len: 92, spr: 0.22, int: 0.85 }
        : null;
      const spotPool = (usePointer && droneBeamActive) ? beams.concat([droneBeam]) : beams.slice();
      if (carHeadlight) spotPool.push(carHeadlight);
      const allSpotBeams = beamStrength > 0.28 ? spotPool : (carHeadlight ? [carHeadlight] : []);

      const scoutLit = allSpotBeams.some(b => pointInBeam(236, 256, b.ox, b.oy, b.ang, b.len, b.spr + 0.02));
      const hunterLit = allSpotBeams.some(b => pointInBeam(270, 252, b.ox, b.oy, b.ang, b.len, b.spr + 0.02));
      const porterLit = allSpotBeams.some(b => pointInBeam(356, 252, b.ox, b.oy, b.ang, b.len, b.spr + 0.02));
      const sabLit = allSpotBeams.some(b => pointInBeam(392, 258, b.ox, b.oy, b.ang, b.len, b.spr + 0.02));
      const nearMiss = !scoutLit && allSpotBeams.some(b => pointInBeam(212, 256, b.ox, b.oy, b.ang, b.len, b.spr));

      const dtStep = emitParticles ? dtSec : 0;
      const sT = updateHideState(hideState.scout, scoutLit, dtStep);
      const hT = updateHideState(hideState.hunter, hunterLit, dtStep);
      const pT = updateHideState(hideState.porter, porterLit || sceneState.poachers.porter.react > 0.2, dtStep);
      const bT = updateHideState(hideState.saboteur, sabLit || sceneState.poachers.saboteur.react > 0.3, dtStep);

      // 6. Draw 3 Compact Grounded Rangers (BEHIND the tall midground trees)
      if (!r1Gone) drawRangerShadow(pctx, r1X, r1Y, r1Facing, r1WalkPhase, false, r1Aim, hunterLit || scoutLit, w);
      if (!r2Gone) drawRangerShadow(pctx, r2X, r2Y, 1, 0, true, r2Aim, nearMiss, w);
      if (!r3Gone) drawRangerShadow(pctx, r3X, r3Y, r3Facing, r3WalkPhase, false, r3Aim, sabLit || porterLit, w);

      // 6b. Nightmare Blood Moon Shadow Stalkers lurking behind the treeline (creep closer as horror deepens!)
      if (bloodAmt > 0.14) {
        const creepShift = isBloodActive ? clamp((bh.elapsed - 13.0) / 14.0, 0, 1) * 36 : 0;
        [
          { x: 96 + creepShift, y: 229, seed: 1.1 },
          { x: 508 - creepShift, y: 227, seed: 3.4 }
        ].forEach((st) => {
          const lit = allSpotBeams.some(b => pointInBeam(st.x, st.y - 16, b.ox, b.oy, b.ang, b.len, b.spr + 0.03));
          drawShadowStalker(pctx, st.x, st.y, tSec, bloodAmt, lit, st.seed);
        });
      }

      // 7. Render Night/Dusk Flashlight Beams, Watchtower Spotlight, & Drone Scan Cone (flicker & crimson alert in Blood Moon)
      const towerAim = Math.PI * 0.5 + Math.sin(tSec * 0.42 + 0.6) * 0.68;
      const ranger2Sputter = (bloodAmt > 0.4 && (tSec % 4.6) > 4.28 && Math.floor(tSec * 36) % 2 === 0) ? 0.16 : 1;

      if (beamStrength > 0.02 && (!towerGone || droneBeamActive || beams.length > 0)) {
        lctx.clearRect(0, 0, PW, PH);
        lctx.save();
        lctx.globalCompositeOperation = "lighten";
        beams.forEach((b) => {
          const bInt = b.rangerIdx === 1 ? b.int * ranger2Sputter : b.int;
          drawVolumetricBeam(lctx, b.ox, b.oy, b.ang, b.len, b.spr, bInt);
        });
        if (!towerGone) {
          drawVolumetricBeam(lctx, wtX, wtY - 15, towerAim, 110, 0.10, 0.64, bloodAmt > 0.45 ? "red" : "amber");
        }
        if (droneBeamActive) {
          drawVolumetricBeam(lctx, droneBeam.ox, droneBeam.oy, droneBeam.ang, droneBeam.len, droneBeam.spr, 0.85, bloodAmt > 0.45 ? "red" : "cyan");
        }
        lctx.restore();

        pctx.save();
        pctx.globalCompositeOperation = "lighter";
        pctx.globalAlpha = beamStrength;
        pctx.drawImage(litLayer, 0, 0);
        pctx.restore();
      }

      // Draw Hovering Recon Drone in the upper sky (or plummeting/recovering on click)
      if (!droneGone) {
        drawHoverDrone(pctx, droneX, droneY, droneVx, tSec, droneState, bloodAmt);
      }

      // 7b. Drifting mid-forest mist weaving behind the tall midground trunks (crossfades to eerie crimson mist in Blood Moon)
      const fogScale = clamp(1 - w.day * 0.58 - w.sunset * 0.18 + bloodAmt * 0.18, 0.36, 1.18);
      const mistDriftA = ((tSec * 4.5) % (PW + 220)) - 110;
      const mistDriftB = ((tSec * 3.1 + 260) % (PW + 220)) - 110;
      const mistDriftC = ((tSec * 3.8 + 470) % (PW + 220)) - 110;
      drawDriftingFog(pctx, forestFogWisp, mistDriftA, 224 + Math.sin(tSec * 0.4) * 2, 1.15, 0.85, 0.65 * fogScale, bloodForestFogWisp, bloodAmt);
      drawDriftingFog(pctx, forestFogWisp, mistDriftB, 232 + Math.cos(tSec * 0.35) * 2, 1.25, 0.90, 0.72 * fogScale, bloodForestFogWisp, bloodAmt);
      drawDriftingFog(pctx, forestFogWisp, mistDriftC, 222 + Math.sin(tSec * 0.45 + 1.4) * 2, 1.05, 0.80, 0.60 * fogScale, bloodForestFogWisp, bloodAmt);

      // 8. Draw Tall Midground Trees & Undergrowth + Interactive Perched Tree Critter (flies away when clicked)
      drawBlendedSceneBuf(pctx, [dayScene.midTreesBuf, sunsetScene.midTreesBuf, nightScene.midTreesBuf, bloodScene.midTreesBuf], w);
      (() => {
        const tb = sceneState.treeBat;
        if (tb.gone) return;
        if (tb.scared && dtSec > 0) {
          tb.scaredT += dtSec;
          tb.x += tb.vx * dtSec;
          tb.y += tb.vy * dtSec;
          tb.vy -= 52 * dtSec;
          if (tb.y < -16 || tb.x < -18 || tb.x > PW + 18) tb.gone = true;
        }
        const tbAlpha = tb.scared ? 1 : duskAmt;
        if (!tb.gone && tbAlpha > 0.04) {
          pctx.save();
          pctx.globalAlpha = tbAlpha;
          drawShadowOwl(pctx, tb.x, tb.y, tSec, tb.scared, w);
          pctx.restore();
        }
      })();

      // Low woodland & log-level fog curling through the clearing, mossy log, tent base & forest edge
      const logSway = Math.sin(tSec * 0.52) * 14;
      drawDriftingFog(pctx, logWoodFogWisp, 168 + Math.sin(tSec * 0.36 + 0.8) * 18, 252, 1.15, 0.90, 0.58 * fogScale, bloodLogFogWisp, bloodAmt);
      drawDriftingFog(pctx, logWoodFogWisp, 260 + logSway, 262, 0.92, 0.78, 0.56 * fogScale, bloodLogFogWisp, bloodAmt);
      drawDriftingFog(pctx, logWoodFogWisp, 344 - logSway * 0.8, 258, 0.98, 0.82, 0.48 * fogScale, bloodLogFogWisp, bloodAmt);
      drawDriftingFog(pctx, forestFogWisp, 488 + Math.cos(tSec * 0.41) * 16, 260, 1.05, 0.86, 0.62 * fogScale, bloodForestFogWisp, bloodAmt);

      // 9. Campfire smooth animated glow across clearing (dims & sputters in Blood Moon endgame until puffing out)
      const fireSurge = sceneState.fireFlare > 0 ? Math.sin((sceneState.fireFlare / 1.45) * Math.PI) * 0.45 : 0;
      const firePulse = (((0.72 + 0.10 * Math.sin(tSec * 7.4) + 0.05 * Math.cos(tSec * 13.1)) * (0.20 + 0.80 * duskAmt)) + fireSurge) * fireStrength;
      if (firePulse > 0.01) {
        pctx.save();
        pctx.globalCompositeOperation = "lighter";
        pctx.globalAlpha = clamp(firePulse * (1 - bloodAmt * 0.25), 0, 1.1);
        pctx.drawImage(campfireGlow, campX - 105, campY - 76);
        pctx.restore();
      }

      // 10. Draw Poachers + Nearest Cover Blocks (1-by-1 vanish in Blood Moon escalation)
      const renderCampActor = (prop, hiddenBehind, gone, drawActor) => {
        if (gone) {
          drawCoverProp(pctx, prop, w);
        } else if (hiddenBehind) {
          drawActor();
          drawCoverProp(pctx, prop, w);
        } else {
          drawCoverProp(pctx, prop, w);
          drawActor();
        }
      };

      const psScout = sceneState.poachers.scout;
      const scoutReactProg = psScout.react > 0 ? 1 - psScout.react / psScout.dur : 0;
      const scoutHop = psScout.react > 0 ? Math.round(Math.max(0, Math.sin(scoutReactProg * Math.PI * 2)) * 6) : 0;
      const scoutDir = psScout.react > 0 ? (Math.floor(scoutReactProg * 6) % 2 === 0 ? -1 : 1) : (sT > 0.2 ? -1 : 1);
      const scoutX = lerp(236, 213, sT);
      const scoutArc = hideState.scout.diving && sT > 0.05 && sT < 0.85 ? Math.sin(sT * Math.PI) * 9 : 0;
      const scoutY = lerp(266, 264, sT) - scoutArc - scoutHop;
      const scoutPose = scoutArc > 2.2 ? "jump" : sT > 0.55 ? "crouch" : "idle";
      psScout.x = scoutX; psScout.y = scoutY;
      renderCampActor("leftRock", sT > 0.52, bh.gone.scout, () => {
        drawCampPoacher(pctx, scoutX, scoutY, "scout", scoutDir, scoutPose, (scoutLit || psScout.react > 0) ? "!" : nearMiss ? "?" : null, tSec);
      });

      const psHunter = sceneState.poachers.hunter;
      const hunterX = lerp(270, 268, hT);
      const hunterY = lerp(262, 259, hT);
      const hunterPose = psHunter.react > 0 ? "stoke" : hT > 0.45 ? "prone" : hT > 0.15 ? "crouch" : "idle";
      psHunter.x = hunterX; psHunter.y = hunterY;
      renderCampActor("log", hT > 0.4, bh.gone.hunter, () => {
        drawCampPoacher(pctx, hunterX, hunterY, "hunter", 1, hunterPose, (hunterLit || psHunter.react > 0) ? "!" : null, tSec);
      });

      const psPorter = sceneState.poachers.porter;
      const porterBob = psPorter.react > 0 ? Math.round(Math.sin(tSec * 22) * 1) : 0;
      const porterX = lerp(356, 356, pT);
      const porterY = lerp(263, 259, pT) + porterBob;
      const porterPose = (pT > 0.35 || psPorter.react > 0) ? "crouch" : "idle";
      psPorter.x = porterX; psPorter.y = porterY;
      renderCampActor("crates", pT > 0.4, bh.gone.porter, () => {
        drawCampPoacher(pctx, porterX, porterY, "porter", -1, porterPose, (porterLit || psPorter.react > 0) ? "?" : null, tSec);
      });

      const psSab = sceneState.poachers.saboteur;
      const sabX = lerp(392, 437, bT);
      const sabArc = hideState.saboteur.diving && bT > 0.05 && bT < 0.85 ? Math.sin(bT * Math.PI) * 8 : 0;
      const sabY = lerp(267, 263, bT) - sabArc;
      const sabPose = sabArc > 2.2 ? "jump" : bT > 0.55 ? "prone" : bT > 0.25 ? "crouch" : "idle";
      psSab.x = sabX; psSab.y = sabY;
      renderCampActor("rightRock", bT > 0.52, bh.gone.saboteur, () => {
        drawCampPoacher(pctx, sabX, sabY, "saboteur", bT > 0.2 ? 1 : -1, sabPose, (sabLit || psSab.react > 0) ? "!" : null, tSec);
      });

      if (!bh.gone.porter && Math.floor(tSec * (psPorter.react > 0 ? 14 : 2.5)) % 2 === 0) {
        pctx.fillStyle = "#ef4444";
        pctx.fillRect(372, 254, 2, 2);
      }

      // 11. Animated Pixel Campfire Flames (shrink & flicker before puffing out in Blood Moon horror)
      if (fireStrength > 0.02) {
        const fBoost = sceneState.fireFlare > 0 ? Math.round(Math.sin((sceneState.fireFlare / 1.45) * Math.PI) * 5) : 0;
        const f1 = Math.floor(tSec * 10) % 3;
        const f2 = Math.floor(tSec * 14 + 1) % 3;
        const f3 = Math.floor(tSec * 8 + 2) % 3;
        if (fireStrength > 0.55) {
          pctx.fillStyle = "#dc2626";
          pctx.fillRect(campX - 6, campY - 6 - f1 - fBoost, 13, 6 + f1 + fBoost);
          pctx.fillRect(campX - 5, campY - 10 - f2 - fBoost, 10, 5);
          pctx.fillRect(campX - 2 + (f1 - 1), campY - 15 - f3 - fBoost, 5, 5);
          pctx.fillRect(campX + (f2 - 1), campY - 18 - f1 - fBoost, 2, 3);
          pctx.fillStyle = "#f59e0b";
          pctx.fillRect(campX - 4, campY - 5 - f2 - Math.floor(fBoost * 0.7), 9, 5 + f2 + Math.floor(fBoost * 0.7));
          pctx.fillRect(campX - 3, campY - 9 - f1 - Math.floor(fBoost * 0.7), 6, 4);
          pctx.fillRect(campX - 1, campY - 12 - f2 - Math.floor(fBoost * 0.7), 3, 3);
          pctx.fillStyle = "#fef08a";
          pctx.fillRect(campX - 3, campY - 3 - (f1 % 2) - Math.floor(fBoost * 0.4), 6, 3 + (f1 % 2));
          pctx.fillRect(campX - 2, campY - 6 - (f2 % 2) - Math.floor(fBoost * 0.4), 4, 3);
          pctx.fillStyle = "#ffffff";
          pctx.fillRect(campX - 1, campY - 3, 2, 2);
        } else {
          // Dying low ember & sputtering wisp right before puff-out
          const sput = Math.round(fireStrength * 5) + (f1 % 2);
          pctx.fillStyle = "#dc2626";
          pctx.fillRect(campX - 3, campY - sput, 7, sput);
          pctx.fillStyle = "#f59e0b";
          pctx.fillRect(campX - 2, campY - Math.max(2, sput - 1), 4, Math.max(2, sput - 1));
          if (fireStrength > 0.25) {
            pctx.fillStyle = "#fef08a";
            pctx.fillRect(campX - 1, campY - 2, 2, 2);
          }
        }
      }

      // Interactive Black Poacher SUV / Van (foreground road y=255..277; drives forward left, then returns from right)
      if (sceneState.car.phase !== "away") {
        if (!bh.gone.carLightsOut && (sceneState.car.phase === "starting" || sceneState.car.phase === "forward" || sceneState.car.phase === "returning")) {
          pctx.save();
          pctx.globalCompositeOperation = "lighter";
          drawVolumetricBeam(
            pctx,
            sceneState.car.x + 1,
            sceneState.car.y + 14,
            Math.PI + 0.04,
            92,
            0.22,
            0.78 * (0.35 + 0.65 * duskAmt),
            "white"
          );
          pctx.restore();
        }
        drawBlackPoacherCar(pctx, sceneState.car.x, sceneState.car.y, tSec, sceneState.car, bh.gone.carLightsOut);
      }

      // Rising campfire smoke puffs, embers, & vanish puffs
      if (emitParticles) {
        accSmoke += dtSec;
        accEmber += dtSec;
        if (fireStrength > 0.05 && accSmoke > 0.12) {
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
        if (fireStrength > 0.25 && accEmber > 0.08 && duskAmt > 0.25) {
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
          if (p.kind === "ember" || p.kind === "redEmber") p.vx += Math.sin(tSec * 7 + i) * 9 * dtSec;
          if (p.kind === "splash") p.vy += 135 * dtSec;
        }
        if (p.life >= p.max) { particles.splice(i, 1); continue; }
        const a = 1 - p.life / p.max;
        if (p.kind === "shadowSmoke") {
          pctx.fillStyle = `rgba(12, 2, 6, ${(a * 0.84).toFixed(2)})`;
          const sz = p.life > 0.4 ? 5 : 3;
          pctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, sz, sz);
          pctx.fillStyle = `rgba(153, 27, 27, ${(a * 0.48).toFixed(2)})`;
          pctx.fillRect(Math.round(p.x), Math.round(p.y), Math.max(2, sz - 2), Math.max(2, sz - 2));
        } else if (p.kind === "redEmber") {
          pctx.fillStyle = `rgba(252, 165, 165, ${a.toFixed(2)})`;
          pctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
          pctx.fillStyle = `rgba(220, 38, 38, ${(a * 0.72).toFixed(2)})`;
          pctx.fillRect(Math.round(p.x) + 1, Math.round(p.y) + 1, 1, 1);
        } else if (p.kind === "smoke") {
          pctx.fillStyle = `rgba(148, 163, 184, ${(a * 0.26).toFixed(2)})`;
          const sz = p.life > 1.0 ? 4 : p.life > 0.45 ? 3 : 2;
          pctx.fillRect(Math.round(p.x), Math.round(p.y), sz, sz);
        } else if (p.kind === "flare") {
          pctx.fillStyle = `rgba(239, 68, 68, ${(a * 0.48).toFixed(2)})`;
          pctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 4, 5);
          pctx.fillStyle = `rgba(254, 240, 138, ${a.toFixed(2)})`;
          pctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
          pctx.fillStyle = `rgba(255, 255, 255, ${a.toFixed(2)})`;
          pctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
        } else if (p.kind === "spark") {
          pctx.fillStyle = `rgba(94, 234, 212, ${a.toFixed(2)})`;
          pctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 1);
        } else if (p.kind === "splash") {
          pctx.fillStyle = `rgba(186, 230, 253, ${a.toFixed(2)})`;
          pctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
        } else {
          pctx.fillStyle = p.life < 0.45 ? `rgba(254, 240, 138, ${a.toFixed(2)})` : `rgba(249, 115, 22, ${a.toFixed(2)})`;
          pctx.fillRect(Math.round(p.x), Math.round(p.y), p.life < 0.35 ? 2 : 1, 1);
        }
      }

      // 12. Floating dust motes / fireflies (night, blood moon & dusk) & warm pollen motes (day)
      [
        [142, 218, 0.9, 0], [218, 214, 1.1, 2], [422, 208, 0.8, 1],
        [496, 228, 1.2, 3], [286, 218, 0.7, 4], [366, 210, 1.0, 5],
        [182, 236, 0.95, 6], [448, 226, 0.85, 7]
      ].forEach(([fx, fy, sp, off]) => {
        const x = Math.round(fx + Math.sin(tSec * sp + off) * 7);
        const y = Math.round(fy + Math.cos(tSec * sp + off) * 5);
        const inBeam = beamStrength > 0.25 && beams.some(b => pointInBeam(x, y, b.ox, b.oy, b.ang, b.len, b.spr));
        const a = inBeam ? 0.88 * beamStrength : 0.24 + 0.35 * (0.5 + 0.5 * Math.sin(tSec * sp * 2 + off));
        pctx.fillStyle = inBeam
          ? `rgba(224, 242, 254, ${a.toFixed(2)})`
          : bloodAmt > 0.45
            ? `rgba(248, 113, 113, ${(a * 0.95).toFixed(2)})`
            : w.sunset > 0.45
              ? `rgba(253, 186, 116, ${(a * 0.92).toFixed(2)})`
              : w.day > 0.45
                ? `rgba(254, 249, 195, ${(a * 0.78).toFixed(2)})`
                : `rgba(253, 230, 138, ${a.toFixed(2)})`;
        pctx.fillRect(x, y, inBeam ? 2 : 1, 1);
      });
      if (bloodAmt > 0.25) {
        for (let ai = 0; ai < 18; ai++) {
          const ax = Math.round(((hash(ai * 29 + 3) * PW + tSec * (5 + (ai % 4) * 2) + Math.sin(tSec * 1.4 + ai) * 9) % PW + PW) % PW);
          const ay = Math.round(((hash(ai * 41 + 7) * 260 - tSec * (10 + (ai % 3) * 4)) % 290 + 290) % 290);
          const aa = bloodAmt * (0.35 + 0.45 * (0.5 + 0.5 * Math.sin(tSec * 3.1 + ai)));
          pctx.fillStyle = ai % 3 === 0 ? `rgba(252, 165, 165, ${aa.toFixed(2)})` : `rgba(220, 38, 38, ${aa.toFixed(2)})`;
          pctx.fillRect(ax, ay, 1, ai % 4 === 0 ? 2 : 1);
        }
      }

      // 13. Reserve wildlife along the grassy riverbank + left wooden bridge + foreground pines
      if (!bh.gone.wildlife) {
        const stagAlert = beamStrength > 0.25 && beams.some(b => pointInBeam(458, 286, b.ox, b.oy, b.ang, b.len, b.spr));
        drawShadowStag(pctx, 458, 297, -1, tSec, stagAlert, w);
        drawShadowDoe(pctx, 488, 296, -1, tSec, w);

        const wolfWalk = tSec * 0.36;
        const wolfX = lerp(178, 218, 0.5 + 0.5 * Math.sin(wolfWalk));
        const wolfDir = Math.cos(wolfWalk) >= 0 ? 1 : -1;
        drawShadowWolf(pctx, wolfX, 296, wolfDir, wolfWalk * 7, tSec, w);
      }

      // Soft drifting riverbank & lower-woods mist before foreground pines
      const bankMistA = ((tSec * 5.2 + 90) % (PW + 220)) - 110;
      const bankMistB = ((tSec * 3.9 + 390) % (PW + 220)) - 110;
      drawDriftingFog(pctx, forestFogWisp, bankMistA, 286 + Math.sin(tSec * 0.5) * 1.5, 1.18, 0.72, 0.55 * fogScale, bloodForestFogWisp, bloodAmt);
      drawDriftingFog(pctx, logWoodFogWisp, 296 + Math.sin(tSec * 0.44 + 2.1) * 20, 279, 1.25, 0.74, 0.46 * fogScale, bloodLogFogWisp, bloodAmt);
      drawDriftingFog(pctx, forestFogWisp, bankMistB, 288 + Math.cos(tSec * 0.46) * 1.5, 1.10, 0.70, 0.55 * fogScale, bloodForestFogWisp, bloodAmt);

      // Draw left-side perspective wooden bridge & foreground trees (blended Day <-> Sunset <-> Night <-> Blood Moon)
      drawBlendedSceneBuf(pctx, [dayScene.bridgeBuf, sunsetScene.bridgeBuf, nightScene.bridgeBuf, bloodScene.bridgeBuf], w);
      drawBlendedSceneBuf(pctx, [dayScene.foreTreesBuf, sunsetScene.foreTreesBuf, nightScene.foreTreesBuf, bloodScene.foreTreesBuf], w);

      // Progressive encroaching darkness until ONLY the dying campfire remains lit, then pitch black when it puffs out
      if (horrorDark > 0.01) {
        if (!bh.fireOut && fireStrength > 0.02) {
          const litR = lerp(220, 44, clamp((bh.elapsed - 4.0) / 23.5, 0, 1)) * (0.76 + 0.24 * fireStrength);
          const dGrad = pctx.createRadialGradient(campX, campY - 6, Math.max(6, litR * 0.20), campX, campY - 6, litR);
          dGrad.addColorStop(0.0, "rgba(3, 0, 2, 0)");
          dGrad.addColorStop(0.45, `rgba(4, 0, 3, ${(horrorDark * 0.44).toFixed(3)})`);
          dGrad.addColorStop(1.0, `rgba(3, 0, 2, ${Math.min(0.95, horrorDark).toFixed(3)})`);
          pctx.fillStyle = dGrad;
          pctx.fillRect(0, 0, PW, PH);
        } else {
          pctx.fillStyle = `rgba(3, 0, 2, ${Math.min(0.98, horrorDark).toFixed(3)})`;
          pctx.fillRect(0, 0, PW, PH);
        }
      }

      const eyeNightAmt = clamp(w.night + bloodAmt, 0, 1);
      if (eyeNightAmt > 0.05) {
        pctx.save();
        pctx.globalAlpha = eyeNightAmt;
        if (Math.sin(tSec * 0.9) > -0.4) {
          pctx.fillStyle = bloodAmt > 0.45 ? "#ef4444" : "#2dd4bf";
          pctx.fillRect(28, 292, 2, 1); pctx.fillRect(33, 292, 2, 1);
        }
        if (Math.sin(tSec * 0.7 + 2.2) > -0.3) {
          pctx.fillStyle = bloodAmt > 0.45 ? "#f87171" : "#fde68a";
          pctx.fillRect(566, 296, 2, 1); pctx.fillRect(571, 296, 2, 1);
        }
        pctx.restore();
      }

      // Nightmare Blood Moon peering predator/wraith eyes staring out from deep inside the dark woods
      if (bloodAmt > 0.16) {
        pctx.save();
        [
          [18, 232, 0.4, 3], [52, 214, 1.5, 4], [116, 242, 2.7, 3],
          [156, 226, 0.9, 4], [198, 238, 3.2, 3], [434, 218, 1.8, 3],
          [476, 236, 2.4, 4], [524, 222, 0.6, 3], [556, 244, 3.8, 4],
          [588, 266, 1.2, 3], [10, 272, 2.9, 3], [74, 286, 4.1, 3]
        ].forEach(([ex, ey, phase, gap], idx) => {
          const blink = Math.sin(tSec * 1.1 + phase) > 0.94;
          if (blink) return;
          const beamHit = allSpotBeams.some(b => pointInBeam(ex, ey, b.ox, b.oy, b.ang, b.len, b.spr));
          if (beamHit) return;
          pctx.globalAlpha = bloodAmt * (0.65 + 0.35 * Math.sin(tSec * 2.2 + phase));
          pctx.fillStyle = idx % 3 === 0 ? "#fca5a5" : "#ef4444";
          pctx.fillRect(ex, ey, 1, 1);
          pctx.fillRect(ex + gap, ey, 1, 1);
        });
        pctx.restore();
      }

      // Blood Moon Horror Climax: Full-screen Jumpscare -> Corrupted Pixel Glitch -> Reset to Daylight
      if (isBloodActive && bh.phase === "jumpscare") {
        drawHorrorJumpscare(pctx, bh.phaseT, 1.15, tSec);
      } else if (isBloodActive && bh.phase === "glitch") {
        drawHorrorJumpscare(pctx, 1.15, 1.15, tSec);
        const preProg = clamp(bh.phaseT / 0.48, 0, 1);
        applyPixelGlitchEffect(pctx, lctx, 0.72 + preProg * 0.28, tSec, dayScene.skyBuf);
      } else if (sceneState.postGlitchT > 0) {
        applyPixelGlitchEffect(pctx, lctx, clamp(sceneState.postGlitchT / 0.58, 0, 1), tSec, null);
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