"use strict";

/* HOME SCREEN: animated pixel-art reserve scene, title, difficulty buttons, AI options.
   Edit the markup below like a normal HTML file. It is injected before any game code runs.
   (It lives in a .js file because browsers block loading separate .html files when index.html is opened by double-click.) */
document.getElementById("home").innerHTML = `
    <!-- FULLSCREEN ANIMATED PIXEL-ART WILDLIFE RESERVE BACKGROUND -->
    <svg class="scene-bg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" role="img" aria-label="Animated pixel-art wildlife reserve with stepped mountains, perimeter fence, pixel extraction road, moving poachers, lookout tower, drone, and firing net launcher">
      <defs>
        <linearGradient id="coneGrad" x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0%" stop-color="#5eead4" stop-opacity="0.38"/>
          <stop offset="65%" stop-color="#38bdf8" stop-opacity="0.14"/>
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
        </linearGradient>

        <linearGradient id="droneBeamGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.50"/>
          <stop offset="100%" stop-color="#22d3ee" stop-opacity="0.04"/>
        </linearGradient>

        <linearGradient id="headlightGrad" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#fef08a" stop-opacity="0"/>
        </linearGradient>

        <!-- Reusable Enemy Incursion Route (for poacher animateMotion) -->
        <path id="poacherRoute" d="M 110 622 C 230 595, 325 568, 445 588 C 565 608, 650 618, 760 578 C 855 544, 945 552, 1068 564"/>

        <!-- Reusable Net Launcher Firing Arc -->
        <path id="netShotPath" d="M 395 500 Q 535 425 670 595"/>

        <!-- Distant Dusk Bird Flight Path -->
        <path id="hmBirdArc" d="M 480 270 Q 760 215 1080 250"/>
      </defs>

      <!-- PIXEL-BANDED DUSK SKY (240x135 virtual pixels @ 5px) -->
      <rect x="0" y="0" width="1200" height="75" fill="#101c1d"/>
      <rect x="0" y="75" width="1200" height="75" fill="#172a2b"/>
      <rect x="0" y="150" width="1200" height="75" fill="#213c3c"/>
      <rect x="0" y="225" width="1200" height="70" fill="#2f524e"/>
      <rect x="0" y="295" width="1200" height="65" fill="#466e64"/>
      <rect x="0" y="360" width="1200" height="90" fill="#6b8e78"/>

      <!-- Pixel Checkerboard Sky Dithering -->
      <g fill="#172a2b">
        <rect x="80" y="70" width="5" height="5"/><rect x="160" y="70" width="5" height="5"/><rect x="240" y="70" width="5" height="5"/>
        <rect x="360" y="70" width="5" height="5"/><rect x="480" y="70" width="5" height="5"/><rect x="640" y="70" width="5" height="5"/>
        <rect x="780" y="70" width="5" height="5"/><rect x="920" y="70" width="5" height="5"/><rect x="1080" y="70" width="5" height="5"/>
      </g>
      <g fill="#466e64">
        <rect x="120" y="290" width="10" height="5"/><rect x="310" y="290" width="10" height="5"/><rect x="520" y="290" width="10" height="5"/>
        <rect x="740" y="290" width="10" height="5"/><rect x="960" y="290" width="10" height="5"/><rect x="1120" y="290" width="10" height="5"/>
      </g>

      <!-- Pixel Sun Glow -->
      <g>
        <rect x="705" y="210" width="270" height="170" fill="#f59e0b" opacity="0.10"/>
        <rect x="740" y="225" width="200" height="140" fill="#f59e0b" opacity="0.14"/>
        <rect x="775" y="245" width="130" height="100" fill="#fde68a" opacity="0.22"/>
        <rect x="805" y="265" width="70" height="60" fill="#fef08a" opacity="0.34"/>
        <rect x="820" y="275" width="40" height="40" fill="#fef9c3" opacity="0.52"/>
      </g>

      <!-- Pixel Stars -->
      <g fill="#d9f2ec" opacity="0.55">
        <rect x="145" y="45" width="5" height="5"/><rect x="295" y="30" width="5" height="5"/>
        <rect x="465" y="65" width="5" height="5"/><rect x="640" y="35" width="5" height="5"/>
        <rect x="965" y="50" width="5" height="5"/><rect x="1110" y="70" width="5" height="5"/>
      </g>

      <!-- Drifting Pixel Clouds (higher in sky) -->
      <g opacity="0.22" fill="#d9f2ec">
        <animateTransform attributeName="transform" type="translate" from="-160 0" to="1360 0" dur="40s" repeatCount="indefinite"/>
        <rect x="-45" y="55" width="140" height="15"/>
        <rect x="-25" y="45" width="95" height="10"/>
        <rect x="10" y="35" width="45" height="10"/>
      </g>
      <g opacity="0.16" fill="#e6f7f3">
        <animateTransform attributeName="transform" type="translate" from="-160 0" to="1360 0" dur="28s" repeatCount="indefinite"/>
        <rect x="-125" y="95" width="110" height="12"/>
        <rect x="-100" y="85" width="60" height="10"/>
      </g>

      <!-- PIXELATED LAYERED MOUNTAINS (5px pixel grid) -->
      <g opacity="0.86">
        <path d="M-20 420 V415 H-15 V410 H-10 V405 H-5 V400 H0 V395 H5 V390 H10 V385 H15 V380 H20 V375 H25 V370 H30 V365 H35 V360 H40 V355 H45 V350 H50 V345 H55 V340 H60 V335 H65 V330 H70 V325 H75 V320 H80 V315 H85 V310 H90 V305 H105 V310 H115 V315 H125 V320 H135 V325 H145 V330 H150 V335 H160 V340 H170 V345 H180 V350 H185 V355 H190 V360 H205 V355 H210 V350 H215 V345 H220 V340 H225 V335 H230 V330 H235 V325 H240 V320 H245 V315 H250 V310 H255 V305 H265 V300 H270 V295 H275 V290 H280 V285 H285 V280 H290 V275 H295 V270 H300 V265 H305 V260 H310 V255 H330 V260 H335 V265 H340 V270 H345 V275 H355 V280 H360 V285 H365 V290 H370 V295 H380 V300 H385 V305 H390 V310 H400 V315 H405 V320 H410 V325 H415 V330 H425 V335 H430 V340 H435 V345 H440 V350 H445 V355 H450 V360 H465 V355 H470 V350 H480 V345 H485 V340 H495 V335 H500 V330 H505 V325 H515 V320 H520 V315 H525 V310 H535 V305 H540 V300 H545 V295 H555 V290 H560 V285 H565 V280 H575 V275 H595 V280 H605 V285 H610 V290 H620 V295 H625 V300 H635 V305 H640 V310 H650 V315 H655 V320 H665 V325 H670 V330 H680 V335 H685 V340 H695 V345 H705 V350 H715 V345 H725 V340 H730 V335 H740 V330 H745 V325 H750 V320 H760 V315 H765 V310 H770 V305 H780 V300 H785 V295 H790 V290 H800 V285 H805 V280 H810 V275 H820 V270 H825 V265 H835 V260 H855 V265 H865 V270 H870 V275 H880 V280 H885 V285 H895 V290 H900 V295 H910 V300 H915 V305 H925 V310 H930 V315 H940 V320 H945 V325 H955 V330 H965 V335 H975 V340 H990 V335 H1000 V330 H1010 V325 H1020 V320 H1030 V315 H1040 V310 H1050 V305 H1060 V300 H1070 V295 H1080 V290 H1090 V285 H1105 V280 H1125 V285 H1135 V290 H1145 V295 H1155 V300 H1165 V305 H1175 V310 H1185 V315 H1190 V320 H1200 V325 H1210 V330 H1220 V480 H-20 Z" fill="#273b3b"/>
        <path d="M325 265 H335 V275 H345 V285 H355 V295 H365 V310 H355 V320 H335 V305 H330 V290 H325 Z" fill="#4f6d6c" opacity="0.72"/>
        <path d="M590 285 H605 V295 H615 V305 H625 V320 H635 V335 H610 V325 H600 V305 H590 Z" fill="#4f6d6c" opacity="0.68"/>
        <path d="M850 265 H865 V275 H875 V285 H885 V300 H895 V315 H905 V330 H875 V320 H865 V300 H855 V285 H850 Z" fill="#688881" opacity="0.74"/>
        <path d="M1115 285 H1130 V295 H1145 V305 H1160 V320 H1135 V325 H1120 V305 H1115 Z" fill="#688881" opacity="0.62"/>
        <g fill="#d6e6ee" opacity="0.78">
          <!-- Peak 1 -->
          <rect x="90" y="305" width="15" height="5"/><rect x="85" y="310" width="30" height="5"/>
          <rect x="80" y="315" width="15" height="5"/><rect x="110" y="315" width="15" height="5"/>

          <!-- Peak 2 -->
          <rect x="310" y="255" width="20" height="5"/><rect x="305" y="260" width="30" height="5"/>
          <rect x="300" y="265" width="40" height="5"/><rect x="295" y="270" width="50" height="5"/>
          <rect x="290" y="275" width="20" height="5"/><rect x="315" y="275" width="10" height="5"/><rect x="335" y="275" width="20" height="5"/>

          <!-- Peak 3 -->
          <rect x="575" y="275" width="20" height="5"/><rect x="565" y="280" width="40" height="5"/>
          <rect x="560" y="285" width="50" height="5"/>
          <rect x="555" y="290" width="15" height="5"/><rect x="580" y="290" width="10" height="5"/><rect x="605" y="290" width="15" height="5"/>

          <!-- Peak 4 -->
          <rect x="835" y="260" width="20" height="5"/><rect x="825" y="265" width="40" height="5"/>
          <rect x="820" y="270" width="50" height="5"/>
          <rect x="810" y="275" width="20" height="5"/><rect x="840" y="275" width="15" height="5"/><rect x="865" y="275" width="15" height="5"/>

          <!-- Peak 5 -->
          <rect x="1105" y="280" width="20" height="5"/><rect x="1090" y="285" width="45" height="5"/>
          <rect x="1080" y="290" width="20" height="5"/><rect x="1110" y="290" width="10" height="5"/><rect x="1130" y="290" width="15" height="5"/>
        </g>
      </g>

      <!-- Distant Gliding Pixel Birds -->
      <g fill="#1b2b2a" opacity="0.65">
        <g>
          <animateMotion dur="28s" repeatCount="indefinite"><mpath href="#hmBirdArc"/></animateMotion>
          <rect x="-10" y="-5" width="5" height="5"/><rect x="-5" y="0" width="5" height="5"/><rect x="0" y="-5" width="5" height="5"/>
          <rect x="-25" y="5" width="5" height="5"/><rect x="-20" y="10" width="5" height="5"/><rect x="-15" y="5" width="5" height="5"/>
        </g>
      </g>

      <!-- Mid Mountain Foothills (5px pixel grid) -->
      <g>
        <path d="M-20 445 V440 H-10 V435 H0 V430 H5 V425 H15 V420 H25 V415 H30 V410 H40 V405 H50 V400 H55 V395 H65 V390 H75 V385 H80 V380 H90 V375 H100 V370 H105 V365 H115 V360 H125 V355 H135 V350 H155 V355 H165 V360 H175 V365 H190 V370 H200 V375 H210 V380 H220 V385 H235 V390 H245 V395 H255 V400 H265 V405 H275 V410 H295 V405 H305 V400 H310 V395 H320 V390 H330 V385 H335 V380 H345 V375 H355 V370 H360 V365 H370 V360 H380 V355 H385 V350 H395 V345 H405 V340 H410 V335 H420 V330 H430 V325 H450 V330 H460 V335 H470 V340 H480 V345 H490 V350 H500 V355 H510 V360 H520 V365 H525 V370 H535 V375 H545 V380 H555 V385 H565 V390 H575 V395 H585 V400 H595 V405 H605 V410 H615 V415 H625 V410 H635 V405 H645 V400 H655 V395 H665 V390 H675 V385 H685 V380 H695 V375 H705 V370 H715 V365 H725 V360 H735 V355 H745 V350 H755 V345 H765 V340 H785 V345 H795 V350 H810 V355 H820 V360 H835 V365 H845 V370 H860 V375 H870 V380 H885 V385 H895 V390 H910 V395 H920 V400 H945 V395 H955 V390 H970 V385 H980 V380 H995 V375 H1005 V370 H1020 V365 H1030 V360 H1045 V355 H1055 V350 H1070 V345 H1095 V350 H1110 V355 H1125 V360 H1140 V365 H1150 V370 H1165 V375 H1180 V380 H1195 V385 H1210 V390 H1220 V500 H-20 Z" fill="#344e48"/>
        <path d="M445 330 H460 V340 H475 V350 H490 V360 H505 V375 H485 V385 H460 V360 H450 V345 H445 Z" fill="#4c6b60" opacity="0.62"/>
        <path d="M780 345 H795 V355 H815 V365 H830 V375 H845 V385 H815 V390 H795 V370 H785 V360 H780 Z" fill="#587a6b" opacity="0.62"/>
        <path d="M1090 350 H1110 V360 H1130 V370 H1145 V385 H1115 V390 H1100 V370 H1090 Z" fill="#587a6b" opacity="0.58"/>
      </g>

      <!-- Banded Pixel Valley Mist -->
      <g fill="#89a898">
        <rect x="0" y="385" width="1200" height="25" opacity="0.14"/>
        <rect x="0" y="410" width="1200" height="25" opacity="0.24"/>
        <rect x="0" y="435" width="1200" height="25" opacity="0.32"/>
      </g>

      <!-- Stepped Pixel Savanna Hills -->
      <g fill="#5a7656">
        <rect x="0" y="455" width="1200" height="220"/>
        <rect x="80" y="445" width="380" height="15"/><rect x="160" y="435" width="210" height="10"/>
        <rect x="740" y="445" width="460" height="15"/><rect x="850" y="435" width="350" height="10"/>
      </g>
      <g fill="#4c6749">
        <rect x="0" y="520" width="1200" height="155"/>
        <rect x="150" y="510" width="380" height="15"/><rect x="240" y="500" width="200" height="10"/>
        <rect x="880" y="510" width="320" height="15"/><rect x="970" y="500" width="230" height="10"/>
      </g>
      <g fill="#3f573d">
        <rect x="0" y="585" width="1200" height="90"/>
        <rect x="170" y="575" width="410" height="15"/><rect x="270" y="565" width="210" height="10"/>
        <rect x="920" y="575" width="280" height="15"/><rect x="1020" y="565" width="180" height="10"/>
      </g>

      <!-- Pixel Savanna Grass Tufts & Distant Ridge Acacias -->
      <g fill="#35513b" opacity="0.8">
        <rect x="525" y="425" width="5" height="20"/><rect x="505" y="420" width="45" height="5"/><rect x="515" y="415" width="25" height="5"/>
        <rect x="740" y="430" width="5" height="20"/><rect x="720" y="425" width="45" height="5"/><rect x="730" y="420" width="25" height="5"/>
        <rect x="920" y="420" width="5" height="25"/><rect x="895" y="415" width="55" height="5"/><rect x="905" y="410" width="35" height="5"/>
      </g>
      <g fill="#64865d" opacity="0.55">
        <rect x="140" y="560" width="5" height="10"/><rect x="150" y="565" width="5" height="5"/>
        <rect x="430" y="520" width="5" height="10"/><rect x="440" y="525" width="5" height="5"/>
        <rect x="780" y="635" width="5" height="10"/><rect x="790" y="640" width="5" height="5"/>
        <rect x="900" y="510" width="5" height="10"/><rect x="910" y="515" width="5" height="5"/>
      </g>

      <!-- PIXEL PERIMETER SECURITY FENCE LINE -->
      <g>
        <g fill="#2b2218">
          <rect x="25" y="515" width="5" height="25"/><rect x="70" y="510" width="5" height="25"/>
          <rect x="115" y="505" width="5" height="25"/><rect x="155" y="500" width="5" height="25"/>
        </g>
        <g fill="#94a3b8" opacity="0.8">
          <rect x="25" y="520" width="45" height="3"/><rect x="70" y="515" width="45" height="3"/><rect x="115" y="510" width="45" height="3"/>
          <rect x="25" y="528" width="45" height="3"/><rect x="70" y="523" width="45" height="3"/><rect x="115" y="518" width="45" height="3"/>
        </g>
        <g fill="#2b2218">
          <rect x="270" y="465" width="5" height="25"/><rect x="320" y="460" width="5" height="25"/>
          <rect x="370" y="455" width="5" height="25"/><rect x="420" y="450" width="5" height="25"/>
          <rect x="470" y="445" width="5" height="25"/>
        </g>
        <g fill="#94a3b8" opacity="0.8">
          <rect x="270" y="470" width="50" height="3"/><rect x="320" y="465" width="50" height="3"/>
          <rect x="370" y="460" width="50" height="3"/><rect x="420" y="455" width="50" height="3"/>
          <rect x="270" y="478" width="50" height="3"/><rect x="320" y="473" width="50" height="3"/>
          <rect x="370" y="468" width="50" height="3"/><rect x="420" y="463" width="50" height="3"/>
        </g>
        <rect x="270" y="460" width="5" height="5" fill="#fbbf24"/>
        <rect x="470" y="440" width="5" height="5" fill="#fbbf24"/>
      </g>

      <!-- STEPPED PIXEL EXTRACTION HIGHWAY (10px-stepped perspective road) -->
      <g>
        <!-- Gravel Shoulder -->
        <g fill="#7c7563" opacity="0.58">
          <rect x="1015" y="445" width="185" height="30"/><rect x="1020" y="475" width="180" height="40"/>
          <rect x="1025" y="515" width="175" height="40"/><rect x="1015" y="555" width="185" height="35"/>
          <rect x="1000" y="590" width="200" height="35"/><rect x="985" y="625" width="215" height="25"/>
          <rect x="970" y="650" width="230" height="25"/>
        </g>
        <!-- Stepped Asphalt Surface -->
        <g fill="#363d47">
          <rect x="1025" y="445" width="80" height="15"/><rect x="1030" y="460" width="85" height="15"/>
          <rect x="1035" y="475" width="90" height="20"/><rect x="1040" y="495" width="95" height="25"/>
          <rect x="1035" y="520" width="110" height="25"/><rect x="1030" y="545" width="120" height="25"/>
          <rect x="1020" y="570" width="140" height="25"/><rect x="1010" y="595" width="155" height="25"/>
          <rect x="1000" y="620" width="170" height="25"/><rect x="990" y="645" width="190" height="30"/>
        </g>
        <!-- Pixel White Edge Markings -->
        <g fill="rgba(255,255,255,0.36)">
          <rect x="1030" y="445" width="5" height="15"/><rect x="1035" y="460" width="5" height="15"/>
          <rect x="1040" y="475" width="5" height="20"/><rect x="1045" y="495" width="5" height="25"/>
          <rect x="1040" y="520" width="5" height="25"/><rect x="1035" y="545" width="5" height="25"/>
          <rect x="1025" y="570" width="5" height="25"/><rect x="1015" y="595" width="5" height="25"/>
          <rect x="1005" y="620" width="5" height="25"/><rect x="995" y="645" width="5" height="30"/>

          <rect x="1095" y="445" width="5" height="15"/><rect x="1105" y="460" width="5" height="15"/>
          <rect x="1115" y="475" width="5" height="20"/><rect x="1125" y="495" width="5" height="25"/>
          <rect x="1135" y="520" width="5" height="25"/><rect x="1145" y="545" width="5" height="25"/>
          <rect x="1155" y="570" width="5" height="25"/><rect x="1160" y="595" width="5" height="25"/>
          <rect x="1165" y="620" width="5" height="25"/><rect x="1175" y="645" width="5" height="30"/>
        </g>
        <!-- Dashed Yellow Center Line -->
        <g fill="#e6b800" opacity="0.9">
          <rect x="1065" y="450" width="5" height="15"/><rect x="1075" y="480" width="5" height="15"/>
          <rect x="1085" y="510" width="5" height="15"/><rect x="1090" y="540" width="5" height="15"/>
          <rect x="1090" y="575" width="5" height="15"/><rect x="1085" y="605" width="5" height="15"/>
          <rect x="1080" y="635" width="5" height="15"/><rect x="1080" y="660" width="5" height="15"/>
        </g>
      </g>

      <!-- PIXEL WILDLIFE WATERHOLE -->
      <g transform="translate(610, 565)">
        <rect x="-125" y="-15" width="250" height="30" fill="#bca570"/>
        <rect x="-105" y="-25" width="210" height="50" fill="#bca570"/>
        <rect x="-75" y="-35" width="150" height="70" fill="#bca570"/>
        <rect x="-100" y="-10" width="200" height="20" fill="#2c82b5"/>
        <rect x="-85" y="-20" width="170" height="40" fill="#2c82b5"/>
        <rect x="-55" y="-25" width="110" height="50" fill="#2c82b5"/>
        <rect x="-60" y="-15" width="65" height="5" fill="#6cc4eb"/>
        <rect x="-45" y="-10" width="40" height="5" fill="#9be0ff"/>
        <rect x="20" y="5" width="35" height="5" fill="#6cc4eb" opacity="0.7"/>
        <rect x="-115" y="-5" width="15" height="10" fill="#64748b"/>
        <rect x="95" y="-10" width="10" height="10" fill="#64748b"/>
        <rect x="-95" y="-5" width="5" height="15" fill="#3b6e3c"/>
        <rect x="-85" y="0" width="5" height="15" fill="#4c8a4d"/>
        <rect x="85" y="-5" width="5" height="15" fill="#3b6e3c"/>
        <!-- Stepped Pixel Water Ripples -->
        <g class="anim-ripple" fill="#9be0ff" opacity="0.65">
          <rect x="-15" y="-12" width="50" height="3"/>
          <rect x="-27" y="-9" width="12" height="3"/><rect x="35" y="-9" width="12" height="3"/>
          <rect x="-33" y="-6" width="6" height="3"/><rect x="47" y="-6" width="6" height="3"/>
          <rect x="-36" y="-3" width="3" height="6"/><rect x="53" y="-3" width="3" height="6"/>
          <rect x="-33" y="3" width="6" height="3"/><rect x="47" y="3" width="6" height="3"/>
          <rect x="-27" y="6" width="12" height="3"/><rect x="35" y="6" width="12" height="3"/>
          <rect x="-15" y="9" width="50" height="3"/>
        </g>
        <g class="anim-ripple delay" fill="#bfe8ff" opacity="0.55">
          <rect x="-34" y="-5" width="32" height="2"/>
          <rect x="-42" y="-3" width="8" height="2"/><rect x="-2" y="-3" width="8" height="2"/>
          <rect x="-45" y="-1" width="3" height="6"/><rect x="6" y="-1" width="3" height="6"/>
          <rect x="-42" y="5" width="8" height="2"/><rect x="-2" y="5" width="8" height="2"/>
          <rect x="-34" y="7" width="32" height="2"/>
        </g>
      </g>

      <!-- PIXEL RHINO & PIXEL ELEPHANT AT WATERHOLE -->
      <g transform="translate(500, 515)">
        <rect x="5" y="37" width="46" height="5" fill="rgba(0,0,0,0.32)"/>
        <rect x="6" y="14" width="4" height="6" fill="#334155"/>
        <rect x="19" y="29" width="6" height="10" fill="#252f3d"/>
        <rect x="29" y="29" width="6" height="10" fill="#252f3d"/>
        <rect x="10" y="10" width="35" height="20" fill="#475569"/>
        <rect x="15" y="5" width="25" height="5" fill="#526278"/>
        <rect x="10" y="25" width="35" height="5" fill="#334155"/>
        <rect x="10" y="30" width="8" height="10" fill="#334155"/>
        <rect x="35" y="30" width="8" height="10" fill="#334155"/>
        <rect x="42" y="7" width="5" height="6" fill="#334155"/>
        <rect x="45" y="13" width="12" height="12" fill="#475569"/>
        <rect x="49" y="15" width="3" height="3" fill="#0f172a"/>
        <rect x="55" y="8" width="5" height="8" fill="#cbd5e1"/>
        <rect x="59" y="3" width="4" height="7" fill="#f1f5f9"/>
      </g>
      <g transform="translate(655, 500)">
        <rect x="10" y="48" width="48" height="5" fill="rgba(0,0,0,0.32)"/>
        <rect x="54" y="16" width="4" height="10" fill="#2d3643"/>
        <rect x="15" y="10" width="40" height="28" fill="#3b4656"/>
        <rect x="20" y="5" width="30" height="5" fill="#49576b"/>
        <rect x="17" y="38" width="9" height="13" fill="#2d3643"/>
        <rect x="33" y="38" width="8" height="13" fill="#252d38"/>
        <rect x="44" y="38" width="9" height="13" fill="#2d3643"/>
        <rect x="3" y="12" width="16" height="18" fill="#424e5f"/>
        <rect x="8" y="16" width="3" height="3" fill="#0f172a"/>
        <rect x="15" y="12" width="12" height="16" fill="#516075"/>
        <rect x="-4" y="28" width="10" height="4" fill="#e2e8f0"/>
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;-2 0;0 0" dur="4s" repeatCount="indefinite"/>
          <rect x="-2" y="22" width="6" height="16" fill="#424e5f"/>
          <rect x="-5" y="36" width="6" height="6" fill="#424e5f"/>
        </g>
      </g>

      <!-- Ranger Lookout Searchlight Cone -->
      <path class="anim-searchlight" d="M214 334 L660 470 L535 618 Z" fill="url(#coneGrad)"/>

      <!-- Swaying Pixel Savanna Acacia Tree -->
      <g class="anim-tree">
        <rect x="66" y="534" width="40" height="6" fill="rgba(0,0,0,0.28)"/>
        <rect x="72" y="530" width="28" height="6" fill="#3b2b1c"/>
        <rect x="80" y="470" width="12" height="64" fill="#4d3926"/>
        <rect x="80" y="472" width="4" height="58" fill="#6b5036"/>
        <rect x="62" y="464" width="22" height="6" fill="#4d3926"/>
        <rect x="88" y="462" width="24" height="6" fill="#4d3926"/>
        <rect x="26" y="454" width="120" height="10" fill="#234731"/>
        <rect x="36" y="446" width="100" height="8" fill="#2c593d"/>
        <rect x="32" y="442" width="48" height="10" fill="#3c7350"/>
        <rect x="88" y="440" width="48" height="10" fill="#3c7350"/>
        <rect x="50" y="434" width="72" height="10" fill="#3c7350"/>
        <rect x="56" y="428" width="56" height="8" fill="#4e8a62"/>
        <rect x="38" y="438" width="24" height="4" fill="#63a378"/>
        <rect x="96" y="436" width="24" height="4" fill="#63a378"/>
      </g>

      <!-- PIXEL RANGER LOOKOUT TOWER (4px pixel grid) -->
      <g>
        <!-- Ground Shadow & Stilt Footings -->
        <rect x="166" y="544" width="96" height="8" fill="rgba(0,0,0,0.30)"/>
        <rect x="172" y="542" width="16" height="6" fill="#3b2b1c"/>
        <rect x="240" y="542" width="16" height="6" fill="#3b2b1c"/>

        <!-- Stepped Pixel Wooden Stilts -->
        <g fill="#5b432c">
          <rect x="192" y="368" width="8" height="36"/><rect x="188" y="404" width="8" height="36"/>
          <rect x="184" y="440" width="8" height="36"/><rect x="180" y="476" width="8" height="36"/>
          <rect x="176" y="512" width="8" height="34"/>
          <rect x="228" y="368" width="8" height="36"/><rect x="232" y="404" width="8" height="36"/>
          <rect x="236" y="440" width="8" height="36"/><rect x="240" y="476" width="8" height="36"/>
          <rect x="244" y="512" width="8" height="34"/>
        </g>
        <!-- Stilt Highlights, Under-Deck Struts & Crossbeams -->
        <g fill="#7c5d3f">
          <rect x="192" y="368" width="4" height="36"/><rect x="188" y="404" width="4" height="36"/>
          <rect x="184" y="440" width="4" height="36"/><rect x="180" y="476" width="4" height="36"/>
          <rect x="176" y="512" width="4" height="34"/>
          <rect x="192" y="420" width="44" height="4"/><rect x="184" y="492" width="60" height="4"/>
        </g>
        <rect x="176" y="372" width="12" height="8" fill="#46321e"/>
        <rect x="240" y="372" width="12" height="8" fill="#46321e"/>

        <!-- Stepped Pixel X-Bracing -->
        <g fill="#6f5236">
          <rect x="192" y="428" width="8" height="4"/><rect x="196" y="432" width="8" height="8"/>
          <rect x="200" y="440" width="8" height="4"/><rect x="204" y="444" width="8" height="8"/>
          <rect x="208" y="452" width="8" height="4"/><rect x="212" y="456" width="8" height="8"/>
          <rect x="216" y="464" width="8" height="4"/><rect x="220" y="468" width="8" height="8"/>
          <rect x="224" y="476" width="8" height="4"/><rect x="228" y="480" width="8" height="8"/>
          <rect x="232" y="488" width="8" height="4"/>

          <rect x="228" y="428" width="8" height="4"/><rect x="224" y="432" width="8" height="8"/>
          <rect x="220" y="440" width="8" height="4"/><rect x="216" y="444" width="8" height="8"/>
          <rect x="212" y="452" width="8" height="4"/><rect x="208" y="456" width="8" height="8"/>
          <rect x="204" y="464" width="8" height="4"/><rect x="200" y="468" width="8" height="8"/>
          <rect x="196" y="476" width="8" height="4"/><rect x="192" y="480" width="8" height="8"/>
          <rect x="188" y="488" width="8" height="4"/>
        </g>

        <!-- Pixel Deck & Full Front Railing -->
        <rect x="160" y="364" width="108" height="8" fill="#46321e"/>
        <rect x="164" y="364" width="100" height="4" fill="#6f5236"/>
        <rect x="164" y="352" width="100" height="4" fill="#5b432c"/>
        <rect x="164" y="350" width="4" height="14" fill="#46321e"/>
        <rect x="196" y="350" width="4" height="14" fill="#46321e"/>
        <rect x="228" y="350" width="4" height="14" fill="#46321e"/>
        <rect x="260" y="350" width="4" height="14" fill="#46321e"/>

        <!-- Pixel Cabin & Side Spotlight -->
        <rect x="168" y="316" width="92" height="48" fill="#13201e"/>
        <rect x="172" y="320" width="84" height="40" fill="#2a9d8f"/>
        <rect x="172" y="320" width="84" height="4" fill="#3bb5a5"/>
        <rect x="172" y="348" width="84" height="12" fill="#207a6f"/>
        <rect x="180" y="328" width="68" height="20" fill="#13201e"/>
        <rect x="184" y="332" width="60" height="12" fill="#bae6fd"/>
        <rect x="188" y="332" width="20" height="12" fill="#fde68a" opacity="0.78"/>
        <rect x="220" y="338" width="12" height="6" fill="#13201e"/>
        <rect x="223" y="334" width="6" height="4" fill="#13201e"/>
        <rect x="220" y="333" width="12" height="2" fill="#13201e"/>
        <rect x="212" y="332" width="4" height="12" fill="#183f4d"/>
        <rect x="178" y="348" width="72" height="4" fill="#183f4d"/>
        <rect x="254" y="332" width="8" height="8" fill="#13201e"/>
        <rect x="258" y="334" width="4" height="4" fill="#fef08a"/>

        <!-- Stepped Pixel Roof & Solar Sensor -->
        <rect x="176" y="288" width="16" height="8" fill="#13201e"/>
        <rect x="178" y="290" width="12" height="4" fill="#38bdf8"/>
        <rect x="156" y="308" width="116" height="12" fill="#13201e"/>
        <rect x="160" y="312" width="108" height="4" fill="#183f4d"/>
        <rect x="176" y="296" width="76" height="12" fill="#13201e"/>
        <rect x="180" y="300" width="68" height="8" fill="#1d4d5e"/>
        <rect x="196" y="284" width="36" height="12" fill="#13201e"/>
        <rect x="200" y="288" width="28" height="8" fill="#266378"/>

        <!-- Antenna & Pixel Beacon -->
        <rect x="212" y="268" width="4" height="16" fill="#13201e"/>
        <rect class="anim-beacon-ring" x="204" y="256" width="20" height="20" fill="none" stroke="#fbbf24" stroke-width="3"/>
        <rect class="anim-beacon-ring delay" x="204" y="256" width="20" height="20" fill="none" stroke="#5eead4" stroke-width="2.5"/>
        <rect x="208" y="260" width="12" height="12" fill="#13201e"/>
        <rect x="210" y="262" width="8" height="8" fill="#fbbf24"/>
      </g>

      <!-- PIXEL SUPPLY CACHE CRATES -->
      <g transform="translate(278, 520)">
        <rect x="2" y="20" width="30" height="4" fill="rgba(0,0,0,0.3)"/>
        <rect x="0" y="5" width="22" height="16" fill="#556b2f" stroke="#1a2414" stroke-width="2"/>
        <rect x="0" y="10" width="22" height="3" fill="#3b4d1e"/>
        <rect x="19" y="9" width="11" height="12" fill="#2b6cb0" stroke="#0f172a" stroke-width="2"/>
        <rect x="4" y="7" width="4" height="4" fill="#5eead4"/>
      </g>

      <!-- PIXEL NON-LETHAL NET LAUNCHER TOWER -->
      <g transform="translate(344, 484)">
        <rect x="-6" y="38" width="58" height="6" fill="rgba(0,0,0,0.34)"/>
        <rect x="-3" y="32" width="12" height="8" fill="#1e293b" stroke="#0f172a" stroke-width="2.5"/>
        <rect x="35" y="32" width="12" height="8" fill="#1e293b" stroke="#0f172a" stroke-width="2.5"/>
        <rect x="4" y="19" width="36" height="20" fill="#334155" stroke="#0f172a" stroke-width="3"/>
        <rect x="6" y="31" width="32" height="6" fill="#1e293b"/>
        <rect x="10" y="16" width="24" height="5" fill="#64748b" stroke="#0f172a" stroke-width="2"/>
        <g>
          <animateTransform attributeName="transform" type="translate" dur="15s" repeatCount="indefinite"
            values="0 0; 0 0; -4 -1; 0 0; 0 0; -4 -1; 0 0; 0 0; -4 -1; 0 0; 0 0"
            keyTimes="0; 0.079; 0.083; 0.095; 0.516; 0.520; 0.532; 0.779; 0.783; 0.795; 1"/>
          <rect x="12" y="-1" width="14" height="6" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
          <rect x="21" y="1" width="4" height="3" fill="#5eead4"/>
          <rect x="6" y="4" width="32" height="18" fill="#d97706" stroke="#0f172a" stroke-width="3"/>
          <rect x="8" y="6" width="28" height="3" fill="#f59e0b"/>
          <g>
            <animateTransform attributeName="transform" type="rotate" dur="15s" repeatCount="indefinite"
              values="-10 34 14; -26 34 14; -26 34 14; 14 34 14; 14 34 14; -26 34 14; -26 34 14; 14 34 14; 14 34 14; -26 34 14; -26 34 14; 14 34 14; 14 34 14; -10 34 14"
              keyTimes="0; 0.067; 0.082; 0.093; 0.330; 0.505; 0.519; 0.530; 0.640; 0.768; 0.782; 0.793; 0.900; 1"/>
            <rect x="30" y="9" width="22" height="10" fill="#1e293b" stroke="#0f172a" stroke-width="2.5"/>
            <rect x="32" y="10" width="14" height="3" fill="#475569"/>
            <rect x="48" y="7" width="6" height="14" fill="#fbbf24" stroke="#0f172a" stroke-width="2"/>
            <polygon points="55,14 74,5 68,14 74,23" fill="#fef08a" opacity="0">
              <animate attributeName="opacity" dur="15s" repeatCount="indefinite"
                values="0; 0; 1; 0; 0; 1; 0; 0; 1; 0; 0"
                keyTimes="0; 0.079; 0.081; 0.088; 0.516; 0.518; 0.525; 0.779; 0.781; 0.788; 1"/>
            </polygon>
          </g>
          <rect x="13" y="10" width="12" height="8" fill="#0f172a"/>
          <rect x="15" y="12" width="8" height="4" fill="#38bdf8"/>
        </g>
      </g>

      <!-- FLYING PIXEL CONTAINMENT NET BOLT (3 shots / 15s: misses 1st & 3rd, catches on 2nd) -->
      <g>
        <g opacity="0">
          <animateMotion dur="15s" repeatCount="indefinite" calcMode="linear"
            keyPoints="0; 0; 1; 1; 0; 1; 1; 0; 1; 1"
            keyTimes="0; 0.080; 0.147; 0.516; 0.517; 0.584; 0.779; 0.780; 0.847; 1">
            <mpath href="#netShotPath"/>
          </animateMotion>
          <animate attributeName="opacity" dur="15s" repeatCount="indefinite"
            values="0; 0; 1; 1; 0; 0; 1; 1; 0; 0; 1; 1; 0; 0"
            keyTimes="0; 0.079; 0.081; 0.145; 0.148; 0.516; 0.518; 0.582; 0.585; 0.779; 0.781; 0.845; 0.848; 1"/>
          <rect x="-7" y="-7" width="14" height="14" fill="#38bdf8" opacity="0.35"/>
          <rect x="-4" y="-4" width="8" height="8" fill="#fef08a" stroke="#38bdf8" stroke-width="2"/>
        </g>
      </g>

      <!-- Pixel Net Miss Burst (shots 1 & 3) -->
      <g transform="translate(670, 595)">
        <g opacity="0">
          <animate attributeName="opacity" dur="15s" repeatCount="indefinite"
            values="0; 0; 0.95; 0; 0; 0.95; 0; 0"
            keyTimes="0; 0.146; 0.149; 0.195; 0.846; 0.849; 0.895; 1"/>
          <animateTransform attributeName="transform" type="scale" dur="15s" repeatCount="indefinite"
            values="0.4; 0.4; 1.8; 0.4; 1.8; 0.4"
            keyTimes="0; 0.146; 0.195; 0.846; 0.895; 1"/>
          <rect x="-14" y="-14" width="28" height="28" fill="rgba(56, 189, 248, 0.22)" stroke="#5eead4" stroke-width="2.5" stroke-dasharray="6 4"/>
          <rect x="-10" y="-1" width="20" height="2" fill="#5eead4" opacity="0.7"/>
          <rect x="-1" y="-10" width="2" height="20" fill="#5eead4" opacity="0.7"/>
        </g>
      </g>

      <!-- Captured Poacher Net Trap (shot 2 catches Poacher 1) -->
      <g transform="translate(670, 588)">
        <g opacity="0">
          <animate attributeName="opacity" dur="15s" repeatCount="indefinite"
            values="0; 0; 1; 1; 0; 0"
            keyTimes="0; 0.583; 0.586; 0.680; 0.708; 1"/>
          <animateTransform attributeName="transform" type="scale" dur="15s" repeatCount="indefinite"
            values="0.5; 0.5; 1.25; 1; 1"
            keyTimes="0; 0.583; 0.592; 0.602; 1"/>
          <!-- Trapped Scout Poacher -->
          <g transform="scale(0.6) translate(-12, -33)">
            <rect x="1" y="42" width="22" height="4" fill="rgba(0,0,0,0.35)"/>
            <rect x="5" y="32" width="5" height="10" fill="#1e293b"/>
            <rect x="13" y="32" width="5" height="10" fill="#111827"/>
            <rect x="-2" y="15" width="6" height="16" fill="#4d612a"/>
            <rect x="4" y="13" width="15" height="20" fill="#6b4226" stroke="#18201e" stroke-width="2"/>
            <rect x="5" y="2" width="12" height="11" fill="#d4a373" stroke="#18201e" stroke-width="2"/>
            <rect x="5" y="9" width="12" height="4" fill="#991b1b"/>
            <rect x="1" y="-1" width="20" height="4" fill="#334155"/>
            <rect x="5" y="-5" width="12" height="4" fill="#475569"/>
          </g>
          <!-- Glowing Containment Net Overlay -->
          <rect x="-12" y="-22" width="24" height="33" fill="rgba(56, 189, 248, 0.34)" stroke="#5eead4" stroke-width="2.5"/>
          <rect x="-12" y="-13" width="24" height="2" fill="#5eead4" opacity="0.85"/>
          <rect x="-12" y="-4" width="24" height="2" fill="#5eead4" opacity="0.85"/>
          <rect x="-12" y="4" width="24" height="2" fill="#5eead4" opacity="0.85"/>
          <rect x="-5" y="-22" width="2" height="33" fill="#5eead4" opacity="0.85"/>
          <rect x="3" y="-22" width="2" height="33" fill="#5eead4" opacity="0.85"/>
        </g>
      </g>

      <!-- PIXEL POACHER FORWARD CAMP / TENT (Far Left Spawn Base) -->
      <g>
        <!-- Cleared Dirt Pad -->
        <rect x="24" y="608" width="102" height="18" fill="#594a36" opacity="0.65"/>
        <rect x="38" y="600" width="76" height="10" fill="#594a36" opacity="0.5"/>
        <rect x="44" y="614" width="68" height="6" fill="rgba(0,0,0,0.34)"/>

        <!-- Left Supply Crate & Fuel Canister -->
        <rect x="22" y="596" width="20" height="18" fill="#18201e"/>
        <rect x="24" y="598" width="16" height="14" fill="#556b2f"/>
        <rect x="24" y="604" width="16" height="3" fill="#3b4d1e"/>
        <rect x="32" y="588" width="10" height="10" fill="#18201e"/>
        <rect x="34" y="590" width="6" height="6" fill="#991b1b"/>
        <rect x="35" y="587" width="4" height="3" fill="#fbbf24"/>

        <!-- Stepped Pixel Canvas Tent -->
        <rect x="62" y="562" width="32" height="6" fill="#18201e"/>
        <rect x="56" y="568" width="44" height="6" fill="#18201e"/>
        <rect x="50" y="574" width="56" height="8" fill="#18201e"/>
        <rect x="46" y="582" width="64" height="12" fill="#18201e"/>
        <rect x="44" y="594" width="68" height="22" fill="#18201e"/>

        <!-- Tent Fabric Shading -->
        <rect x="64" y="566" width="28" height="6" fill="#5e7535"/>
        <rect x="58" y="572" width="32" height="8" fill="#5e7535"/>
        <rect x="52" y="580" width="38" height="12" fill="#4d612a"/>
        <rect x="48" y="592" width="42" height="22" fill="#3f5023"/>
        <rect x="88" y="572" width="14" height="8" fill="#38471f"/>
        <rect x="88" y="580" width="18" height="12" fill="#38471f"/>
        <rect x="88" y="592" width="22" height="22" fill="#2e3b1a"/>

        <!-- Wooden Ridge Pole & Stakes -->
        <rect x="74" y="558" width="8" height="8" fill="#6f5236"/>
        <rect x="40" y="610" width="4" height="6" fill="#6f5236"/>
        <rect x="112" y="610" width="4" height="6" fill="#6f5236"/>

        <!-- Tent Doorway Facing Route Start (110, 622) -->
        <rect x="92" y="590" width="14" height="24" fill="#101614"/>
        <rect x="95" y="596" width="6" height="12" fill="#f59e0b" opacity="0.45"/>
        <rect x="90" y="586" width="18" height="4" fill="#7c5d3f"/>

        <!-- Small Flickering Campfire Beside Entrance -->
        <rect x="116" y="598" width="14" height="4" fill="#475569"/>
        <rect x="118" y="596" width="10" height="3" fill="#5b432c"/>
        <g>
          <animate attributeName="opacity" values="0.75;1;0.65;1;0.75" dur="0.9s" repeatCount="indefinite"/>
          <rect x="120" y="588" width="6" height="8" fill="#f59e0b"/>
          <rect x="122" y="590" width="3" height="6" fill="#fef08a"/>
        </g>
      </g>

      <!-- MOVING PIXEL POACHERS -->
      <!-- Poacher 1: Scout -->
      <g>
        <animateMotion dur="15s" begin="0s" repeatCount="indefinite"><mpath href="#poacherRoute"/></animateMotion>
        <animate attributeName="opacity" dur="15s" repeatCount="indefinite"
          values="0; 1; 1; 0; 0" keyTimes="0; 0.025; 0.583; 0.585; 1"/>
        <g class="anim-walk-bob">
          <g transform="scale(0.6) translate(-12, -45)">
            <rect x="0" y="42" width="24" height="5" fill="rgba(0,0,0,0.34)"/>
            <g>
              <animateTransform attributeName="transform" type="translate" values="-3 0; 3 -1; -3 0" dur="0.55s" repeatCount="indefinite"/>
              <rect x="13" y="33" width="5" height="6" fill="#1e293b"/>
              <rect x="13" y="39" width="6" height="4" fill="#111827"/>
            </g>
            <g>
              <animateTransform attributeName="transform" type="translate" values="3 -1; -3 0; 3 -1" dur="0.55s" repeatCount="indefinite"/>
              <rect x="6" y="33" width="5" height="6" fill="#334155"/>
              <rect x="6" y="39" width="6" height="4" fill="#1f2937"/>
            </g>
            <rect x="-3" y="15" width="8" height="17" fill="#4d612a" stroke="#18201e" stroke-width="2"/>
            <rect x="4" y="12" width="15" height="22" fill="#6b4226" stroke="#18201e" stroke-width="2"/>
            <rect x="4" y="29" width="15" height="3" fill="#291d12"/>
            <g>
              <animateTransform attributeName="transform" type="translate" values="-3 0; 3 0; -3 0" dur="0.55s" repeatCount="indefinite"/>
              <rect x="7" y="16" width="5" height="9" fill="#7d4f2f"/>
              <rect x="8" y="25" width="4" height="3" fill="#d4a373"/>
            </g>
            <rect x="5" y="1" width="13" height="11" fill="#d4a373" stroke="#18201e" stroke-width="2"/>
            <rect x="6" y="8" width="11" height="4" fill="#991b1b"/>
            <rect x="1" y="-2" width="21" height="4" fill="#334155" stroke="#18201e" stroke-width="1.5"/>
            <rect x="5" y="-6" width="12" height="4" fill="#475569"/>
          </g>
        </g>
      </g>

      <!-- Poacher 2: Heavy -->
      <g>
        <animateMotion dur="15s" begin="-5s" repeatCount="indefinite"><mpath href="#poacherRoute"/></animateMotion>
        <animate attributeName="opacity" dur="15s" repeatCount="indefinite"
          values="1; 1; 0; 0; 1; 1" keyTimes="0; 0.452; 0.455; 0.667; 0.692; 1"/>
        <g class="anim-walk-bob">
          <g transform="scale(0.6) translate(-14, -49)">
            <rect x="0" y="46" width="28" height="5" fill="rgba(0,0,0,0.36)"/>
            <g>
              <animateTransform attributeName="transform" type="translate" values="-3 0; 3 -1; -3 0" dur="0.58s" repeatCount="indefinite"/>
              <rect x="15" y="37" width="6" height="10" fill="#111827"/>
            </g>
            <g>
              <animateTransform attributeName="transform" type="translate" values="3 -1; -3 0; 3 -1" dur="0.58s" repeatCount="indefinite"/>
              <rect x="6" y="37" width="6" height="10" fill="#1f2937"/>
            </g>
            <rect x="-3" y="4" width="2" height="11" fill="#18201e"/>
            <rect x="-3" y="3" width="2" height="2" fill="#ef4444"/>
            <rect x="-5" y="15" width="11" height="20" fill="#36492c" stroke="#18201e" stroke-width="2"/>
            <rect x="4" y="12" width="18" height="25" fill="#3f5335" stroke="#18201e" stroke-width="2"/>
            <rect x="7" y="15" width="12" height="10" fill="#2b3a24"/>
            <g>
              <animateTransform attributeName="transform" type="translate" values="-2 0; 3 0; -2 0" dur="0.58s" repeatCount="indefinite"/>
              <rect x="9" y="16" width="5" height="11" fill="#4b613f"/>
            </g>
            <rect x="6" y="0" width="14" height="12" fill="#1f2937" stroke="#18201e" stroke-width="2"/>
            <rect x="13" y="4" width="7" height="3" fill="#38bdf8"/>
          </g>
        </g>
      </g>

      <!-- Poacher 3: Runner -->
      <g>
        <animateMotion dur="15s" begin="-10s" repeatCount="indefinite"><mpath href="#poacherRoute"/></animateMotion>
        <animate attributeName="opacity" dur="15s" repeatCount="indefinite"
          values="1; 1; 0; 1; 1" keyTimes="0; 0.330; 0.334; 0.358; 1"/>
        <g class="anim-walk-bob">
          <g transform="scale(0.6) translate(-11, -43)">
            <rect x="0" y="40" width="22" height="4" fill="rgba(0,0,0,0.32)"/>
            <g>
              <animateTransform attributeName="transform" type="translate" values="-3 0; 4 -1; -3 0" dur="0.46s" repeatCount="indefinite"/>
              <rect x="13" y="32" width="4" height="9" fill="#1e293b"/>
            </g>
            <g>
              <animateTransform attributeName="transform" type="translate" values="4 -1; -3 0; 4 -1" dur="0.46s" repeatCount="indefinite"/>
              <rect x="5" y="32" width="4" height="9" fill="#334155"/>
            </g>
            <rect x="-2" y="13" width="8" height="17" fill="#556b2f" stroke="#18201e" stroke-width="2"/>
            <rect x="4" y="11" width="14" height="21" fill="#7c4d2d" stroke="#18201e" stroke-width="2"/>
            <rect x="9" y="12" width="5" height="19" fill="#334155"/>
            <g>
              <animateTransform attributeName="transform" type="translate" values="-3 0; 3 0; -3 0" dur="0.46s" repeatCount="indefinite"/>
              <rect x="7" y="15" width="4" height="10" fill="#475569"/>
              <rect x="7" y="23" width="4" height="3" fill="#d4a373"/>
            </g>
            <rect x="5" y="1" width="12" height="10" fill="#d4a373" stroke="#18201e" stroke-width="2"/>
            <rect x="4" y="-3" width="14" height="6" fill="#374151" stroke="#18201e" stroke-width="1.5"/>
            <rect x="15" y="0" width="3" height="3" fill="#fef08a"/>
          </g>
        </g>
      </g>

      <!-- Downed Poacher 2 (stunned by drone, lies down & fades out like the net) -->
      <g transform="translate(855, 556)">
        <g opacity="0">
          <animate attributeName="opacity" dur="15s" repeatCount="indefinite"
            values="0; 0; 1; 1; 0; 0"
            keyTimes="0; 0.452; 0.456; 0.560; 0.620; 1"/>
          <animateTransform attributeName="transform" type="translate" dur="15s" repeatCount="indefinite"
            values="0 -10; 0 -10; 0 0; 0 0"
            keyTimes="0; 0.452; 0.464; 1"/>
          <g transform="scale(0.6)">
            <rect x="-24" y="-3" width="48" height="6" fill="rgba(0,0,0,0.34)"/>
            <!-- Fallen Legs -->
            <rect x="-22" y="-9" width="12" height="5" fill="#111827"/>
            <rect x="-20" y="-6" width="12" height="5" fill="#1f2937"/>
            <!-- Heavy Radio Pack & Antenna -->
            <rect x="-19" y="-15" width="10" height="2" fill="#18201e"/>
            <rect x="-21" y="-15" width="2" height="2" fill="#ef4444"/>
            <rect x="-9" y="-17" width="16" height="7" fill="#36492c" stroke="#18201e" stroke-width="2"/>
            <!-- Lying Torso & Arm -->
            <rect x="-10" y="-11" width="22" height="12" fill="#3f5335" stroke="#18201e" stroke-width="2"/>
            <rect x="-4" y="-9" width="10" height="8" fill="#2b3a24"/>
            <rect x="-2" y="-5" width="11" height="4" fill="#4b613f"/>
            <!-- Hooded Head & Dimmed Visor -->
            <rect x="11" y="-11" width="11" height="11" fill="#1f2937" stroke="#18201e" stroke-width="2"/>
            <rect x="15" y="-10" width="4" height="5" fill="#38bdf8" opacity="0.75"/>
          </g>
          <!-- Residual Electric Stun Sparks -->
          <g opacity="0">
            <animate attributeName="opacity" dur="15s" repeatCount="indefinite"
              values="0; 0; 1; 0; 1; 0; 0"
              keyTimes="0; 0.455; 0.462; 0.480; 0.495; 0.515; 1"/>
            <rect x="-5" y="-14" width="3" height="2" fill="#fef08a"/>
            <rect x="4" y="-12" width="3" height="2" fill="#22d3ee"/>
            <rect x="10" y="-10" width="2" height="2" fill="#fef08a"/>
          </g>
        </g>
      </g>

      <!-- PIXEL SURVEILLANCE DRONE (regenerates after shooting -> misses Poacher 3 -> 2s charge -> zaps Poacher 2) -->
      <g>
        <animateTransform attributeName="transform" type="translate" dur="15s" repeatCount="indefinite"
          values="785 265; 795 263; 845 258; 885 256; 835 265; 755 268; 785 265; 820 261; 855 258; 855 260; 820 264; 785 265"
          keyTimes="0; 0.030; 0.100; 0.165; 0.250; 0.320; 0.365; 0.410; 0.453; 0.493; 0.720; 1"/>

        <!-- Scanner Beam (dim while recharging, bright during 2s lock & shock) -->
        <g opacity="0.32">
          <animate attributeName="opacity" dur="15s" repeatCount="indefinite"
            values="0.32; 0.32; 0.85; 0.85; 1; 0.18; 0.18; 0.32; 0.32"
            keyTimes="0; 0.260; 0.285; 0.320; 0.453; 0.472; 0.560; 0.850; 1"/>
          <polygon class="anim-drone-beam" points="0,16 -44,295 44,295" fill="url(#droneBeamGrad)"/>
          <line x1="0" y1="18" x2="0" y2="286" stroke="#22d3ee" stroke-width="2" stroke-dasharray="6 6" opacity="0.85"/>
        </g>

        <!-- Target Lock Box (weak fail on Poacher 3 while recharging -> 2s color shift on Poacher 2 -> shock) -->
        <rect x="-14" y="274" width="28" height="22" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="6 4" opacity="0.55">
          <animate attributeName="stroke" dur="15s" repeatCount="indefinite"
            values="#64748b; #fbbf24; #64748b; #22d3ee; #fbbf24; #f97316; #fef08a; #fef08a; #64748b"
            keyTimes="0; 0.080; 0.175; 0.315; 0.355; 0.395; 0.435; 0.468; 1"/>
          <animate attributeName="opacity" dur="15s" repeatCount="indefinite"
            values="0.55; 0.25; 0.55; 0; 0; 0.85; 0.95; 0.95; 0; 0; 0.55"
            keyTimes="0; 0.080; 0.170; 0.180; 0.315; 0.320; 0.435; 0.468; 0.472; 0.990; 1"/>
        </rect>

        <!-- Drone Electric Stun Bolt (2-frame crackling pixel lightning at Poacher 2) -->
        <g opacity="0">
          <animate attributeName="opacity" dur="15s" repeatCount="indefinite"
            values="0; 0; 1; 1; 0; 0" keyTimes="0; 0.450; 0.451; 0.459; 0.460; 1"/>
          <g fill="#38bdf8" opacity="0.8">
            <rect x="-4" y="18" width="8" height="36"/><rect x="-4" y="48" width="18" height="9"/>
            <rect x="6" y="52" width="8" height="44"/><rect x="-12" y="90" width="26" height="9"/>
            <rect x="-12" y="94" width="8" height="48"/><rect x="-12" y="136" width="28" height="9"/>
            <rect x="8" y="140" width="8" height="48"/><rect x="-10" y="182" width="26" height="9"/>
            <rect x="-10" y="186" width="8" height="52"/><rect x="-10" y="232" width="18" height="9"/>
            <rect x="0" y="236" width="8" height="46"/>
          </g>
          <g fill="#22d3ee">
            <rect x="14" y="70" width="7" height="3"/><rect x="-19" y="116" width="7" height="3"/>
            <rect x="16" y="164" width="7" height="3"/><rect x="-17" y="210" width="7" height="3"/>
          </g>
          <g fill="#fef08a">
            <rect x="-2" y="18" width="4" height="35"/><rect x="-2" y="50" width="14" height="5"/>
            <rect x="8" y="53" width="4" height="42"/><rect x="-10" y="92" width="22" height="5"/>
            <rect x="-10" y="95" width="4" height="46"/><rect x="-10" y="138" width="24" height="5"/>
            <rect x="10" y="141" width="4" height="46"/><rect x="-8" y="184" width="22" height="5"/>
            <rect x="-8" y="187" width="4" height="50"/><rect x="-8" y="234" width="14" height="5"/>
            <rect x="2" y="237" width="4" height="45"/>
          </g>
        </g>

        <g opacity="0">
          <animate attributeName="opacity" dur="15s" repeatCount="indefinite"
            values="0; 0; 1; 1; 0; 0" keyTimes="0; 0.459; 0.460; 0.468; 0.470; 1"/>
          <g fill="#38bdf8" opacity="0.8">
            <rect x="-4" y="18" width="8" height="38"/><rect x="-14" y="50" width="18" height="9"/>
            <rect x="-14" y="54" width="8" height="46"/><rect x="-14" y="94" width="26" height="9"/>
            <rect x="4" y="98" width="8" height="46"/><rect x="-16" y="138" width="28" height="9"/>
            <rect x="-16" y="142" width="8" height="48"/><rect x="-16" y="184" width="26" height="9"/>
            <rect x="2" y="188" width="8" height="50"/><rect x="-8" y="232" width="18" height="9"/>
            <rect x="-8" y="236" width="8" height="46"/>
          </g>
          <g fill="#22d3ee">
            <rect x="-21" y="74" width="7" height="3"/><rect x="12" y="120" width="7" height="3"/>
            <rect x="-23" y="166" width="7" height="3"/><rect x="10" y="214" width="7" height="3"/>
          </g>
          <g fill="#fef08a">
            <rect x="-2" y="18" width="4" height="36"/><rect x="-12" y="52" width="14" height="5"/>
            <rect x="-12" y="55" width="4" height="44"/><rect x="-12" y="96" width="22" height="5"/>
            <rect x="6" y="99" width="4" height="44"/><rect x="-14" y="140" width="24" height="5"/>
            <rect x="-14" y="143" width="4" height="46"/><rect x="-14" y="186" width="22" height="5"/>
            <rect x="4" y="189" width="4" height="48"/><rect x="-6" y="234" width="14" height="5"/>
            <rect x="-6" y="237" width="4" height="45"/>
          </g>
        </g>

        <!-- Electric Stun Shock Impact -->
        <g opacity="0">
          <animate attributeName="opacity" dur="15s" repeatCount="indefinite"
            values="0; 0; 1; 0.75; 0; 0" keyTimes="0; 0.452; 0.455; 0.485; 0.510; 1"/>
          <rect x="-16" y="274" width="32" height="22" fill="rgba(34, 211, 238, 0.30)" stroke="#38bdf8" stroke-width="2.5"/>
          <rect x="-9" y="279" width="18" height="12" fill="#fef08a" opacity="0.85"/>
          <rect x="-22" y="269" width="6" height="3" fill="#fef08a"/><rect x="-25" y="266" width="4" height="3" fill="#22d3ee"/>
          <rect x="16" y="269" width="6" height="3" fill="#fef08a"/><rect x="21" y="266" width="4" height="3" fill="#22d3ee"/>
          <rect x="-22" y="297" width="6" height="3" fill="#fef08a"/><rect x="-25" y="300" width="4" height="3" fill="#22d3ee"/>
          <rect x="16" y="297" width="6" height="3" fill="#fef08a"/><rect x="21" y="300" width="4" height="3" fill="#22d3ee"/>
        </g>

        <!-- Drone Body, Rotors & Hull Charge Bar -->
        <rect x="-30" y="4" width="60" height="5" fill="#0f172a"/>
        <rect x="-26" y="5" width="52" height="2" fill="#334155"/>
        <rect x="-31" y="1" width="6" height="5" fill="#475569"/>
        <rect x="25" y="1" width="6" height="5" fill="#475569"/>
        <rect class="anim-rotor" x="-43" y="-2" width="28" height="4" fill="#cbd5e1"/>
        <rect class="anim-rotor" x="15" y="-2" width="28" height="4" fill="#cbd5e1"/>
        <rect x="-9" y="-1" width="18" height="4" fill="#475569" stroke="#0f172a" stroke-width="2"/>
        <rect x="-13" y="2" width="26" height="13" fill="#1e293b" stroke="#0f172a" stroke-width="2.5"/>

        <!-- Capacitor Recharge Bar on Hull -->
        <rect x="-10" y="5" width="20" height="4" fill="#0f172a"/>
        <rect x="-9" y="6" width="10" height="2" fill="#38bdf8">
          <animate attributeName="width" dur="15s" repeatCount="indefinite"
            values="10; 14; 18; 18; 18; 0; 0; 10"
            keyTimes="0; 0.175; 0.280; 0.320; 0.451; 0.470; 0.520; 1"/>
          <animate attributeName="fill" dur="15s" repeatCount="indefinite"
            values="#38bdf8; #38bdf8; #5eead4; #fbbf24; #f97316; #fef08a; #ef4444; #38bdf8"
            keyTimes="0; 0.260; 0.280; 0.355; 0.395; 0.435; 0.470; 1"/>
        </rect>

        <!-- Camera Gimbal Optic (recharging pulse -> 2s color charge -> boom shock -> drained) -->
        <rect x="-6" y="11" width="12" height="7" fill="#0f172a"/>
        <rect x="-4" y="12" width="8" height="5" fill="#475569">
          <animate attributeName="fill" dur="15s" repeatCount="indefinite"
            values="#475569; #22d3ee; #475569; #22d3ee; #fbbf24; #f97316; #fef08a; #fef08a; #334155; #475569; #22d3ee; #475569"
            keyTimes="0; 0.120; 0.220; 0.320; 0.355; 0.395; 0.435; 0.468; 0.472; 0.650; 0.850; 1"/>
        </rect>
      </g>

      <!-- PIXEL EXTRACTION VEHICLE PARKED ON PERIMETER ROAD -->
      <g class="anim-truck">
        <g transform="translate(1045, 535)">
          <rect x="-3" y="40" width="73" height="6" fill="rgba(0,0,0,0.36)"/>
          <polygon points="-75,22 2,12 2,26 -75,42" fill="url(#headlightGrad)"/>
          <rect x="38" y="-2" width="14" height="5" fill="#4d612a" stroke="#0f172a" stroke-width="1.5"/>
          <rect x="25" y="2" width="35" height="3" fill="#1e293b"/>
          <rect x="66" y="15" width="5" height="13" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
          <rect x="-3" y="25" width="4" height="8" fill="#0f172a"/>
          <rect x="16" y="4" width="46" height="11" fill="#333d4d" stroke="#0f172a" stroke-width="2.5"/>
          <rect x="0" y="13" width="66" height="24" fill="#2b3340" stroke="#0f172a" stroke-width="2.5"/>
          <rect x="2" y="29" width="62" height="5" fill="#1b212b"/>
          <rect x="17" y="7" width="16" height="9" fill="#94a3b8"/>
          <rect x="26" y="7" width="7" height="9" fill="#64748b"/>
          <rect x="37" y="8" width="20" height="8" fill="#475569"/>
          <rect x="0" y="20" width="4" height="5" fill="#fef08a"/>
          <rect x="62" y="20" width="4" height="5" fill="#ef4444"/>
          <rect x="10" y="32" width="14" height="13" fill="#0f172a"/><rect x="14" y="36" width="6" height="5" fill="#64748b"/>
          <rect x="43" y="32" width="14" height="13" fill="#0f172a"/><rect x="47" y="36" width="6" height="5" fill="#64748b"/>
        </g>
      </g>

      <!-- Square Pixel Fireflies / Dust Motes -->
      <g fill="#fde68a">
        <rect class="anim-firefly" x="340" y="470" width="5" height="5"/>
        <rect class="bd-fly f2" x="480" y="410" width="4" height="4"/>
        <rect class="anim-firefly f3" x="760" y="450" width="5" height="5"/>
        <rect class="anim-firefly f4" x="950" y="390" width="4" height="4"/>
        <rect class="anim-firefly f2" x="235" y="545" width="4" height="4"/>
      </g>
    </svg>

    <div class="scene-vignette" aria-hidden="true"></div>
    <div class="scene-grid" aria-hidden="true"></div>

    <!-- TOP STATUS BAR -->
    <header class="home-topbar">
      <div class="status-pill">
        <span class="status-dot" aria-hidden="true"></span>
        Sector 45×45
      </div>
      <div class="status-pill">
        10 Waves
      </div>
    </header>

    <!-- FLOATING HOME UI OVER THE SCENE -->
    <main class="home-content">
      <section class="hero">
        <span class="hero-kicker">Wildlife Defense</span>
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
                    <rect x="3" y="2" width="10" height="12" fill="#132a27" stroke="#5eead4" stroke-width="1"/>
                    <rect x="6" y="7" width="4" height="2" fill="#5eead4"/>
                    <rect x="7" y="5" width="2" height="2" fill="#5eead4"/>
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

              <p class="desc">One squad. Sees the current wave only.</p>

              <div class="diff-traits">
                <span>+30% HP/wave</span>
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
                    <rect x="3" y="2" width="10" height="12" fill="#13253b" stroke="#7dd3fc" stroke-width="1"/>
                    <rect x="5" y="9" width="6" height="2" fill="#7dd3fc"/>
                    <rect x="6" y="7" width="4" height="2" fill="#7dd3fc"/>
                    <rect x="7" y="4" width="2" height="2" fill="#bae6fd"/>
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
                <span>+45% HP/wave</span>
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

              <p class="desc">Up to 3 squads. Plans 2 waves ahead.</p>

              <div class="diff-traits">
                <span>+60% HP/wave</span>
                <span>Heavy armor</span>
                <span>Sabotage</span>
              </div>
            </div>

            <span class="diff-cta">Deploy <span class="arrow">→</span></span>
          </button>
        </div>
      </section>

      <!-- FLOATING AI & PSO CONTROLS -->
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

        <span class="dock-sep" aria-hidden="true"></span>

        <select id="psoLevel" aria-label="Difficulty to tune">
          <option value="1">Easy</option>
          <option value="2" selected>Normal</option>
          <option value="3">Hard</option>
        </select>
        <button id="psoBtn" type="button" title="Run Particle Swarm Optimization to tune the AI against scripted player bots">
          Tune AI (PSO)
        </button>
        <span id="psoText" aria-live="polite"></span>
      </div>
    </main>

    <footer class="home-footer">
      Protect the reserve across 10 waves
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
    if (e.target.closest(".difficulty-grid, .options-dock, .hero, .status-pill, #playIntroBtn")) return;
    homeEl.classList.add("before-play");
  });
})();