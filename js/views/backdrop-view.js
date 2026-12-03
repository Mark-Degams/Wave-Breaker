"use strict";

/* BACKDROP: the lively pixel-art savanna scene behind the map (trees, roads, ponds, wildlife, jeeps).
   Edit the markup below like a normal HTML file. It is injected before any game code runs.
   (It lives in a .js file because browsers block loading separate .html files when index.html is opened by double-click.) */
(function () {
const BACKDROP_SVG = `
<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" focusable="false">
<defs>
  <!-- Ground & Atmosphere Gradients -->
  <linearGradient id="bdGround" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#34513b"/>
    <stop offset="55%" stop-color="#294231"/>
    <stop offset="100%" stop-color="#1a2d24"/>
  </linearGradient>
  <radialGradient id="bdVig" cx="50%" cy="50%" r="72%">
    <stop offset="55%" stop-color="#08100c" stop-opacity="0"/>
    <stop offset="100%" stop-color="#08100c" stop-opacity="0.65"/>
  </radialGradient>
  <linearGradient id="bdHeadlight" x1="0" y1="0.5" x2="1" y2="0.5">
    <stop offset="0%" stop-color="#fef08a" stop-opacity="0.48"/>
    <stop offset="100%" stop-color="#fef08a" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="bdRadarSweep" x1="0" y1="0" x2="1" y2="0.4">
    <stop offset="0%" stop-color="#5eead4" stop-opacity="0.28"/>
    <stop offset="100%" stop-color="#22d3ee" stop-opacity="0"/>
  </linearGradient>

  <!-- Crisp Pixel Terrain Patterns -->
  <pattern id="bdGrass" width="60" height="60" patternUnits="userSpaceOnUse">
    <g fill="#5f8f55" opacity="0.55">
      <rect x="10" y="15" width="3" height="8"/><rect x="7" y="13" width="3" height="5"/><rect x="13" y="12" width="3" height="6"/>
      <rect x="40" y="8" width="3" height="7"/><rect x="43" y="6" width="3" height="6"/>
      <rect x="24" y="42" width="3" height="8"/><rect x="21" y="40" width="3" height="5"/><rect x="27" y="41" width="3" height="6"/>
      <rect x="52" y="38" width="3" height="7"/><rect x="49" y="36" width="3" height="5"/>
    </g>
    <rect x="18" y="30" width="4" height="4" fill="#74a464" opacity="0.28"/>
    <rect x="45" y="25" width="4" height="4" fill="#21382a" opacity="0.35"/>
  </pattern>
  <pattern id="bdPatch" width="240" height="200" patternUnits="userSpaceOnUse">
    <rect x="20" y="30" width="90" height="45" fill="#3d6040" opacity="0.32"/>
    <rect x="35" y="20" width="60" height="65" fill="#3d6040" opacity="0.22"/>
    <rect x="125" y="110" width="100" height="50" fill="#233d2e" opacity="0.36"/>
    <rect x="140" y="100" width="70" height="70" fill="#233d2e" opacity="0.24"/>
  </pattern>

  <!-- Motion Paths (for jeep & bird travel only) -->
  <path id="bdRoad0" d="M -40 880 C 160 780, 330 700, 250 520 C 170 340, 60 260, 180 -40" fill="none"/>
  <path id="bdRoad1" d="M 1640 -40 C 1470 120, 1260 220, 1380 420 C 1500 620, 1560 660, 1420 940" fill="none"/>
  <path id="bdBirdPath0" d="M -90 250 C 120 205, 255 315, 345 610 C 395 775, 290 880, 110 970" fill="none"/>
  <path id="bdBirdPath1" d="M 1680 650 C 1460 560, 1340 430, 1390 220 C 1420 90, 1500 20, 1610 -70" fill="none"/>
</defs>

<!-- 1. PIXELATED SAVANNA GROUND -->
<rect width="1600" height="900" fill="url(#bdGround)"/>
<rect width="1600" height="900" fill="url(#bdPatch)"/>
<rect width="1600" height="900" fill="url(#bdGrass)"/>

<!-- Stepped Sunlit Clearings & Pixel Game Trails -->
<g fill="#5b7f4d" opacity="0.20">
  <rect x="75" y="530" width="270" height="220"/><rect x="115" y="500" width="190" height="280"/>
  <rect x="1235" y="190" width="280" height="240"/><rect x="1275" y="160" width="200" height="300"/>
  <rect x="45" y="100" width="220" height="170"/>
</g>
<g fill="#73694a" opacity="0.28">
  <rect x="95" y="670" width="15" height="10"/><rect x="115" y="655" width="15" height="10"/>
  <rect x="135" y="635" width="15" height="10"/><rect x="160" y="610" width="15" height="10"/>
  <rect x="1360" y="205" width="15" height="10"/><rect x="1385" y="200" width="15" height="10"/><rect x="1410" y="200" width="15" height="10"/>
</g>

<!-- 2. PIXEL-RASTERIZED PERIMETER ROADS -->
<!-- Left Road (bdRoad0): Verge Shadow -->
<g fill="#2c2619" opacity="0.55">
  <rect x="-105" y="890" width="95" height="5"/><rect x="-95" y="885" width="95" height="5"/><rect x="-85" y="880" width="95" height="5"/>
  <rect x="-75" y="875" width="95" height="5"/><rect x="-65" y="870" width="95" height="5"/><rect x="-55" y="865" width="95" height="5"/>
  <rect x="-45" y="860" width="95" height="5"/><rect x="-35" y="855" width="90" height="5"/><rect x="-25" y="850" width="90" height="5"/>
  <rect x="-15" y="845" width="90" height="5"/><rect x="-5" y="840" width="90" height="5"/><rect x="5" y="835" width="90" height="5"/>
  <rect x="15" y="830" width="90" height="5"/><rect x="25" y="825" width="85" height="5"/><rect x="35" y="820" width="85" height="5"/>
  <rect x="45" y="815" width="85" height="5"/><rect x="55" y="810" width="85" height="5"/><rect x="65" y="805" width="85" height="5"/>
  <rect x="75" y="800" width="80" height="5"/><rect x="80" y="795" width="80" height="5"/><rect x="90" y="790" width="80" height="5"/>
  <rect x="95" y="785" width="75" height="5"/><rect x="105" y="780" width="75" height="5"/><rect x="115" y="775" width="75" height="5"/>
  <rect x="125" y="770" width="70" height="5"/><rect x="130" y="765" width="70" height="5"/><rect x="140" y="760" width="65" height="5"/>
  <rect x="145" y="755" width="65" height="5"/><rect x="155" y="750" width="60" height="5"/><rect x="165" y="745" width="60" height="5"/>
  <rect x="170" y="740" width="60" height="5"/><rect x="175" y="735" width="55" height="5"/><rect x="185" y="730" width="55" height="5"/>
  <rect x="190" y="725" width="55" height="5"/><rect x="195" y="720" width="55" height="5"/>
  <rect x="205" y="710" width="50" height="10"/><rect x="210" y="700" width="50" height="10"/><rect x="220" y="690" width="50" height="10"/>
  <rect x="225" y="680" width="45" height="10"/><rect x="235" y="670" width="45" height="10"/><rect x="240" y="660" width="45" height="10"/>
  <rect x="245" y="650" width="40" height="10"/><rect x="245" y="640" width="40" height="10"/><rect x="250" y="630" width="40" height="10"/>
  <rect x="250" y="620" width="40" height="10"/><rect x="250" y="610" width="40" height="10"/><rect x="250" y="600" width="40" height="10"/>
  <rect x="250" y="590" width="40" height="10"/><rect x="250" y="580" width="40" height="10"/><rect x="245" y="570" width="40" height="10"/>
  <rect x="245" y="560" width="40" height="10"/><rect x="240" y="550" width="40" height="10"/><rect x="240" y="540" width="40" height="10"/>
  <rect x="235" y="530" width="40" height="10"/><rect x="230" y="520" width="40" height="10"/><rect x="225" y="510" width="45" height="10"/>
  <rect x="220" y="500" width="45" height="10"/><rect x="215" y="490" width="45" height="10"/><rect x="210" y="480" width="45" height="10"/>
  <rect x="205" y="470" width="45" height="10"/><rect x="200" y="460" width="45" height="10"/><rect x="195" y="450" width="45" height="10"/>
  <rect x="190" y="440" width="45" height="10"/><rect x="185" y="430" width="45" height="10"/><rect x="180" y="420" width="45" height="10"/>
  <rect x="175" y="410" width="45" height="10"/><rect x="170" y="400" width="45" height="10"/><rect x="165" y="390" width="45" height="10"/>
  <rect x="160" y="380" width="45" height="10"/><rect x="155" y="370" width="45" height="10"/><rect x="150" y="360" width="45" height="10"/>
  <rect x="145" y="350" width="45" height="10"/><rect x="140" y="340" width="45" height="10"/><rect x="135" y="330" width="45" height="10"/>
  <rect x="130" y="320" width="45" height="10"/><rect x="125" y="310" width="45" height="10"/><rect x="125" y="300" width="40" height="10"/>
  <rect x="120" y="290" width="40" height="10"/><rect x="120" y="280" width="40" height="10"/><rect x="115" y="270" width="40" height="10"/>
  <rect x="115" y="260" width="40" height="10"/><rect x="110" y="250" width="40" height="10"/><rect x="110" y="240" width="40" height="10"/>
  <rect x="110" y="230" width="40" height="10"/><rect x="110" y="220" width="40" height="10"/><rect x="105" y="210" width="40" height="10"/>
  <rect x="105" y="200" width="40" height="10"/><rect x="105" y="190" width="40" height="10"/><rect x="105" y="180" width="40" height="10"/>
  <rect x="110" y="170" width="40" height="10"/><rect x="110" y="160" width="40" height="10"/><rect x="110" y="150" width="40" height="10"/>
  <rect x="110" y="140" width="40" height="10"/><rect x="110" y="130" width="40" height="10"/><rect x="115" y="120" width="40" height="10"/>
  <rect x="115" y="110" width="40" height="10"/><rect x="115" y="100" width="40" height="10"/><rect x="120" y="90" width="40" height="10"/>
  <rect x="120" y="80" width="40" height="10"/><rect x="125" y="70" width="40" height="10"/><rect x="125" y="60" width="40" height="10"/>
  <rect x="130" y="50" width="40" height="10"/><rect x="130" y="40" width="40" height="10"/><rect x="135" y="30" width="40" height="10"/>
  <rect x="140" y="20" width="40" height="10"/><rect x="140" y="10" width="40" height="10"/><rect x="145" y="0" width="40" height="10"/>
  <rect x="150" y="-10" width="40" height="10"/><rect x="150" y="-20" width="40" height="10"/>
</g>
<!-- Left Road: Main Dirt Surface -->
<g fill="#85764f">
  <rect x="-95" y="890" width="70" height="5"/><rect x="-85" y="885" width="70" height="5"/><rect x="-75" y="880" width="70" height="5"/>
  <rect x="-65" y="875" width="70" height="5"/><rect x="-55" y="870" width="70" height="5"/><rect x="-45" y="865" width="70" height="5"/>
  <rect x="-35" y="860" width="70" height="5"/><rect x="-25" y="855" width="70" height="5"/><rect x="-15" y="850" width="70" height="5"/>
  <rect x="-5" y="845" width="70" height="5"/><rect x="5" y="840" width="70" height="5"/><rect x="15" y="835" width="70" height="5"/>
  <rect x="25" y="830" width="70" height="5"/><rect x="35" y="825" width="65" height="5"/><rect x="45" y="820" width="65" height="5"/>
  <rect x="55" y="815" width="65" height="5"/><rect x="65" y="810" width="65" height="5"/><rect x="75" y="805" width="65" height="5"/>
  <rect x="85" y="800" width="60" height="5"/><rect x="90" y="795" width="60" height="5"/><rect x="100" y="790" width="60" height="5"/>
  <rect x="105" y="785" width="55" height="5"/><rect x="115" y="780" width="55" height="5"/><rect x="125" y="775" width="55" height="5"/>
  <rect x="135" y="770" width="55" height="5"/><rect x="140" y="765" width="50" height="5"/><rect x="150" y="760" width="50" height="5"/>
  <rect x="155" y="755" width="50" height="5"/><rect x="165" y="750" width="45" height="5"/><rect x="175" y="745" width="45" height="5"/>
  <rect x="180" y="740" width="45" height="5"/><rect x="185" y="735" width="45" height="5"/><rect x="190" y="730" width="45" height="5"/>
  <rect x="195" y="725" width="40" height="5"/><rect x="200" y="720" width="40" height="5"/>
  <rect x="210" y="710" width="40" height="10"/><rect x="215" y="700" width="40" height="10"/><rect x="225" y="690" width="35" height="10"/>
  <rect x="230" y="680" width="35" height="10"/><rect x="240" y="670" width="35" height="10"/><rect x="245" y="660" width="35" height="10"/>
  <rect x="250" y="650" width="30" height="10"/><rect x="250" y="640" width="30" height="10"/><rect x="255" y="630" width="30" height="10"/>
  <rect x="255" y="620" width="30" height="10"/><rect x="255" y="610" width="30" height="10"/><rect x="255" y="600" width="30" height="10"/>
  <rect x="255" y="590" width="30" height="10"/><rect x="255" y="580" width="30" height="10"/><rect x="250" y="570" width="30" height="10"/>
  <rect x="250" y="560" width="30" height="10"/><rect x="245" y="550" width="30" height="10"/><rect x="245" y="540" width="30" height="10"/>
  <rect x="240" y="530" width="30" height="10"/><rect x="235" y="520" width="30" height="10"/><rect x="230" y="510" width="35" height="10"/>
  <rect x="225" y="500" width="35" height="10"/><rect x="220" y="490" width="35" height="10"/><rect x="215" y="480" width="35" height="10"/>
  <rect x="210" y="470" width="35" height="10"/><rect x="205" y="460" width="35" height="10"/><rect x="200" y="450" width="35" height="10"/>
  <rect x="195" y="440" width="35" height="10"/><rect x="190" y="430" width="35" height="10"/><rect x="185" y="420" width="35" height="10"/>
  <rect x="180" y="410" width="35" height="10"/><rect x="175" y="400" width="35" height="10"/><rect x="170" y="390" width="35" height="10"/>
  <rect x="165" y="380" width="35" height="10"/><rect x="160" y="370" width="35" height="10"/><rect x="155" y="360" width="35" height="10"/>
  <rect x="150" y="350" width="35" height="10"/><rect x="145" y="340" width="35" height="10"/><rect x="140" y="330" width="35" height="10"/>
  <rect x="135" y="320" width="35" height="10"/><rect x="130" y="310" width="35" height="10"/><rect x="130" y="300" width="30" height="10"/>
  <rect x="125" y="290" width="30" height="10"/><rect x="125" y="280" width="30" height="10"/><rect x="120" y="270" width="30" height="10"/>
  <rect x="120" y="260" width="30" height="10"/><rect x="115" y="250" width="30" height="10"/><rect x="115" y="240" width="30" height="10"/>
  <rect x="115" y="230" width="30" height="10"/><rect x="115" y="220" width="30" height="10"/><rect x="110" y="210" width="30" height="10"/>
  <rect x="110" y="200" width="30" height="10"/><rect x="110" y="190" width="30" height="10"/><rect x="110" y="180" width="30" height="10"/>
  <rect x="115" y="170" width="30" height="10"/><rect x="115" y="160" width="30" height="10"/><rect x="115" y="150" width="30" height="10"/>
  <rect x="115" y="140" width="30" height="10"/><rect x="115" y="130" width="30" height="10"/><rect x="120" y="120" width="30" height="10"/>
  <rect x="120" y="110" width="30" height="10"/><rect x="120" y="100" width="30" height="10"/><rect x="125" y="90" width="30" height="10"/>
  <rect x="125" y="80" width="30" height="10"/><rect x="130" y="70" width="30" height="10"/><rect x="130" y="60" width="30" height="10"/>
  <rect x="135" y="50" width="30" height="10"/><rect x="135" y="40" width="30" height="10"/><rect x="140" y="30" width="30" height="10"/>
  <rect x="145" y="20" width="30" height="10"/><rect x="145" y="10" width="30" height="10"/><rect x="150" y="0" width="30" height="10"/>
  <rect x="155" y="-10" width="30" height="10"/><rect x="155" y="-20" width="30" height="10"/>
</g>
<!-- Left Road: Sunlit Inner Track -->
<g fill="#a08d60" opacity="0.6">
  <rect x="-80" y="890" width="45" height="5"/><rect x="-70" y="885" width="45" height="5"/><rect x="-60" y="880" width="45" height="5"/>
  <rect x="-50" y="875" width="45" height="5"/><rect x="-40" y="870" width="45" height="5"/><rect x="-30" y="865" width="45" height="5"/>
  <rect x="-20" y="860" width="45" height="5"/><rect x="-10" y="855" width="45" height="5"/><rect x="0" y="850" width="45" height="5"/>
  <rect x="10" y="845" width="45" height="5"/><rect x="20" y="840" width="45" height="5"/><rect x="30" y="835" width="45" height="5"/>
  <rect x="40" y="830" width="45" height="5"/><rect x="45" y="825" width="40" height="5"/><rect x="55" y="820" width="40" height="5"/>
  <rect x="65" y="815" width="40" height="5"/><rect x="75" y="810" width="40" height="5"/><rect x="85" y="805" width="40" height="5"/>
  <rect x="95" y="800" width="40" height="5"/><rect x="100" y="795" width="40" height="5"/><rect x="110" y="790" width="40" height="5"/>
  <rect x="115" y="785" width="35" height="5"/><rect x="125" y="780" width="35" height="5"/><rect x="135" y="775" width="35" height="5"/>
  <rect x="145" y="770" width="35" height="5"/><rect x="150" y="765" width="35" height="5"/><rect x="160" y="760" width="30" height="5"/>
  <rect x="165" y="755" width="30" height="5"/><rect x="170" y="750" width="30" height="5"/><rect x="180" y="745" width="30" height="5"/>
  <rect x="185" y="740" width="30" height="5"/><rect x="190" y="735" width="25" height="5"/><rect x="200" y="730" width="25" height="5"/>
  <rect x="205" y="725" width="25" height="5"/><rect x="210" y="720" width="25" height="5"/>
  <rect x="220" y="710" width="25" height="10"/><rect x="225" y="700" width="25" height="10"/><rect x="235" y="690" width="25" height="10"/>
  <rect x="240" y="680" width="20" height="10"/><rect x="245" y="670" width="20" height="10"/><rect x="250" y="660" width="20" height="10"/>
  <rect x="255" y="650" width="20" height="10"/><rect x="255" y="640" width="20" height="10"/><rect x="260" y="630" width="20" height="10"/>
  <rect x="260" y="620" width="20" height="10"/><rect x="260" y="610" width="20" height="10"/><rect x="260" y="600" width="20" height="10"/>
  <rect x="260" y="590" width="20" height="10"/><rect x="260" y="580" width="20" height="10"/><rect x="255" y="570" width="20" height="10"/>
  <rect x="255" y="560" width="20" height="10"/><rect x="250" y="550" width="20" height="10"/><rect x="250" y="540" width="20" height="10"/>
  <rect x="245" y="530" width="20" height="10"/><rect x="240" y="520" width="20" height="10"/><rect x="235" y="510" width="25" height="10"/>
  <rect x="230" y="500" width="25" height="10"/><rect x="225" y="490" width="25" height="10"/><rect x="220" y="480" width="25" height="10"/>
  <rect x="215" y="470" width="25" height="10"/><rect x="210" y="460" width="25" height="10"/><rect x="205" y="450" width="25" height="10"/>
  <rect x="200" y="440" width="25" height="10"/><rect x="195" y="430" width="25" height="10"/><rect x="190" y="420" width="25" height="10"/>
  <rect x="185" y="410" width="25" height="10"/><rect x="180" y="400" width="25" height="10"/><rect x="175" y="390" width="25" height="10"/>
  <rect x="170" y="380" width="25" height="10"/><rect x="165" y="370" width="25" height="10"/><rect x="160" y="360" width="25" height="10"/>
  <rect x="155" y="350" width="25" height="10"/><rect x="150" y="340" width="25" height="10"/><rect x="145" y="330" width="25" height="10"/>
  <rect x="140" y="320" width="25" height="10"/><rect x="135" y="310" width="25" height="10"/><rect x="135" y="300" width="20" height="10"/>
  <rect x="130" y="290" width="20" height="10"/><rect x="130" y="280" width="20" height="10"/><rect x="125" y="270" width="20" height="10"/>
  <rect x="125" y="260" width="20" height="10"/><rect x="120" y="250" width="20" height="10"/><rect x="120" y="240" width="20" height="10"/>
  <rect x="120" y="230" width="20" height="10"/><rect x="120" y="220" width="20" height="10"/><rect x="115" y="210" width="20" height="10"/>
  <rect x="115" y="200" width="20" height="10"/><rect x="115" y="190" width="20" height="10"/><rect x="115" y="180" width="20" height="10"/>
  <rect x="120" y="170" width="20" height="10"/><rect x="120" y="160" width="20" height="10"/><rect x="120" y="150" width="20" height="10"/>
  <rect x="120" y="140" width="20" height="10"/><rect x="120" y="130" width="20" height="10"/><rect x="125" y="120" width="20" height="10"/>
  <rect x="125" y="110" width="20" height="10"/><rect x="125" y="100" width="20" height="10"/><rect x="130" y="90" width="20" height="10"/>
  <rect x="130" y="80" width="20" height="10"/><rect x="135" y="70" width="20" height="10"/><rect x="135" y="60" width="20" height="10"/>
  <rect x="140" y="50" width="20" height="10"/><rect x="140" y="40" width="20" height="10"/><rect x="145" y="30" width="20" height="10"/>
  <rect x="150" y="20" width="20" height="10"/><rect x="150" y="10" width="20" height="10"/><rect x="155" y="0" width="20" height="10"/>
  <rect x="160" y="-10" width="20" height="10"/>
</g>
<!-- Left Road: Pixel Center Dashes -->
<g fill="#d9c58a" opacity="0.65">
  <rect x="-25" y="870" width="10" height="5"/><rect x="5" y="855" width="10" height="5"/><rect x="35" y="840" width="10" height="5"/>
  <rect x="65" y="825" width="10" height="5"/><rect x="95" y="810" width="10" height="5"/><rect x="120" y="795" width="10" height="5"/>
  <rect x="145" y="775" width="10" height="5"/><rect x="170" y="760" width="10" height="5"/><rect x="195" y="740" width="5" height="5"/>
  <rect x="215" y="720" width="5" height="10"/><rect x="240" y="690" width="5" height="10"/><rect x="255" y="660" width="5" height="10"/>
  <rect x="265" y="630" width="5" height="10"/><rect x="265" y="595" width="5" height="10"/><rect x="260" y="560" width="5" height="10"/>
  <rect x="245" y="520" width="5" height="10"/><rect x="230" y="485" width="5" height="10"/><rect x="210" y="450" width="5" height="10"/>
  <rect x="195" y="415" width="5" height="10"/><rect x="175" y="380" width="5" height="10"/><rect x="160" y="345" width="5" height="10"/>
  <rect x="145" y="310" width="5" height="10"/><rect x="135" y="275" width="5" height="10"/><rect x="125" y="240" width="5" height="10"/>
  <rect x="125" y="205" width="5" height="10"/><rect x="125" y="170" width="5" height="10"/><rect x="125" y="135" width="5" height="10"/>
  <rect x="135" y="100" width="5" height="10"/><rect x="140" y="65" width="5" height="10"/><rect x="150" y="30" width="5" height="10"/>
  <rect x="160" y="0" width="5" height="10"/>
</g>

<!-- Right Road (bdRoad1): Verge Shadow -->
<g fill="#2c2619" opacity="0.55">
  <rect x="1595" y="-25" width="60" height="5"/><rect x="1590" y="-20" width="60" height="5"/><rect x="1585" y="-15" width="60" height="5"/>
  <rect x="1575" y="-10" width="60" height="5"/><rect x="1570" y="-5" width="60" height="5"/><rect x="1565" y="0" width="65" height="5"/>
  <rect x="1560" y="5" width="65" height="5"/><rect x="1550" y="10" width="65" height="5"/><rect x="1545" y="15" width="65" height="5"/>
  <rect x="1540" y="20" width="65" height="5"/><rect x="1535" y="25" width="65" height="5"/><rect x="1525" y="30" width="65" height="5"/>
  <rect x="1520" y="35" width="65" height="5"/><rect x="1515" y="40" width="65" height="5"/><rect x="1510" y="45" width="65" height="5"/>
  <rect x="1500" y="50" width="65" height="5"/><rect x="1495" y="55" width="65" height="5"/><rect x="1490" y="60" width="65" height="5"/>
  <rect x="1485" y="65" width="65" height="5"/><rect x="1480" y="70" width="65" height="5"/><rect x="1475" y="75" width="65" height="5"/>
  <rect x="1465" y="80" width="65" height="5"/><rect x="1460" y="85" width="65" height="5"/><rect x="1455" y="90" width="65" height="5"/>
  <rect x="1450" y="95" width="65" height="5"/><rect x="1445" y="100" width="65" height="5"/><rect x="1440" y="105" width="65" height="5"/>
  <rect x="1435" y="110" width="65" height="5"/><rect x="1430" y="115" width="65" height="5"/><rect x="1425" y="120" width="65" height="5"/>
  <rect x="1415" y="125" width="65" height="5"/><rect x="1410" y="130" width="65" height="5"/><rect x="1405" y="135" width="65" height="5"/>
  <rect x="1400" y="140" width="60" height="5"/><rect x="1395" y="145" width="60" height="5"/><rect x="1390" y="150" width="60" height="5"/>
  <rect x="1385" y="155" width="60" height="5"/><rect x="1380" y="160" width="60" height="5"/><rect x="1375" y="165" width="60" height="5"/>
  <rect x="1370" y="170" width="60" height="5"/><rect x="1370" y="175" width="55" height="5"/><rect x="1365" y="180" width="55" height="5"/>
  <rect x="1360" y="185" width="55" height="5"/><rect x="1355" y="190" width="55" height="5"/><rect x="1355" y="195" width="55" height="5"/>
  <rect x="1350" y="200" width="55" height="5"/><rect x="1345" y="205" width="55" height="5"/><rect x="1345" y="210" width="55" height="5"/>
  <rect x="1340" y="215" width="50" height="5"/><rect x="1340" y="220" width="50" height="5"/>
  <rect x="1335" y="230" width="50" height="10"/><rect x="1335" y="240" width="45" height="10"/><rect x="1330" y="250" width="45" height="10"/>
  <rect x="1330" y="260" width="45" height="10"/><rect x="1325" y="270" width="45" height="10"/><rect x="1325" y="280" width="45" height="10"/>
  <rect x="1325" y="290" width="40" height="10"/><rect x="1325" y="300" width="40" height="10"/><rect x="1325" y="310" width="40" height="10"/>
  <rect x="1325" y="320" width="40" height="10"/><rect x="1325" y="330" width="45" height="10"/><rect x="1330" y="340" width="45" height="10"/>
  <rect x="1330" y="350" width="45" height="10"/><rect x="1335" y="360" width="45" height="10"/><rect x="1335" y="370" width="45" height="10"/>
  <rect x="1340" y="380" width="45" height="10"/><rect x="1345" y="390" width="45" height="10"/><rect x="1345" y="400" width="50" height="10"/>
  <rect x="1350" y="410" width="50" height="10"/><rect x="1355" y="420" width="50" height="10"/><rect x="1360" y="430" width="50" height="10"/>
  <rect x="1365" y="440" width="50" height="10"/><rect x="1370" y="450" width="50" height="10"/><rect x="1380" y="460" width="50" height="10"/>
  <rect x="1385" y="470" width="50" height="10"/><rect x="1390" y="480" width="50" height="10"/><rect x="1400" y="490" width="50" height="10"/>
  <rect x="1405" y="500" width="50" height="10"/><rect x="1410" y="510" width="50" height="10"/><rect x="1415" y="520" width="50" height="10"/>
  <rect x="1425" y="530" width="50" height="10"/><rect x="1430" y="540" width="50" height="10"/><rect x="1435" y="550" width="50" height="10"/>
  <rect x="1445" y="560" width="45" height="10"/><rect x="1450" y="570" width="45" height="10"/><rect x="1455" y="580" width="45" height="10"/>
  <rect x="1460" y="590" width="45" height="10"/><rect x="1465" y="600" width="45" height="10"/><rect x="1465" y="610" width="45" height="10"/>
  <rect x="1470" y="620" width="45" height="10"/><rect x="1475" y="630" width="45" height="10"/><rect x="1475" y="640" width="45" height="10"/>
  <rect x="1475" y="650" width="45" height="10"/><rect x="1480" y="660" width="40" height="10"/><rect x="1480" y="670" width="40" height="10"/>
  <rect x="1480" y="680" width="40" height="10"/><rect x="1480" y="690" width="40" height="10"/><rect x="1480" y="700" width="40" height="10"/>
  <rect x="1480" y="710" width="40" height="10"/><rect x="1475" y="720" width="45" height="10"/><rect x="1475" y="730" width="45" height="10"/>
  <rect x="1475" y="740" width="45" height="10"/><rect x="1470" y="750" width="45" height="10"/><rect x="1470" y="760" width="45" height="10"/>
  <rect x="1465" y="770" width="45" height="10"/><rect x="1465" y="780" width="45" height="10"/><rect x="1460" y="790" width="45" height="10"/>
  <rect x="1455" y="800" width="45" height="10"/><rect x="1455" y="810" width="45" height="10"/><rect x="1450" y="820" width="45" height="10"/>
  <rect x="1445" y="830" width="45" height="10"/><rect x="1440" y="840" width="45" height="10"/><rect x="1435" y="850" width="45" height="10"/>
  <rect x="1435" y="860" width="45" height="10"/><rect x="1430" y="870" width="45" height="10"/><rect x="1425" y="880" width="45" height="10"/>
  <rect x="1420" y="890" width="45" height="10"/>
</g>
<!-- Right Road: Main Dirt Surface -->
<g fill="#85764f">
  <rect x="1600" y="-25" width="50" height="5"/><rect x="1595" y="-20" width="50" height="5"/><rect x="1590" y="-15" width="50" height="5"/>
  <rect x="1580" y="-10" width="50" height="5"/><rect x="1575" y="-5" width="50" height="5"/><rect x="1570" y="0" width="50" height="5"/>
  <rect x="1565" y="5" width="50" height="5"/><rect x="1555" y="10" width="50" height="5"/><rect x="1550" y="15" width="50" height="5"/>
  <rect x="1545" y="20" width="50" height="5"/><rect x="1540" y="25" width="50" height="5"/><rect x="1530" y="30" width="50" height="5"/>
  <rect x="1525" y="35" width="50" height="5"/><rect x="1520" y="40" width="50" height="5"/><rect x="1515" y="45" width="50" height="5"/>
  <rect x="1505" y="50" width="50" height="5"/><rect x="1500" y="55" width="50" height="5"/><rect x="1495" y="60" width="50" height="5"/>
  <rect x="1490" y="65" width="50" height="5"/><rect x="1485" y="70" width="50" height="5"/><rect x="1480" y="75" width="50" height="5"/>
  <rect x="1470" y="80" width="50" height="5"/><rect x="1465" y="85" width="50" height="5"/><rect x="1460" y="90" width="50" height="5"/>
  <rect x="1455" y="95" width="50" height="5"/><rect x="1450" y="100" width="50" height="5"/><rect x="1445" y="105" width="50" height="5"/>
  <rect x="1440" y="110" width="50" height="5"/><rect x="1435" y="115" width="50" height="5"/><rect x="1430" y="120" width="50" height="5"/>
  <rect x="1420" y="125" width="50" height="5"/><rect x="1415" y="130" width="50" height="5"/><rect x="1410" y="135" width="50" height="5"/>
  <rect x="1405" y="140" width="45" height="5"/><rect x="1400" y="145" width="45" height="5"/><rect x="1395" y="150" width="45" height="5"/>
  <rect x="1390" y="155" width="45" height="5"/><rect x="1385" y="160" width="45" height="5"/><rect x="1380" y="165" width="45" height="5"/>
  <rect x="1375" y="170" width="45" height="5"/><rect x="1375" y="175" width="40" height="5"/><rect x="1370" y="180" width="40" height="5"/>
  <rect x="1365" y="185" width="40" height="5"/><rect x="1360" y="190" width="40" height="5"/><rect x="1360" y="195" width="40" height="5"/>
  <rect x="1355" y="200" width="40" height="5"/><rect x="1350" y="205" width="40" height="5"/><rect x="1350" y="210" width="40" height="5"/>
  <rect x="1345" y="215" width="40" height="5"/><rect x="1345" y="220" width="40" height="5"/>
  <rect x="1340" y="230" width="35" height="10"/><rect x="1340" y="240" width="35" height="10"/><rect x="1335" y="250" width="35" height="10"/>
  <rect x="1335" y="260" width="35" height="10"/><rect x="1330" y="270" width="35" height="10"/><rect x="1330" y="280" width="35" height="10"/>
  <rect x="1330" y="290" width="30" height="10"/><rect x="1330" y="300" width="30" height="10"/><rect x="1330" y="310" width="30" height="10"/>
  <rect x="1330" y="320" width="30" height="10"/><rect x="1330" y="330" width="35" height="10"/><rect x="1335" y="340" width="35" height="10"/>
  <rect x="1335" y="350" width="35" height="10"/><rect x="1340" y="360" width="35" height="10"/><rect x="1340" y="370" width="35" height="10"/>
  <rect x="1345" y="380" width="35" height="10"/><rect x="1350" y="390" width="35" height="10"/><rect x="1350" y="400" width="40" height="10"/>
  <rect x="1355" y="410" width="40" height="10"/><rect x="1360" y="420" width="40" height="10"/><rect x="1365" y="430" width="40" height="10"/>
  <rect x="1370" y="440" width="40" height="10"/><rect x="1375" y="450" width="40" height="10"/><rect x="1385" y="460" width="40" height="10"/>
  <rect x="1390" y="470" width="40" height="10"/><rect x="1395" y="480" width="40" height="10"/><rect x="1405" y="490" width="40" height="10"/>
  <rect x="1410" y="500" width="40" height="10"/><rect x="1415" y="510" width="40" height="10"/><rect x="1420" y="520" width="40" height="10"/>
  <rect x="1430" y="530" width="40" height="10"/><rect x="1435" y="540" width="40" height="10"/><rect x="1440" y="550" width="40" height="10"/>
  <rect x="1450" y="560" width="35" height="10"/><rect x="1455" y="570" width="35" height="10"/><rect x="1460" y="580" width="35" height="10"/>
  <rect x="1465" y="590" width="35" height="10"/><rect x="1470" y="600" width="35" height="10"/><rect x="1470" y="610" width="35" height="10"/>
  <rect x="1475" y="620" width="35" height="10"/><rect x="1480" y="630" width="35" height="10"/><rect x="1480" y="640" width="35" height="10"/>
  <rect x="1480" y="650" width="35" height="10"/><rect x="1485" y="660" width="30" height="10"/><rect x="1485" y="670" width="30" height="10"/>
  <rect x="1485" y="680" width="30" height="10"/><rect x="1485" y="690" width="30" height="10"/><rect x="1485" y="700" width="30" height="10"/>
  <rect x="1485" y="710" width="30" height="10"/><rect x="1480" y="720" width="35" height="10"/><rect x="1480" y="730" width="35" height="10"/>
  <rect x="1480" y="740" width="35" height="10"/><rect x="1475" y="750" width="35" height="10"/><rect x="1475" y="760" width="35" height="10"/>
  <rect x="1470" y="770" width="35" height="10"/><rect x="1470" y="780" width="35" height="10"/><rect x="1465" y="790" width="35" height="10"/>
  <rect x="1460" y="800" width="35" height="10"/><rect x="1460" y="810" width="35" height="10"/><rect x="1455" y="820" width="35" height="10"/>
  <rect x="1450" y="830" width="35" height="10"/><rect x="1445" y="840" width="35" height="10"/><rect x="1440" y="850" width="35" height="10"/>
  <rect x="1440" y="860" width="35" height="10"/><rect x="1435" y="870" width="35" height="10"/><rect x="1430" y="880" width="35" height="10"/>
  <rect x="1425" y="890" width="35" height="10"/>
</g>
<!-- Right Road: Sunlit Inner Track -->
<g fill="#a08d60" opacity="0.6">
  <rect x="1605" y="-20" width="30" height="5"/><rect x="1600" y="-15" width="30" height="5"/><rect x="1590" y="-10" width="30" height="5"/>
  <rect x="1585" y="-5" width="30" height="5"/><rect x="1580" y="0" width="30" height="5"/><rect x="1575" y="5" width="30" height="5"/>
  <rect x="1565" y="10" width="30" height="5"/><rect x="1560" y="15" width="30" height="5"/><rect x="1555" y="20" width="30" height="5"/>
  <rect x="1550" y="25" width="30" height="5"/><rect x="1540" y="30" width="30" height="5"/><rect x="1535" y="35" width="30" height="5"/>
  <rect x="1530" y="40" width="30" height="5"/><rect x="1525" y="45" width="30" height="5"/><rect x="1515" y="50" width="30" height="5"/>
  <rect x="1510" y="55" width="30" height="5"/><rect x="1505" y="60" width="30" height="5"/><rect x="1500" y="65" width="30" height="5"/>
  <rect x="1495" y="70" width="30" height="5"/><rect x="1490" y="75" width="30" height="5"/><rect x="1480" y="80" width="30" height="5"/>
  <rect x="1475" y="85" width="30" height="5"/><rect x="1470" y="90" width="30" height="5"/><rect x="1465" y="95" width="30" height="5"/>
  <rect x="1460" y="100" width="30" height="5"/><rect x="1455" y="105" width="30" height="5"/><rect x="1450" y="110" width="30" height="5"/>
  <rect x="1445" y="115" width="30" height="5"/><rect x="1440" y="120" width="30" height="5"/><rect x="1430" y="125" width="30" height="5"/>
  <rect x="1425" y="130" width="30" height="5"/><rect x="1420" y="135" width="30" height="5"/><rect x="1415" y="140" width="25" height="5"/>
  <rect x="1410" y="145" width="25" height="5"/><rect x="1405" y="150" width="25" height="5"/><rect x="1400" y="155" width="25" height="5"/>
  <rect x="1395" y="160" width="25" height="5"/><rect x="1390" y="165" width="25" height="5"/><rect x="1385" y="170" width="25" height="5"/>
  <rect x="1385" y="175" width="20" height="5"/><rect x="1380" y="180" width="20" height="5"/><rect x="1375" y="185" width="20" height="5"/>
  <rect x="1370" y="190" width="20" height="5"/><rect x="1370" y="195" width="20" height="5"/><rect x="1365" y="200" width="20" height="5"/>
  <rect x="1360" y="205" width="20" height="5"/><rect x="1360" y="210" width="20" height="5"/><rect x="1355" y="215" width="20" height="5"/>
  <rect x="1355" y="220" width="20" height="5"/>
  <rect x="1345" y="230" width="25" height="10"/><rect x="1345" y="240" width="25" height="10"/><rect x="1340" y="250" width="25" height="10"/>
  <rect x="1340" y="260" width="25" height="10"/><rect x="1335" y="270" width="25" height="10"/><rect x="1335" y="280" width="25" height="10"/>
  <rect x="1335" y="290" width="20" height="10"/><rect x="1335" y="300" width="20" height="10"/><rect x="1335" y="310" width="20" height="10"/>
  <rect x="1335" y="320" width="20" height="10"/><rect x="1335" y="330" width="25" height="10"/><rect x="1340" y="340" width="25" height="10"/>
  <rect x="1340" y="350" width="25" height="10"/><rect x="1345" y="360" width="25" height="10"/><rect x="1345" y="370" width="25" height="10"/>
  <rect x="1350" y="380" width="25" height="10"/><rect x="1355" y="390" width="25" height="10"/><rect x="1360" y="400" width="25" height="10"/>
  <rect x="1365" y="410" width="25" height="10"/><rect x="1370" y="420" width="25" height="10"/><rect x="1375" y="430" width="25" height="10"/>
  <rect x="1380" y="440" width="25" height="10"/><rect x="1385" y="450" width="25" height="10"/><rect x="1395" y="460" width="25" height="10"/>
  <rect x="1400" y="470" width="25" height="10"/><rect x="1405" y="480" width="25" height="10"/><rect x="1415" y="490" width="25" height="10"/>
  <rect x="1420" y="500" width="25" height="10"/><rect x="1425" y="510" width="25" height="10"/><rect x="1430" y="520" width="25" height="10"/>
  <rect x="1440" y="530" width="25" height="10"/><rect x="1445" y="540" width="25" height="10"/><rect x="1450" y="550" width="25" height="10"/>
  <rect x="1455" y="560" width="25" height="10"/><rect x="1460" y="570" width="25" height="10"/><rect x="1465" y="580" width="25" height="10"/>
  <rect x="1470" y="590" width="25" height="10"/><rect x="1475" y="600" width="25" height="10"/><rect x="1475" y="610" width="25" height="10"/>
  <rect x="1480" y="620" width="25" height="10"/><rect x="1485" y="630" width="25" height="10"/><rect x="1485" y="640" width="25" height="10"/>
  <rect x="1485" y="650" width="25" height="10"/><rect x="1490" y="660" width="20" height="10"/><rect x="1490" y="670" width="20" height="10"/>
  <rect x="1490" y="680" width="20" height="10"/><rect x="1490" y="690" width="20" height="10"/><rect x="1490" y="700" width="20" height="10"/>
  <rect x="1490" y="710" width="20" height="10"/><rect x="1485" y="720" width="25" height="10"/><rect x="1485" y="730" width="25" height="10"/>
  <rect x="1485" y="740" width="25" height="10"/><rect x="1480" y="750" width="25" height="10"/><rect x="1480" y="760" width="25" height="10"/>
  <rect x="1475" y="770" width="25" height="10"/><rect x="1475" y="780" width="25" height="10"/><rect x="1470" y="790" width="25" height="10"/>
  <rect x="1465" y="800" width="25" height="10"/><rect x="1465" y="810" width="25" height="10"/><rect x="1460" y="820" width="25" height="10"/>
  <rect x="1455" y="830" width="25" height="10"/><rect x="1450" y="840" width="25" height="10"/><rect x="1445" y="850" width="25" height="10"/>
  <rect x="1445" y="860" width="25" height="10"/><rect x="1440" y="870" width="25" height="10"/><rect x="1435" y="880" width="25" height="10"/>
  <rect x="1430" y="890" width="25" height="10"/>
</g>
<!-- Right Road: Pixel Center Dashes -->
<g fill="#d9c58a" opacity="0.65">
  <rect x="1585" y="5" width="10" height="5"/><rect x="1555" y="30" width="10" height="5"/><rect x="1520" y="60" width="10" height="5"/>
  <rect x="1485" y="90" width="10" height="5"/><rect x="1455" y="115" width="10" height="5"/><rect x="1425" y="145" width="10" height="5"/>
  <rect x="1395" y="175" width="5" height="10"/><rect x="1370" y="210" width="5" height="10"/><rect x="1350" y="250" width="5" height="10"/>
  <rect x="1340" y="290" width="5" height="10"/><rect x="1345" y="330" width="5" height="10"/><rect x="1355" y="370" width="5" height="10"/>
  <rect x="1375" y="410" width="5" height="10"/><rect x="1395" y="450" width="5" height="10"/><rect x="1420" y="490" width="5" height="10"/>
  <rect x="1445" y="530" width="5" height="10"/><rect x="1470" y="570" width="5" height="10"/><rect x="1490" y="610" width="5" height="10"/>
  <rect x="1500" y="655" width="5" height="10"/><rect x="1500" y="700" width="5" height="10"/><rect x="1490" y="745" width="5" height="10"/>
  <rect x="1480" y="785" width="5" height="10"/><rect x="1465" y="825" width="5" height="10"/><rect x="1450" y="865" width="5" height="10"/>
</g>

<!-- Pixel Milepost Markers -->
<g fill="#d9c58a" stroke="#2c2619" stroke-width="2">
  <rect x="284" y="538" width="7" height="7"/><rect x="148" y="236" width="7" height="7"/>
  <rect x="1308" y="256" width="7" height="7"/><rect x="1474" y="608" width="7" height="7"/>
</g>

<!-- 3. STEPPED PIXEL WATERHOLES -->
<!-- Top-Right Pixel Waterhole -->
<g transform="translate(1505, 198)">
  <rect x="-115" y="-30" width="230" height="60" fill="#cbb57a" opacity="0.9"/>
  <rect x="-95" y="-55" width="190" height="110" fill="#cbb57a" opacity="0.9"/>
  <rect x="-65" y="-75" width="130" height="150" fill="#cbb57a" opacity="0.9"/>
  <rect x="-100" y="-22" width="200" height="44" fill="#1f6c9a"/>
  <rect x="-80" y="-44" width="160" height="88" fill="#1f6c9a"/>
  <rect x="-50" y="-60" width="100" height="120" fill="#1f6c9a"/>
  <rect x="-70" y="-25" width="145" height="50" fill="#328fc2" opacity="0.72"/>
  <rect x="-50" y="-42" width="105" height="84" fill="#328fc2" opacity="0.55"/>
  <rect x="-55" y="-28" width="60" height="10" fill="#7fc8eb" opacity="0.55"/>
  <rect x="-40" y="-18" width="35" height="6" fill="#bfe8ff" opacity="0.5"/>
  <rect x="35" y="-30" width="14" height="10" fill="#4d8b55"/>
  <rect x="40" y="-28" width="5" height="5" fill="#fbcfe8"/>
  <rect x="-55" y="18" width="12" height="10" fill="#4d8b55"/>
  <g class="bd-ripple" fill="#bfe8ff">
    <rect x="-28" y="-26" width="48" height="3"/>
    <rect x="-38" y="-23" width="10" height="3"/><rect x="20" y="-23" width="10" height="3"/>
    <rect x="-45" y="-20" width="7" height="4"/><rect x="30" y="-20" width="7" height="4"/>
    <rect x="-49" y="-16" width="4" height="6"/><rect x="37" y="-16" width="4" height="6"/>
    <rect x="-52" y="-10" width="3" height="24"/><rect x="41" y="-10" width="3" height="24"/>
    <rect x="-49" y="14" width="4" height="6"/><rect x="37" y="14" width="4" height="6"/>
    <rect x="-45" y="20" width="7" height="4"/><rect x="30" y="20" width="7" height="4"/>
    <rect x="-38" y="24" width="10" height="3"/><rect x="20" y="24" width="10" height="3"/>
    <rect x="-28" y="27" width="48" height="3"/>
  </g>
  <g class="bd-ripple d3" fill="#bfe8ff">
    <rect x="-38" y="-10" width="32" height="3"/>
    <rect x="-46" y="-7" width="8" height="3"/><rect x="-6" y="-7" width="8" height="3"/>
    <rect x="-51" y="-4" width="5" height="4"/><rect x="2" y="-4" width="5" height="4"/>
    <rect x="-54" y="0" width="3" height="16"/><rect x="7" y="0" width="3" height="16"/>
    <rect x="-51" y="16" width="5" height="4"/><rect x="2" y="16" width="5" height="4"/>
    <rect x="-46" y="20" width="8" height="3"/><rect x="-6" y="20" width="8" height="3"/>
    <rect x="-38" y="23" width="32" height="3"/>
  </g>
  <g fill="#5c8a45">
    <rect x="-95" y="-48" width="4" height="16"/><rect x="-87" y="-54" width="4" height="18"/>
    <rect x="75" y="25" width="4" height="16"/><rect x="83" y="20" width="4" height="16"/>
    <rect x="-25" y="50" width="4" height="16"/><rect x="-15" y="52" width="4" height="16"/>
  </g>
  <rect x="-87" y="-58" width="4" height="6" fill="#6b4423"/>
  <rect x="83" y="16" width="4" height="6" fill="#6b4423"/>
</g>

<!-- Bottom-Left Pixel Waterhole -->
<g transform="translate(128, 725)">
  <rect x="-100" y="-25" width="200" height="50" fill="#cbb57a" opacity="0.9"/>
  <rect x="-80" y="-48" width="160" height="96" fill="#cbb57a" opacity="0.9"/>
  <rect x="-50" y="-65" width="100" height="130" fill="#cbb57a" opacity="0.9"/>
  <rect x="-85" y="-18" width="170" height="36" fill="#1f6c9a"/>
  <rect x="-65" y="-38" width="130" height="76" fill="#1f6c9a"/>
  <rect x="-40" y="-52" width="80" height="104" fill="#1f6c9a"/>
  <rect x="-58" y="-22" width="120" height="44" fill="#328fc2" opacity="0.72"/>
  <rect x="-44" y="-22" width="50" height="8" fill="#7fc8eb" opacity="0.55"/>
  <rect x="34" y="-20" width="12" height="10" fill="#4d8b55"/>
  <rect x="38" y="-18" width="4" height="4" fill="#fef08a"/>
  <rect x="-44" y="14" width="12" height="10" fill="#4d8b55"/>
  <g class="bd-ripple d2" fill="#bfe8ff">
    <rect x="-19" y="-22" width="42" height="3"/>
    <rect x="-28" y="-19" width="9" height="3"/><rect x="23" y="-19" width="9" height="3"/>
    <rect x="-34" y="-16" width="6" height="4"/><rect x="32" y="-16" width="6" height="4"/>
    <rect x="-37" y="-12" width="3" height="5"/><rect x="38" y="-12" width="3" height="5"/>
    <rect x="-40" y="-7" width="3" height="18"/><rect x="41" y="-7" width="3" height="18"/>
    <rect x="-37" y="11" width="3" height="5"/><rect x="38" y="11" width="3" height="5"/>
    <rect x="-34" y="16" width="6" height="4"/><rect x="32" y="16" width="6" height="4"/>
    <rect x="-28" y="20" width="9" height="3"/><rect x="23" y="20" width="9" height="3"/>
    <rect x="-19" y="23" width="42" height="3"/>
  </g>
  <g class="bd-ripple d3" fill="#bfe8ff">
    <rect x="-30" y="-10" width="28" height="3"/>
    <rect x="-37" y="-7" width="7" height="3"/><rect x="-2" y="-7" width="7" height="3"/>
    <rect x="-41" y="-4" width="4" height="4"/><rect x="5" y="-4" width="4" height="4"/>
    <rect x="-44" y="0" width="3" height="12"/><rect x="9" y="0" width="3" height="12"/>
    <rect x="-41" y="12" width="4" height="4"/><rect x="5" y="12" width="4" height="4"/>
    <rect x="-37" y="16" width="7" height="3"/><rect x="-2" y="16" width="7" height="3"/>
    <rect x="-30" y="19" width="28" height="3"/>
  </g>
  <g fill="#5c8a45">
    <rect x="64" y="-44" width="4" height="16"/><rect x="72" y="-48" width="4" height="18"/>
    <rect x="-68" y="24" width="4" height="16"/><rect x="-60" y="28" width="4" height="16"/>
  </g>
  <rect x="72" y="-52" width="4" height="6" fill="#6b4423"/>
  <rect x="-60" y="22" width="4" height="6" fill="#6b4423"/>
</g>

<!-- 4. PIXEL RANGER OUTPOST (Left Clearing) -->
<g transform="translate(106, 404)">
  <g>
    <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="18s" repeatCount="indefinite"/>
    <path d="M 0 0 L 135 -48 L 135 48 Z" fill="url(#bdRadarSweep)" opacity="0.65"/>
  </g>
  <rect x="-18" y="-10" width="46" height="34" fill="#09110c" opacity="0.36"/>
  <rect x="-22" y="-16" width="46" height="34" fill="#6b5235" stroke="#241b10" stroke-width="2"/>
  <rect x="-15" y="-11" width="30" height="22" fill="#236a6e" stroke="#102124" stroke-width="2"/>
  <rect x="-15" y="-1" width="30" height="3" fill="#16474b"/>
  <rect x="-11" y="-8" width="12" height="6" fill="#38bdf8" opacity="0.78"/>
  <rect x="-3" y="-3" width="6" height="6" fill="#fbbf24">
    <animate attributeName="opacity" values="1;0.35;1" dur="2.2s" repeatCount="indefinite"/>
  </rect>
</g>

<!-- 5. PIXELATED RESERVE WILDLIFE -->
<g transform="translate(76, 636) rotate(28)">
  <rect x="-14" y="-7" width="32" height="22" fill="#09110c" opacity="0.34"/>
  <rect x="14" y="-6" width="8" height="3" fill="#f1f5f9"/>
  <rect x="14" y="3" width="8" height="3" fill="#f1f5f9"/>
  <rect x="14" y="-2" width="13" height="5" fill="#5c6672"/>
  <g>
    <animateTransform attributeName="transform" type="scale" values="1 1;1 1.08;1 1" dur="4.2s" repeatCount="indefinite"/>
    <rect x="-2" y="-14" width="10" height="6" fill="#4c5561"/>
    <rect x="-2" y="8" width="10" height="6" fill="#4c5561"/>
  </g>
  <rect x="-16" y="-10" width="26" height="20" fill="#646f7d" stroke="#262c34" stroke-width="2"/>
  <rect x="4" y="-7" width="12" height="14" fill="#707b89" stroke="#262c34" stroke-width="2"/>
</g>
<g transform="translate(50, 654) rotate(22)">
  <rect x="-8" y="-4" width="20" height="14" fill="#09110c" opacity="0.3"/>
  <rect x="8" y="-2" width="8" height="4" fill="#646f7d"/>
  <rect x="-10" y="-6" width="16" height="12" fill="#707b89" stroke="#262c34" stroke-width="1.8"/>
  <rect x="2" y="-4" width="8" height="8" fill="#7b8794" stroke="#262c34" stroke-width="1.8"/>
</g>
<g transform="translate(1312, 502) rotate(-35)">
  <rect x="-7" y="-2" width="16" height="8" fill="#09110c" opacity="0.28"/>
  <rect x="-8" y="-4" width="15" height="7" fill="#c28e54" stroke="#452b13" stroke-width="1.5"/>
  <rect x="6" y="-3" width="5" height="5" fill="#d4a36a">
    <animateTransform attributeName="transform" type="translate" values="0 0;2 0;0 0" dur="3.6s" repeatCount="indefinite"/>
  </rect>
</g>
<g transform="translate(1334, 526) rotate(-52)">
  <rect x="-7" y="-2" width="15" height="8" fill="#09110c" opacity="0.28"/>
  <rect x="-8" y="-4" width="14" height="7" fill="#b98349" stroke="#452b13" stroke-width="1.5"/>
  <rect x="5" y="-3" width="5" height="5" fill="#cca068">
    <animateTransform attributeName="transform" type="translate" values="0 0;2 0;0 0" dur="4.4s" begin="-1.5s" repeatCount="indefinite"/>
  </rect>
</g>
<g transform="translate(1372, 134) rotate(145)">
  <rect x="-7" y="-2" width="15" height="8" fill="#09110c" opacity="0.28"/>
  <rect x="-8" y="-4" width="14" height="7" fill="#c28e54" stroke="#452b13" stroke-width="1.5"/>
  <rect x="5" y="-3" width="5" height="5" fill="#d4a36a"/>
</g>

<!-- 6. STEPPED PIXEL ROCKS -->
<g><rect x="1580" y="395" width="24" height="18" fill="#0b140f" opacity="0.35"/><rect x="1576" y="390" width="24" height="16" fill="#64748b"/><rect x="1578" y="392" width="12" height="8" fill="#94a3b8"/></g>
<g><rect x="184" y="65" width="18" height="12" fill="#0b140f" opacity="0.35"/><rect x="180" y="61" width="18" height="12" fill="#64748b"/><rect x="182" y="63" width="9" height="5" fill="#94a3b8"/></g>
<g><rect x="818" y="8" width="16" height="12" fill="#0b140f" opacity="0.35"/><rect x="814" y="4" width="16" height="12" fill="#64748b"/><rect x="816" y="6" width="8" height="5" fill="#94a3b8"/></g>
<g><rect x="1262" y="660" width="18" height="14" fill="#0b140f" opacity="0.35"/><rect x="1258" y="656" width="18" height="14" fill="#64748b"/><rect x="1260" y="658" width="9" height="6" fill="#94a3b8"/></g>
<g><rect x="1512" y="358" width="22" height="16" fill="#0b140f" opacity="0.35"/><rect x="1508" y="354" width="22" height="16" fill="#64748b"/><rect x="1510" y="356" width="10" height="7" fill="#94a3b8"/></g>
<g><rect x="34" y="516" width="16" height="12" fill="#0b140f" opacity="0.35"/><rect x="30" y="512" width="16" height="12" fill="#64748b"/><rect x="32" y="514" width="8" height="5" fill="#94a3b8"/></g>
<g><rect x="162" y="125" width="18" height="12" fill="#0b140f" opacity="0.35"/><rect x="158" y="121" width="18" height="12" fill="#64748b"/><rect x="160" y="123" width="9" height="5" fill="#94a3b8"/></g>
<g><rect x="565" y="888" width="15" height="11" fill="#0b140f" opacity="0.35"/><rect x="562" y="884" width="15" height="11" fill="#64748b"/><rect x="564" y="886" width="7" height="5" fill="#94a3b8"/></g>
<g><rect x="1362" y="562" width="20" height="14" fill="#0b140f" opacity="0.35"/><rect x="1358" y="558" width="20" height="14" fill="#64748b"/><rect x="1360" y="560" width="10" height="6" fill="#94a3b8"/></g>
<g><rect x="360" y="537" width="22" height="15" fill="#0b140f" opacity="0.35"/><rect x="356" y="533" width="22" height="15" fill="#64748b"/><rect x="358" y="535" width="10" height="7" fill="#94a3b8"/></g>
<g><rect x="742" y="888" width="24" height="16" fill="#0b140f" opacity="0.35"/><rect x="738" y="884" width="24" height="16" fill="#64748b"/><rect x="740" y="886" width="11" height="8" fill="#94a3b8"/></g>
<g><rect x="366" y="750" width="22" height="16" fill="#0b140f" opacity="0.35"/><rect x="362" y="746" width="22" height="16" fill="#64748b"/><rect x="364" y="748" width="10" height="7" fill="#94a3b8"/></g>
<g><rect x="1580" y="52" width="26" height="18" fill="#0b140f" opacity="0.35"/><rect x="1576" y="48" width="26" height="18" fill="#64748b"/><rect x="1578" y="50" width="12" height="8" fill="#94a3b8"/></g>
<g><rect x="1282" y="405" width="20" height="14" fill="#0b140f" opacity="0.35"/><rect x="1278" y="401" width="20" height="14" fill="#64748b"/><rect x="1280" y="403" width="10" height="6" fill="#94a3b8"/></g>
<g><rect x="1360" y="690" width="20" height="15" fill="#0b140f" opacity="0.35"/><rect x="1356" y="686" width="20" height="15" fill="#64748b"/><rect x="1358" y="688" width="10" height="7" fill="#94a3b8"/></g>

<!-- 7. STEPPED PIXEL BUSHES -->
<g><rect x="1297" y="354" width="20" height="12" fill="#0b140f" opacity="0.3"/><rect x="1295" y="348" width="18" height="16" fill="#3b7048"/><rect x="1296" y="349" width="10" height="9" fill="#5d9a5e"/></g>
<g><rect x="1486" y="875" width="22" height="14" fill="#0b140f" opacity="0.3"/><rect x="1484" y="869" width="20" height="18" fill="#3b7048"/><rect x="1485" y="870" width="11" height="10" fill="#5d9a5e"/></g>
<g><rect x="320" y="262" width="26" height="16" fill="#0b140f" opacity="0.3"/><rect x="316" y="254" width="26" height="22" fill="#3b7048"/><rect x="318" y="256" width="14" height="12" fill="#5d9a5e"/></g>
<g><rect x="317" y="565" width="18" height="12" fill="#0b140f" opacity="0.3"/><rect x="314" y="559" width="16" height="15" fill="#3b7048"/><rect x="315" y="561" width="9" height="8" fill="#5d9a5e"/></g>
<g><rect x="1402" y="42" width="16" height="10" fill="#0b140f" opacity="0.3"/><rect x="1400" y="36" width="16" height="14" fill="#3b7048"/><rect x="1401" y="38" width="8" height="8" fill="#5d9a5e"/></g>
<g><rect x="1430" y="778" width="24" height="15" fill="#0b140f" opacity="0.3"/><rect x="1427" y="770" width="24" height="20" fill="#3b7048"/><rect x="1429" y="772" width="12" height="11" fill="#5d9a5e"/></g>
<g><rect x="1494" y="398" width="16" height="10" fill="#0b140f" opacity="0.3"/><rect x="1492" y="392" width="16" height="14" fill="#3b7048"/><rect x="1493" y="394" width="8" height="8" fill="#5d9a5e"/></g>
<g><rect x="348" y="272" width="24" height="15" fill="#0b140f" opacity="0.3"/><rect x="345" y="264" width="24" height="20" fill="#3b7048"/><rect x="347" y="266" width="12" height="11" fill="#5d9a5e"/></g>
<g><rect x="1256" y="330" width="24" height="15" fill="#0b140f" opacity="0.3"/><rect x="1253" y="323" width="24" height="20" fill="#3b7048"/><rect x="1255" y="325" width="12" height="11" fill="#5d9a5e"/></g>
<g><rect x="356" y="266" width="26" height="16" fill="#0b140f" opacity="0.3"/><rect x="352" y="258" width="26" height="22" fill="#3b7048"/><rect x="354" y="260" width="14" height="12" fill="#5d9a5e"/></g>
<g><rect x="66" y="536" width="18" height="12" fill="#0b140f" opacity="0.3"/><rect x="64" y="530" width="18" height="16" fill="#3b7048"/><rect x="65" y="532" width="9" height="8" fill="#5d9a5e"/></g>
<g><rect x="1238" y="145" width="22" height="14" fill="#0b140f" opacity="0.3"/><rect x="1235" y="138" width="22" height="18" fill="#3b7048"/><rect x="1237" y="140" width="11" height="10" fill="#5d9a5e"/></g>
<g><rect x="1227" y="704" width="26" height="16" fill="#0b140f" opacity="0.3"/><rect x="1224" y="696" width="25" height="22" fill="#3b7048"/><rect x="1226" y="698" width="13" height="12" fill="#5d9a5e"/></g>
<g><rect x="346" y="518" width="22" height="14" fill="#0b140f" opacity="0.3"/><rect x="343" y="511" width="20" height="18" fill="#3b7048"/><rect x="345" y="513" width="10" height="10" fill="#5d9a5e"/></g>
<g><rect x="48" y="532" width="24" height="15" fill="#0b140f" opacity="0.3"/><rect x="45" y="525" width="24" height="20" fill="#3b7048"/><rect x="47" y="527" width="12" height="11" fill="#5d9a5e"/></g>
<g><rect x="1260" y="210" width="16" height="10" fill="#0b140f" opacity="0.3"/><rect x="1258" y="204" width="16" height="14" fill="#3b7048"/><rect x="1259" y="206" width="8" height="8" fill="#5d9a5e"/></g>
<g><rect x="58" y="436" width="24" height="15" fill="#0b140f" opacity="0.3"/><rect x="55" y="429" width="24" height="20" fill="#3b7048"/><rect x="57" y="431" width="12" height="11" fill="#5d9a5e"/></g>
<g><rect x="360" y="224" width="22" height="14" fill="#0b140f" opacity="0.3"/><rect x="357" y="217" width="21" height="18" fill="#3b7048"/><rect x="359" y="219" width="11" height="10" fill="#5d9a5e"/></g>
<g><rect x="85" y="304" width="24" height="15" fill="#0b140f" opacity="0.3"/><rect x="82" y="297" width="24" height="20" fill="#3b7048"/><rect x="84" y="299" width="12" height="11" fill="#5d9a5e"/></g>
<g><rect x="1372" y="528" width="26" height="16" fill="#0b140f" opacity="0.3"/><rect x="1369" y="520" width="26" height="22" fill="#3b7048"/><rect x="1371" y="522" width="13" height="12" fill="#5d9a5e"/></g>
<g><rect x="1242" y="190" width="20" height="12" fill="#0b140f" opacity="0.3"/><rect x="1240" y="184" width="18" height="16" fill="#3b7048"/><rect x="1241" y="186" width="10" height="9" fill="#5d9a5e"/></g>
<g><rect x="255" y="179" width="18" height="12" fill="#0b140f" opacity="0.3"/><rect x="253" y="173" width="18" height="16" fill="#3b7048"/><rect x="254" y="175" width="9" height="8" fill="#5d9a5e"/></g>
<g><rect x="706" y="888" width="24" height="15" fill="#0b140f" opacity="0.3"/><rect x="703" y="881" width="24" height="20" fill="#3b7048"/><rect x="705" y="883" width="12" height="11" fill="#5d9a5e"/></g>
<g><rect x="1214" y="646" width="26" height="16" fill="#0b140f" opacity="0.3"/><rect x="1211" y="639" width="26" height="22" fill="#3b7048"/><rect x="1213" y="641" width="13" height="12" fill="#5d9a5e"/></g>
<g><rect x="25" y="286" width="20" height="12" fill="#0b140f" opacity="0.3"/><rect x="23" y="280" width="19" height="16" fill="#3b7048"/><rect x="24" y="282" width="10" height="9" fill="#5d9a5e"/></g>
<g><rect x="229" y="180" width="18" height="12" fill="#0b140f" opacity="0.3"/><rect x="227" y="174" width="18" height="16" fill="#3b7048"/><rect x="228" y="176" width="9" height="8" fill="#5d9a5e"/></g>
<g><rect x="354" y="258" width="20" height="12" fill="#0b140f" opacity="0.3"/><rect x="352" y="252" width="18" height="16" fill="#3b7048"/><rect x="353" y="254" width="10" height="9" fill="#5d9a5e"/></g>
<g><rect x="339" y="34" width="16" height="10" fill="#0b140f" opacity="0.3"/><rect x="337" y="28" width="15" height="14" fill="#3b7048"/><rect x="338" y="30" width="8" height="7" fill="#5d9a5e"/></g>
<g><rect x="1286" y="874" width="20" height="12" fill="#0b140f" opacity="0.3"/><rect x="1284" y="868" width="18" height="16" fill="#3b7048"/><rect x="1285" y="870" width="10" height="9" fill="#5d9a5e"/></g>
<g><rect x="88" y="340" width="20" height="12" fill="#0b140f" opacity="0.3"/><rect x="86" y="334" width="18" height="16" fill="#3b7048"/><rect x="87" y="336" width="10" height="9" fill="#5d9a5e"/></g>
<g><rect x="246" y="358" width="22" height="14" fill="#0b140f" opacity="0.3"/><rect x="243" y="351" width="20" height="18" fill="#3b7048"/><rect x="245" y="353" width="10" height="10" fill="#5d9a5e"/></g>
<g><rect x="1112" y="16" width="20" height="12" fill="#0b140f" opacity="0.3"/><rect x="1110" y="10" width="19" height="16" fill="#3b7048"/><rect x="1111" y="12" width="10" height="9" fill="#5d9a5e"/></g>
<g><rect x="1518" y="322" width="22" height="14" fill="#0b140f" opacity="0.3"/><rect x="1515" y="315" width="22" height="18" fill="#3b7048"/><rect x="1517" y="317" width="11" height="10" fill="#5d9a5e"/></g>
<g><rect x="1398" y="340" width="26" height="16" fill="#0b140f" opacity="0.3"/><rect x="1394" y="332" width="26" height="22" fill="#3b7048"/><rect x="1396" y="334" width="14" height="12" fill="#5d9a5e"/></g>
<g><rect x="1322" y="868" width="20" height="12" fill="#0b140f" opacity="0.3"/><rect x="1320" y="862" width="18" height="16" fill="#3b7048"/><rect x="1321" y="864" width="10" height="9" fill="#5d9a5e"/></g>
<g><rect x="94" y="58" width="16" height="10" fill="#0b140f" opacity="0.3"/><rect x="92" y="52" width="16" height="14" fill="#3b7048"/><rect x="93" y="54" width="8" height="8" fill="#5d9a5e"/></g>
<g><rect x="78" y="224" width="22" height="14" fill="#0b140f" opacity="0.3"/><rect x="75" y="218" width="21" height="18" fill="#3b7048"/><rect x="77" y="220" width="11" height="10" fill="#5d9a5e"/></g>
<g><rect x="1265" y="348" width="24" height="15" fill="#0b140f" opacity="0.3"/><rect x="1262" y="341" width="24" height="20" fill="#3b7048"/><rect x="1264" y="343" width="12" height="11" fill="#5d9a5e"/></g>
<g><rect x="12" y="522" width="26" height="16" fill="#0b140f" opacity="0.3"/><rect x="8" y="514" width="28" height="22" fill="#3b7048"/><rect x="10" y="516" width="14" height="12" fill="#5d9a5e"/></g>
<g><rect x="58" y="252" width="24" height="15" fill="#0b140f" opacity="0.3"/><rect x="56" y="245" width="24" height="20" fill="#3b7048"/><rect x="58" y="247" width="12" height="11" fill="#5d9a5e"/></g>
<g><rect x="1582" y="104" width="20" height="12" fill="#0b140f" opacity="0.3"/><rect x="1580" y="98" width="18" height="16" fill="#3b7048"/><rect x="1581" y="100" width="10" height="9" fill="#5d9a5e"/></g>
<g><rect x="1217" y="878" width="20" height="12" fill="#0b140f" opacity="0.3"/><rect x="1215" y="872" width="19" height="16" fill="#3b7048"/><rect x="1216" y="874" width="10" height="9" fill="#5d9a5e"/></g>
<g><rect x="1273" y="128" width="18" height="11" fill="#0b140f" opacity="0.3"/><rect x="1271" y="123" width="16" height="14" fill="#3b7048"/><rect x="1272" y="125" width="9" height="8" fill="#5d9a5e"/></g>
<g><rect x="356" y="430" width="20" height="12" fill="#0b140f" opacity="0.3"/><rect x="354" y="424" width="19" height="16" fill="#3b7048"/><rect x="355" y="426" width="10" height="9" fill="#5d9a5e"/></g>

<!-- Square Pixel Wildflowers -->
<g opacity="0.88">
  <rect x="1447" y="715" width="5" height="5" fill="#fbcfe8"/><rect x="1297" y="159" width="5" height="5" fill="#f8fafc"/>
  <rect x="57" y="309" width="5" height="5" fill="#fbcfe8"/><rect x="1332" y="104" width="5" height="5" fill="#fbcfe8"/>
  <rect x="981" y="26" width="5" height="5" fill="#fdba74"/><rect x="1441" y="63" width="5" height="5" fill="#fbcfe8"/>
  <rect x="1529" y="871" width="5" height="5" fill="#fdba74"/><rect x="1511" y="590" width="5" height="5" fill="#fbcfe8"/>
  <rect x="203" y="622" width="5" height="5" fill="#fdba74"/><rect x="64" y="248" width="5" height="5" fill="#f8fafc"/>
  <rect x="1504" y="547" width="5" height="5" fill="#f8fafc"/><rect x="490" y="5" width="5" height="5" fill="#fde68a"/>
  <rect x="1310" y="366" width="5" height="5" fill="#fdba74"/><rect x="212" y="109" width="5" height="5" fill="#fde68a"/>
  <rect x="374" y="519" width="5" height="5" fill="#f8fafc"/><rect x="1057" y="9" width="5" height="5" fill="#fbcfe8"/>
  <rect x="22" y="335" width="5" height="5" fill="#f8fafc"/><rect x="1228" y="92" width="5" height="5" fill="#fde68a"/>
  <rect x="1262" y="13" width="5" height="5" fill="#fde68a"/><rect x="1517" y="19" width="5" height="5" fill="#fbcfe8"/>
  <rect x="1262" y="837" width="5" height="5" fill="#fbcfe8"/><rect x="1059" y="871" width="5" height="5" fill="#fdba74"/>
  <rect x="1240" y="106" width="5" height="5" fill="#fdba74"/><rect x="247" y="332" width="5" height="5" fill="#f8fafc"/>
  <rect x="1509" y="804" width="5" height="5" fill="#fde68a"/><rect x="896" y="875" width="5" height="5" fill="#fde68a"/>
  <rect x="197" y="509" width="5" height="5" fill="#fbcfe8"/><rect x="270" y="92" width="5" height="5" fill="#fbcfe8"/>
  <rect x="1359" y="92" width="5" height="5" fill="#fbcfe8"/><rect x="1539" y="640" width="5" height="5" fill="#fde68a"/>
  <rect x="659" y="8" width="5" height="5" fill="#fbcfe8"/><rect x="44" y="97" width="5" height="5" fill="#f8fafc"/>
  <rect x="1457" y="487" width="5" height="5" fill="#fde68a"/><rect x="341" y="481" width="5" height="5" fill="#fdba74"/>
  <rect x="1512" y="509" width="5" height="5" fill="#fde68a"/><rect x="97" y="473" width="5" height="5" fill="#f8fafc"/>
  <rect x="367" y="673" width="5" height="5" fill="#fdba74"/><rect x="334" y="684" width="5" height="5" fill="#fde68a"/>
  <rect x="1573" y="746" width="5" height="5" fill="#f8fafc"/><rect x="50" y="132" width="5" height="5" fill="#fbcfe8"/>
  <rect x="1259" y="576" width="5" height="5" fill="#fde68a"/><rect x="1460" y="737" width="5" height="5" fill="#fbcfe8"/>
  <rect x="1248" y="394" width="5" height="5" fill="#fbcfe8"/><rect x="1332" y="598" width="5" height="5" fill="#fde68a"/>
  <rect x="222" y="851" width="5" height="5" fill="#fbcfe8"/><rect x="318" y="631" width="5" height="5" fill="#fdba74"/>
  <rect x="321" y="310" width="5" height="5" fill="#fbcfe8"/><rect x="1283" y="613" width="5" height="5" fill="#fdba74"/>
  <rect x="143" y="439" width="5" height="5" fill="#f8fafc"/><rect x="1559" y="817" width="5" height="5" fill="#fdba74"/>
  <rect x="296" y="556" width="5" height="5" fill="#f8fafc"/><rect x="240" y="854" width="5" height="5" fill="#f8fafc"/>
  <rect x="348" y="177" width="5" height="5" fill="#f8fafc"/><rect x="1370" y="652" width="5" height="5" fill="#f8fafc"/>
  <rect x="274" y="798" width="5" height="5" fill="#f8fafc"/><rect x="119" y="493" width="5" height="5" fill="#fde68a"/>
</g>

<!-- 8. PIXEL RANGER PATROL JEEPS -->
<g>
  <animateMotion dur="44s" repeatCount="indefinite" rotate="auto" begin="0s"><mpath href="#bdRoad0"/></animateMotion>
  <polygon points="15,-4 74,-22 74,22 15,4" fill="url(#bdHeadlight)"/>
  <rect x="-14" y="-5" width="34" height="18" fill="#09110c" opacity="0.38"/>
  <rect x="-14" y="-11" width="7" height="3" fill="#0f172a"/><rect x="7" y="-11" width="7" height="3" fill="#0f172a"/>
  <rect x="-14" y="8" width="7" height="3" fill="#0f172a"/><rect x="7" y="8" width="7" height="3" fill="#0f172a"/>
  <rect x="-17" y="-9" width="34" height="18" fill="#2a9d8f" stroke="#13201e" stroke-width="2"/>
  <rect x="2" y="-7" width="9" height="14" fill="#bae6fd"/>
  <rect x="-13" y="-6" width="13" height="12" fill="#1e6f66"/>
  <rect x="-11" y="-5" width="9" height="2" fill="#0f2926"/><rect x="-11" y="3" width="9" height="2" fill="#0f2926"/>
  <rect x="-20" y="-3" width="3" height="6" fill="#1e293b"/>
  <rect x="15" y="-7" width="3" height="4" fill="#fef08a"/><rect x="15" y="3" width="3" height="4" fill="#fef08a"/>
  <rect x="-2" y="-4" width="3" height="8" fill="#fbbf24"/>
</g>
<g>
  <animateMotion dur="56s" repeatCount="indefinite" rotate="auto" begin="-14s"><mpath href="#bdRoad1"/></animateMotion>
  <polygon points="15,-4 74,-22 74,22 15,4" fill="url(#bdHeadlight)"/>
  <rect x="-14" y="-5" width="34" height="18" fill="#09110c" opacity="0.38"/>
  <rect x="-14" y="-11" width="7" height="3" fill="#0f172a"/><rect x="7" y="-11" width="7" height="3" fill="#0f172a"/>
  <rect x="-14" y="8" width="7" height="3" fill="#0f172a"/><rect x="7" y="8" width="7" height="3" fill="#0f172a"/>
  <rect x="-17" y="-9" width="34" height="18" fill="#2a9d8f" stroke="#13201e" stroke-width="2"/>
  <rect x="2" y="-7" width="9" height="14" fill="#bae6fd"/>
  <rect x="-13" y="-6" width="13" height="12" fill="#1e6f66"/>
  <rect x="-11" y="-5" width="9" height="2" fill="#0f2926"/><rect x="-11" y="3" width="9" height="2" fill="#0f2926"/>
  <rect x="-20" y="-3" width="3" height="6" fill="#1e293b"/>
  <rect x="15" y="-7" width="3" height="4" fill="#fef08a"/><rect x="15" y="3" width="3" height="4" fill="#fef08a"/>
  <rect x="-2" y="-4" width="3" height="8" fill="#fbbf24"/>
</g>

<!-- 9. STEPPED PIXEL-ART CANOPY TREES (Swaying Perimeter Groves) -->
<g class="bd-tree bd-sway s0"><rect x="262" y="446" width="74" height="58" fill="#0b140f" opacity="0.38"/><rect x="252" y="424" width="74" height="72" fill="#21472f"/><rect x="262" y="416" width="54" height="86" fill="#21472f"/><rect x="256" y="426" width="56" height="54" fill="#2f6a43"/><rect x="264" y="434" width="28" height="26" fill="#4a8a58"/><rect x="268" y="438" width="12" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree"><rect x="1252" y="64" width="64" height="50" fill="#0b140f" opacity="0.38"/><rect x="1244" y="46" width="62" height="60" fill="#21472f"/><rect x="1252" y="40" width="46" height="72" fill="#21472f"/><rect x="1248" y="48" width="46" height="44" fill="#2f6a43"/><rect x="1254" y="54" width="22" height="20" fill="#4a8a58"/><rect x="1258" y="58" width="10" height="8" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree bd-sway s2"><rect x="26" y="876" width="88" height="68" fill="#0b140f" opacity="0.38"/><rect x="14" y="852" width="88" height="84" fill="#21472f"/><rect x="24" y="842" width="68" height="102" fill="#21472f"/><rect x="20" y="854" width="66" height="64" fill="#2f6a43"/><rect x="28" y="862" width="34" height="32" fill="#4a8a58"/><rect x="34" y="868" width="14" height="12" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree"><rect x="-4" y="464" width="52" height="42" fill="#0b140f" opacity="0.38"/><rect x="-12" y="450" width="52" height="50" fill="#21472f"/><rect x="-4" y="444" width="36" height="62" fill="#21472f"/><rect x="-8" y="452" width="38" height="36" fill="#2f6a43"/><rect x="-2" y="458" width="18" height="16" fill="#4a8a58"/><rect x="0" y="460" width="8" height="8" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree bd-sway s1"><rect x="280" y="202" width="52" height="42" fill="#0b140f" opacity="0.38"/><rect x="272" y="188" width="52" height="50" fill="#21472f"/><rect x="280" y="182" width="36" height="62" fill="#21472f"/><rect x="276" y="190" width="38" height="36" fill="#2f6a43"/><rect x="282" y="196" width="18" height="16" fill="#4a8a58"/><rect x="285" y="198" width="8" height="8" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree"><rect x="1576" y="888" width="84" height="66" fill="#0b140f" opacity="0.38"/><rect x="1564" y="864" width="84" height="82" fill="#21472f"/><rect x="1574" y="856" width="64" height="98" fill="#21472f"/><rect x="1570" y="868" width="62" height="60" fill="#2f6a43"/><rect x="1578" y="876" width="30" height="28" fill="#4a8a58"/><rect x="1584" y="880" width="12" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree bd-sway s0"><rect x="1524" y="758" width="50" height="40" fill="#0b140f" opacity="0.38"/><rect x="1518" y="746" width="50" height="48" fill="#21472f"/><rect x="1524" y="740" width="36" height="58" fill="#21472f"/><rect x="1520" y="748" width="36" height="34" fill="#2f6a43"/><rect x="1526" y="754" width="18" height="16" fill="#4a8a58"/><rect x="1528" y="756" width="8" height="8" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree"><rect x="304" y="812" width="70" height="56" fill="#0b140f" opacity="0.38"/><rect x="296" y="794" width="68" height="66" fill="#21472f"/><rect x="304" y="786" width="52" height="80" fill="#21472f"/><rect x="300" y="796" width="52" height="50" fill="#2f6a43"/><rect x="306" y="804" width="26" height="24" fill="#4a8a58"/><rect x="312" y="808" width="10" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree bd-sway s2"><rect x="1560" y="344" width="52" height="42" fill="#0b140f" opacity="0.38"/><rect x="1552" y="330" width="52" height="50" fill="#21472f"/><rect x="1560" y="324" width="36" height="62" fill="#21472f"/><rect x="1556" y="332" width="38" height="36" fill="#2f6a43"/><rect x="1562" y="338" width="18" height="16" fill="#4a8a58"/><rect x="1564" y="340" width="8" height="8" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree"><rect x="1252" y="246" width="84" height="68" fill="#0b140f" opacity="0.38"/><rect x="1240" y="224" width="86" height="82" fill="#21472f"/><rect x="1250" y="216" width="66" height="98" fill="#21472f"/><rect x="1246" y="228" width="64" height="62" fill="#2f6a43"/><rect x="1254" y="236" width="32" height="30" fill="#4a8a58"/><rect x="1260" y="242" width="14" height="12" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree bd-sway s1"><rect x="300" y="334" width="84" height="66" fill="#0b140f" opacity="0.38"/><rect x="288" y="312" width="84" height="82" fill="#21472f"/><rect x="298" y="304" width="64" height="98" fill="#21472f"/><rect x="294" y="316" width="64" height="60" fill="#2f6a43"/><rect x="302" y="324" width="30" height="28" fill="#4a8a58"/><rect x="308" y="328" width="12" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree"><rect x="114" y="514" width="60" height="48" fill="#0b140f" opacity="0.38"/><rect x="106" y="496" width="60" height="58" fill="#21472f"/><rect x="114" y="490" width="44" height="70" fill="#21472f"/><rect x="110" y="498" width="44" height="44" fill="#2f6a43"/><rect x="116" y="504" width="22" height="20" fill="#4a8a58"/><rect x="120" y="508" width="10" height="8" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree bd-sway s0"><rect x="1518" y="420" width="72" height="56" fill="#0b140f" opacity="0.38"/><rect x="1508" y="400" width="72" height="70" fill="#21472f"/><rect x="1518" y="392" width="52" height="84" fill="#21472f"/><rect x="1512" y="404" width="54" height="52" fill="#2f6a43"/><rect x="1520" y="410" width="26" height="24" fill="#4a8a58"/><rect x="1524" y="414" width="12" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree"><rect x="-8" y="222" width="70" height="56" fill="#0b140f" opacity="0.38"/><rect x="-18" y="204" width="70" height="66" fill="#21472f"/><rect x="-8" y="196" width="50" height="80" fill="#21472f"/><rect x="-14" y="206" width="52" height="50" fill="#2f6a43"/><rect x="-6" y="214" width="24" height="22" fill="#4a8a58"/><rect x="-2" y="218" width="10" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree bd-sway s2"><rect x="16" y="-12" width="84" height="68" fill="#0b140f" opacity="0.38"/><rect x="4" y="-36" width="86" height="84" fill="#21472f"/><rect x="14" y="-44" width="66" height="100" fill="#21472f"/><rect x="10" y="-32" width="64" height="62" fill="#2f6a43"/><rect x="18" y="-24" width="32" height="30" fill="#4a8a58"/><rect x="24" y="-18" width="14" height="12" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree"><rect x="486" y="898" width="54" height="44" fill="#0b140f" opacity="0.38"/><rect x="480" y="882" width="54" height="52" fill="#21472f"/><rect x="486" y="876" width="40" height="64" fill="#21472f"/><rect x="482" y="884" width="40" height="40" fill="#2f6a43"/><rect x="488" y="890" width="20" height="18" fill="#4a8a58"/><rect x="492" y="894" width="8" height="8" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree bd-sway s1"><rect x="1444" y="296" width="78" height="62" fill="#0b140f" opacity="0.38"/><rect x="1434" y="276" width="78" height="76" fill="#21472f"/><rect x="1444" y="268" width="58" height="90" fill="#21472f"/><rect x="1438" y="280" width="58" height="56" fill="#2f6a43"/><rect x="1446" y="286" width="28" height="26" fill="#4a8a58"/><rect x="1450" y="290" width="12" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree"><rect x="1244" y="768" width="72" height="58" fill="#0b140f" opacity="0.38"/><rect x="1234" y="748" width="72" height="70" fill="#21472f"/><rect x="1244" y="740" width="52" height="84" fill="#21472f"/><rect x="1238" y="752" width="54" height="52" fill="#2f6a43"/><rect x="1246" y="760" width="26" height="24" fill="#4a8a58"/><rect x="1250" y="764" width="12" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree bd-sway s0"><rect x="380" y="-12" width="64" height="50" fill="#0b140f" opacity="0.38"/><rect x="372" y="-30" width="62" height="60" fill="#21472f"/><rect x="380" y="-36" width="46" height="72" fill="#21472f"/><rect x="376" y="-28" width="46" height="44" fill="#2f6a43"/><rect x="382" y="-22" width="22" height="20" fill="#4a8a58"/><rect x="386" y="-18" width="10" height="8" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree"><rect x="696" y="-4" width="84" height="66" fill="#0b140f" opacity="0.38"/><rect x="684" y="-28" width="84" height="82" fill="#21472f"/><rect x="694" y="-36" width="64" height="98" fill="#21472f"/><rect x="690" y="-24" width="64" height="60" fill="#2f6a43"/><rect x="698" y="-16" width="30" height="28" fill="#4a8a58"/><rect x="704" y="-12" width="12" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree bd-sway s2"><rect x="254" y="-16" width="70" height="56" fill="#0b140f" opacity="0.38"/><rect x="244" y="-34" width="68" height="66" fill="#21472f"/><rect x="254" y="-42" width="50" height="80" fill="#21472f"/><rect x="248" y="-32" width="52" height="50" fill="#2f6a43"/><rect x="256" y="-24" width="24" height="22" fill="#4a8a58"/><rect x="260" y="-20" width="10" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree"><rect x="1286" y="564" width="78" height="62" fill="#0b140f" opacity="0.38"/><rect x="1276" y="542" width="78" height="76" fill="#21472f"/><rect x="1286" y="534" width="58" height="90" fill="#21472f"/><rect x="1280" y="546" width="58" height="56" fill="#2f6a43"/><rect x="1288" y="554" width="28" height="26" fill="#4a8a58"/><rect x="1294" y="558" width="12" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree bd-sway s1"><rect x="1338" y="805" width="60" height="48" fill="#0b140f" opacity="0.38"/><rect x="1330" y="790" width="58" height="56" fill="#21472f"/><rect x="1338" y="784" width="42" height="68" fill="#21472f"/><rect x="1334" y="792" width="44" height="42" fill="#2f6a43"/><rect x="1340" y="798" width="20" height="20" fill="#4a8a58"/><rect x="1344" y="802" width="10" height="8" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree"><rect x="334" y="608" width="64" height="50" fill="#0b140f" opacity="0.38"/><rect x="326" y="592" width="62" height="60" fill="#21472f"/><rect x="334" y="586" width="46" height="72" fill="#21472f"/><rect x="330" y="594" width="46" height="44" fill="#2f6a43"/><rect x="336" y="600" width="22" height="20" fill="#4a8a58"/><rect x="340" y="604" width="10" height="8" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree bd-sway s0"><rect x="-20" y="616" width="84" height="66" fill="#0b140f" opacity="0.38"/><rect x="-32" y="594" width="84" height="82" fill="#21472f"/><rect x="-22" y="586" width="64" height="98" fill="#21472f"/><rect x="-26" y="598" width="64" height="60" fill="#2f6a43"/><rect x="-18" y="606" width="30" height="28" fill="#4a8a58"/><rect x="-12" y="610" width="12" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree"><rect x="776" y="876" width="82" height="66" fill="#0b140f" opacity="0.38"/><rect x="766" y="854" width="82" height="80" fill="#21472f"/><rect x="776" y="846" width="62" height="96" fill="#21472f"/><rect x="770" y="858" width="62" height="58" fill="#2f6a43"/><rect x="778" y="866" width="30" height="28" fill="#4a8a58"/><rect x="784" y="870" width="12" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree bd-sway s2"><rect x="592" y="892" width="76" height="60" fill="#0b140f" opacity="0.38"/><rect x="582" y="872" width="76" height="74" fill="#21472f"/><rect x="592" y="864" width="56" height="88" fill="#21472f"/><rect x="586" y="876" width="58" height="54" fill="#2f6a43"/><rect x="594" y="884" width="28" height="26" fill="#4a8a58"/><rect x="600" y="888" width="12" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree"><rect x="1572" y="558" width="82" height="66" fill="#0b140f" opacity="0.38"/><rect x="1560" y="536" width="82" height="80" fill="#21472f"/><rect x="1570" y="528" width="62" height="96" fill="#21472f"/><rect x="1566" y="540" width="62" height="58" fill="#2f6a43"/><rect x="1574" y="548" width="30" height="28" fill="#4a8a58"/><rect x="1580" y="552" width="12" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree bd-sway s1"><rect x="30" y="116" width="80" height="64" fill="#0b140f" opacity="0.38"/><rect x="18" y="94" width="80" height="78" fill="#21472f"/><rect x="28" y="86" width="60" height="94" fill="#21472f"/><rect x="24" y="98" width="60" height="58" fill="#2f6a43"/><rect x="32" y="106" width="30" height="28" fill="#4a8a58"/><rect x="38" y="110" width="12" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree"><rect x="1408" y="694" width="74" height="60" fill="#0b140f" opacity="0.38"/><rect x="1398" y="676" width="74" height="72" fill="#21472f"/><rect x="1408" y="668" width="54" height="86" fill="#21472f"/><rect x="1402" y="678" width="56" height="54" fill="#2f6a43"/><rect x="1410" y="686" width="28" height="26" fill="#4a8a58"/><rect x="1416" y="690" width="12" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree bd-sway s0"><rect x="164" y="620" width="68" height="54" fill="#0b140f" opacity="0.38"/><rect x="154" y="600" width="68" height="66" fill="#21472f"/><rect x="164" y="592" width="48" height="80" fill="#21472f"/><rect x="158" y="604" width="50" height="50" fill="#2f6a43"/><rect x="166" y="610" width="24" height="22" fill="#4a8a58"/><rect x="170" y="614" width="10" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree"><rect x="1250" y="468" width="84" height="66" fill="#0b140f" opacity="0.38"/><rect x="1238" y="446" width="84" height="82" fill="#21472f"/><rect x="1248" y="438" width="64" height="98" fill="#21472f"/><rect x="1244" y="450" width="64" height="60" fill="#2f6a43"/><rect x="1252" y="458" width="30" height="28" fill="#4a8a58"/><rect x="1258" y="462" width="12" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree bd-sway s2"><rect x="330" y="146" width="62" height="50" fill="#0b140f" opacity="0.38"/><rect x="322" y="130" width="62" height="60" fill="#21472f"/><rect x="330" y="124" width="46" height="72" fill="#21472f"/><rect x="326" y="132" width="46" height="44" fill="#2f6a43"/><rect x="332" y="138" width="22" height="20" fill="#4a8a58"/><rect x="336" y="142" width="10" height="8" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree"><rect x="222" y="120" width="62" height="50" fill="#0b140f" opacity="0.38"/><rect x="214" y="104" width="62" height="60" fill="#21472f"/><rect x="222" y="98" width="46" height="72" fill="#21472f"/><rect x="218" y="106" width="46" height="44" fill="#2f6a43"/><rect x="224" y="112" width="22" height="20" fill="#4a8a58"/><rect x="228" y="116" width="10" height="8" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree bd-sway s1"><rect x="1000" y="890" width="60" height="48" fill="#0b140f" opacity="0.38"/><rect x="992" y="874" width="60" height="58" fill="#21472f"/><rect x="1000" y="868" width="44" height="70" fill="#21472f"/><rect x="996" y="876" width="44" height="44" fill="#2f6a43"/><rect x="1002" y="882" width="22" height="20" fill="#4a8a58"/><rect x="1006" y="886" width="10" height="8" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree"><rect x="-40" y="726" width="84" height="66" fill="#0b140f" opacity="0.38"/><rect x="-50" y="704" width="84" height="82" fill="#21472f"/><rect x="-40" y="696" width="64" height="98" fill="#21472f"/><rect x="-44" y="708" width="64" height="60" fill="#2f6a43"/><rect x="-36" y="716" width="30" height="28" fill="#4a8a58"/><rect x="-30" y="720" width="12" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree bd-sway s0"><rect x="196" y="856" width="74" height="58" fill="#0b140f" opacity="0.38"/><rect x="186" y="836" width="74" height="72" fill="#21472f"/><rect x="196" y="828" width="54" height="86" fill="#21472f"/><rect x="190" y="838" width="56" height="54" fill="#2f6a43"/><rect x="198" y="846" width="28" height="26" fill="#4a8a58"/><rect x="204" y="850" width="12" height="10" fill="#7bb26b" opacity="0.7"/></g>
<g class="bd-tree"><rect x="1508" y="-22" width="60" height="48" fill="#0b140f" opacity="0.38"/><rect x="1500" y="-38" width="60" height="58" fill="#21472f"/><rect x="1508" y="-44" width="44" height="70" fill="#21472f"/><rect x="1504" y="-36" width="44" height="44" fill="#2f6a43"/><rect x="1510" y="-30" width="22" height="20" fill="#4a8a58"/><rect x="1514" y="-26" width="10" height="8" fill="#7bb26b" opacity="0.7"/></g>

<!-- 10. PIXELATED GLIDING EGRETS (with ground shadows) -->
<g>
  <animateMotion dur="34s" repeatCount="indefinite" rotate="auto"><mpath href="#bdBirdPath0"/></animateMotion>
  <rect x="0" y="18" width="10" height="10" fill="#070e0a" opacity="0.22"/>
  <g fill="#f1f5f9">
    <animateTransform attributeName="transform" type="scale" values="1 1;1 0.65;1 1" dur="0.75s" repeatCount="indefinite"/>
    <rect x="-4" y="-2" width="8" height="4"/><rect x="-10" y="-8" width="6" height="6"/><rect x="-10" y="2" width="6" height="6"/>
  </g>
  <g fill="#e2e8f0" opacity="0.82">
    <rect x="-20" y="-16" width="6" height="4"/><rect x="-25" y="-20" width="5" height="4"/><rect x="-25" y="-12" width="5" height="4"/>
  </g>
</g>
<g>
  <animateMotion dur="38s" begin="-16s" repeatCount="indefinite" rotate="auto"><mpath href="#bdBirdPath1"/></animateMotion>
  <rect x="0" y="20" width="10" height="10" fill="#070e0a" opacity="0.22"/>
  <g fill="#f1f5f9">
    <animateTransform attributeName="transform" type="scale" values="1 1;1 0.65;1 1" dur="0.8s" repeatCount="indefinite"/>
    <rect x="-4" y="-2" width="8" height="4"/><rect x="-10" y="-8" width="6" height="6"/><rect x="-10" y="2" width="6" height="6"/>
  </g>
  <g fill="#e2e8f0" opacity="0.82">
    <rect x="-20" y="12" width="6" height="4"/><rect x="-25" y="8" width="5" height="4"/><rect x="-25" y="16" width="5" height="4"/>
  </g>
</g>

<!-- 11. PIXELATED CLOUD SHADOWS, SQUARE FIREFLIES & VIGNETTE -->
<g class="bd-cloud" style="animation-duration:110s;animation-delay:0s" fill="#050a07" opacity="0.22">
  <rect x="-240" y="140" width="480" height="140"/><rect x="-160" y="100" width="320" height="220"/>
</g>
<g class="bd-cloud" style="animation-duration:140s;animation-delay:-45s" fill="#050a07" opacity="0.20">
  <rect x="-280" y="480" width="560" height="160"/><rect x="-190" y="430" width="380" height="260"/>
</g>
<g class="bd-cloud" style="animation-duration:120s;animation-delay:-80s" fill="#050a07" opacity="0.18">
  <rect x="-220" y="720" width="440" height="130"/><rect x="-140" y="685" width="280" height="200"/>
</g>

<g fill="#fef08a">
  <rect class="bd-fly f1" x="481" y="11" width="6" height="6"/>
  <rect class="bd-fly f2" x="1491" y="862" width="6" height="6"/>
  <rect class="bd-fly f3" x="309" y="328" width="6" height="6"/>
  <rect class="bd-fly f4" x="1516" y="595" width="6" height="6"/>
  <rect class="bd-fly f1" x="222" y="369" width="6" height="6"/>
  <rect class="bd-fly f2" x="226" y="809" width="6" height="6"/>
  <rect class="bd-fly f3" x="1556" y="874" width="6" height="6"/>
  <rect class="bd-fly f4" x="1469" y="485" width="6" height="6"/>
  <rect class="bd-fly f1" x="135" y="622" width="6" height="6"/>
  <rect class="bd-fly f2" x="1404" y="89" width="6" height="6"/>
  <rect class="bd-fly f3" x="220" y="171" width="6" height="6"/>
  <rect class="bd-fly f4" x="1107" y="24" width="6" height="6"/>
  <rect class="bd-fly f1" x="1501" y="806" width="6" height="6"/>
  <rect class="bd-fly f2" x="139" y="806" width="6" height="6"/>
  <rect class="bd-fly f3" x="245" y="382" width="6" height="6"/>
  <rect class="bd-fly f4" x="1268" y="545" width="6" height="6"/>
</g>

<rect width="1600" height="900" fill="url(#bdVig)"/>
</svg>
`;

/* ===========================================================================
   PERFORMANCE SPLIT
   One giant animated SVG forces the browser to repaint ~700 shapes whenever
   any single thing moves. So the scene is split into stacked layers:
     - static layer  : ground, roads, ponds, rocks, bushes (painted ONCE, cached on the GPU)
     - dynamic layer : pond ripples, radar, beacon, patrol jeeps (tiny repaints)
     - trees layer   : canopy trees (static)
     - sky layer     : egrets + fireflies
     - cloud layers  : each cloud is its own GPU layer moved by a compositor transform
     - vignette      : plain CSS gradient
   =========================================================================== */
const SWAY_TREES   = false;  // true = trees sway again (a little more GPU work)
const FIREFLY_COUNT = 8;     // original scene had 16
const LOW_FX = /[?&]lowfx\b/.test(location.search) ||
               (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

const NS = "http://www.w3.org/2000/svg";
const host = document.getElementById("gameBackdrop");

const tpl = document.createElement("template");
tpl.innerHTML = BACKDROP_SVG.trim();
const src = tpl.content.firstElementChild;          // becomes the static layer
const srcDefs = src.querySelector("defs");

function newLayer(cls) {
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("viewBox", "0 0 1600 900");
  s.setAttribute("preserveAspectRatio", "xMidYMid slice");
  s.setAttribute("shape-rendering", "crispEdges");
  s.setAttribute("focusable", "false");
  s.setAttribute("class", "bd-layer " + cls);
  return s;
}
function takeDefs(ids) {
  const d = document.createElementNS(NS, "defs");
  ids.forEach(id => { const el = srcDefs.querySelector("#" + id); if (el) d.appendChild(el); });
  return d;
}

src.setAttribute("class", "bd-layer bd-static");
const dyn    = newLayer("bd-dyn");
const trees  = newLayer("bd-static");
const treesS = SWAY_TREES ? newLayer("bd-dyn") : null;
const sky    = newLayer("bd-dyn");
const clouds = [];
let flies = null;

dyn.appendChild(takeDefs(["bdHeadlight", "bdRadarSweep", "bdRoad0", "bdRoad1"]));
sky.appendChild(takeDefs(["bdBirdPath0", "bdBirdPath1"]));
const details = document.createElementNS(NS, "g");   // ripples / radar / beacon go here
dyn.appendChild(details);

/* 1) sort the top-level scene pieces into layers */
Array.from(src.children).forEach(el => {
  if (el === srcDefs) return;
  const cls = el.getAttribute("class") || "";
  const mp = el.querySelector(":scope > animateMotion > mpath");

  if (mp) {                                           // jeeps (roads) and egrets (bird paths)
    (/bdRoad/.test(mp.getAttribute("href")) ? dyn : sky).appendChild(el);
  } else if (/\bbd-tree\b/.test(cls)) {
    if (SWAY_TREES && /\bbd-sway\b/.test(cls)) treesS.appendChild(el);
    else { el.setAttribute("class", "bd-tree"); trees.appendChild(el); }
  } else if (/\bbd-cloud\b/.test(cls)) {
    clouds.push(el);
  } else if (el.querySelector(".bd-fly")) {
    flies = el;
  } else if (el.getAttribute("fill") === "url(#bdVig)") {
    el.remove();                                      // replaced by a CSS gradient
  }
});

/* 2) fewer fireflies */
if (flies) {
  const step = Math.max(1, Math.round(16 / FIREFLY_COUNT));
  Array.from(flies.querySelectorAll(".bd-fly")).forEach((f, i) => { if (i % step) f.remove(); });
  sky.appendChild(flies);
}

/* 3) lift the few small animated details out of the static layer
      (keeping their parent transforms) into the dynamic layer */
function lift(el) {
  const chain = [];
  for (let p = el.parentNode; p && p !== src; p = p.parentNode) chain.unshift(p);
  let target = details;
  chain.forEach(a => {
    const g = document.createElementNS(NS, "g");
    Array.from(a.attributes).forEach(at => { if (at.name !== "class") g.setAttribute(at.name, at.value); });
    target.appendChild(g);
    target = g;
  });
  target.appendChild(el);
}
const liftSet = new Set();
src.querySelectorAll(".bd-ripple").forEach(el => liftSet.add(el));
src.querySelectorAll("animateTransform[type='rotate'], animate[attributeName='opacity']")
   .forEach(a => liftSet.add(a.parentNode));
liftSet.forEach(lift);

/* 4) everything still animating inside the static layer (animal sway etc.) is frozen */
src.querySelectorAll("animate, animateTransform, animateMotion").forEach(n => n.remove());

/* 5) every cloud shadow becomes its own compositor-moved layer */
const cloudLayers = clouds.map(g => {
  const k = newLayer("bd-cloudlayer");
  k.style.animationDuration = g.style.animationDuration;
  k.style.animationDelay = g.style.animationDelay;
  g.removeAttribute("class");
  g.removeAttribute("style");
  k.appendChild(g);
  return k;
});

/* 6) vignette as a cheap CSS gradient */
const vig = document.createElement("div");
vig.className = "bd-vignette";

host.replaceChildren(...[src, dyn, trees, treesS, sky, ...cloudLayers, vig].filter(Boolean));

/* 7) stop all animation when it can't be seen (hidden tab) or when low-fx / reduced motion is on */
const svgs = Array.from(host.querySelectorAll("svg"));
function setPaused(p) {
  host.classList.toggle("paused", p);
  svgs.forEach(s => { try { p ? s.pauseAnimations() : s.unpauseAnimations(); } catch (e) {} });
}
document.addEventListener("visibilitychange", () => setPaused(document.hidden || LOW_FX));
setPaused(LOW_FX);
})();