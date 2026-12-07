"use strict";

/* GAME SCREEN: map canvas, HUD panels, shop dock, end screen.
   Edit the markup below like a normal HTML file. It is injected before any game code runs.
   (It lives in a .js file because browsers block loading separate .html files when index.html is opened by double-click.) */
document.getElementById("game").innerHTML = `

    <!-- LIVELY SURROUNDINGS BEHIND THE MAP (filled by js/views/backdrop-view.js) -->
    <div id="gameBackdrop" aria-hidden="true"></div>

    <!-- Scrollable / Pannable / Zoomable Fullscreen Map Layer -->
    <div id="viewport" class="board">
      <div id="mapStage">
        <canvas id="canvas" width="720" height="720"></canvas>
      </div>
    </div>

    <!-- TOP FLOATING HUD OVERLAY -->
    <div class="hud-top">
      <div id="hud" class="hud-panel">
        <div class="hud-wildlife">
          <span class="hud-label">Wildlife</span>
          <span class="bar"><i id="healthFill"></i></span>
          <span id="wildlifeIcons" aria-hidden="true"></span>
          <span id="healthText"></span>
          <button id="speedBtn" class="hud-icon-btn" title="Day speed">1&times;</button>
        </div>
        <div class="hud-row2">
          <span id="waveText"></span>
          <span id="difficultyText" class="hud-dim"></span>
          <span id="weatherText" class="hud-chip"></span>
        </div>
      </div>

      <div class="hud-actions">
        <button id="researchBtn" class="hud-icon-btn" title="Research (T)" style="display:none">Research</button>
        <button id="menuBtn" class="hud-icon-btn" title="Menu (M)">Menu</button>
      </div>
    </div>

    <!-- FLOATING INSTRUCTION BANNER -->
    <div id="banner"></div>

    <!-- BOTTOM-RIGHT CAMERA / ZOOM CONTROLS -->
    <div id="mapControls" class="hud-panel">
      <button id="zoomInBtn" title="Zoom in (+)">+</button>
      <button id="zoomOutBtn" title="Zoom out (-)">&minus;</button>
      <button id="centerSpawnBtn" title="Center on drop-off zone">&#x25CE;</button>
      <button id="resetViewBtn" title="Fit map to screen">Fit</button>
    </div>

    <!-- BOTTOM-LEFT SHOP DECK (opens upward, scrolls when it runs out of space) -->
    <div id="shopDock">
      <div class="shop-bar">
        <div id="goldBox" class="hud-panel" title="Gold">
          <canvas id="coinIcon" width="16" height="16"></canvas>
          <b id="goldText"></b>
        </div>
        <button id="shopToggle" title="Open or close the shop (B)">Shop <span id="shopCaret">&#9650;</span></button>
      </div>
      <div id="shop" class="hud-panel"></div>
    </div>

    <!-- TOP-CENTER DAY COUNTDOWN + START BUTTON -->
    <div id="dayBar" class="hud-panel">
      <div class="cd-box">
        <span id="cdLabel"></span>
        <b id="cdTime"></b>
      </div>
      <button class="primary" id="skipBtn">Start</button>
    </div>

    <!-- LOADING OVERLAY -->
    <div id="loading" hidden>
      <div class="ld-title">WAVE BREAKER</div>
      <div class="ld-step" id="loadingText"></div>
      <div class="ld-bar"><i id="loadingFill"></i></div>
      <div class="ld-tips">
        <span>Tip: ranged shots can miss in forest, and mud doubles damage.</span>
        <span>Tip: poachers die when thirst or rations hit zero.</span>
        <span>Tip: fences stall poachers, but they will cut through.</span>
        <span>Tip: the AI never sees what you build after it locks its route.</span>
      </div>
    </div>

    <!-- PAUSE MENU -->
    <div id="pauseMenu" hidden>
      <div class="pm-card">
        <h2>Paused</h2>
        <div class="pm-settings">
          <div class="pm-row"><span>Sound</span><button id="soundToggle" class="pm-switch" role="switch"></button></div>
          <div class="pm-row"><span>Volume</span><input id="volumeSlider" type="range" min="0" max="100" step="5" aria-label="Volume"><output id="volumeText"></output></div>
          <div class="pm-row"><span>Fullscreen</span><button id="fsToggle" class="pm-switch" role="switch"></button></div>
          <details class="pm-key">
            <summary>Map key</summary>
            <div id="legend">
              <span><i style="background:#e8c97a"></i>Desert: 2&times; water</span>
      <span><i style="background:#e4eef8;border:1px solid #b9c9da"></i>Snow: 2&times; rations</span>
      <span><i style="background:#6b9e78"></i>Forest: ranged shots can miss</span>
      <span><i style="background:#a68a64"></i>Mud: 2&times; detection</span>
      <span><i style="background:#3da5d9"></i>Waterhole (Wildlife)</span>
      <span><i style="background:#556b2f"></i>Supply Cache</span>
      <span><i style="background:#7fc8eb"></i>Small spring: refills only a few poachers a day</span>
      <span><i style="background:#c0392b"></i>Berry patch: feeds only a few poachers a day</span>
      <span><i style="background:rgba(61,165,217,.45)"></i>No-build zone near water &amp; caches</span>
      <span><i style="background:#2f6fb0"></i>River &amp; Bridges</span>
      <span><i style="background:#4a5160"></i>Mountain (lookouts only)</span>
            </div>
          </details>
        </div>
        <button id="resumeBtn">Resume</button>
        <button id="restartBtn">Restart</button>
        <button id="mainMenuBtn">Main menu</button>
        <p class="pm-hint">Press Space, M or P to resume</p>
      </div>
    </div>

    <!-- END SCREEN OVERLAY -->
    <div id="endScreen">
      <div class="end-card">
        <h2 id="endTitle"></h2>
        <p id="endStats"></p>
        <div class="row">
          <button class="primary" id="againBtn">Play again</button>
          <button id="endMenuBtn">Menu</button>
        </div>
      </div>
    </div>

`;