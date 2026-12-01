/* FlowByte app. See the comment at the top of index.html for the order of sections. */

var GC = false,
  grun = null,
  KS = null,
  GS = null,
  Z = 1;
let W = 140,
  G = 180;
const H = 40,
  R = 90,
  $ = (s) => document.querySelector(s),
  svg = $("#svg");
const D = {
  cross: {
    name: "Pedestrian crossing",
    out: ["RedLight", "AmberLight", "GreenLight", "RedMan", "GreenMan"],
    inp: { CrossButton: "Press crossing button" },
    mom: ["CrossButton"],
    latch: { GreenMan: "CrossButton" },
    icons: { RedMan: "stand", GreenMan: "walk" },
    lside: { RedMan: "r", GreenMan: "r" },
    n: [
      "s start @0,0",
      "g out GreenLight 1 RedMan 1 @0,1",
      "d dec CrossButton @0,2",
      "a wait 2 @0,3",
      "c1 out GreenLight 0 AmberLight 1 @0,4",
      "w2 wait 2 @0,5",
      "c3 out AmberLight 0 RedLight 1 @0,6",
      "w3 wait 1 @1,0",
      "p1 out RedMan 0 GreenMan 1 @1,1",
      "w4 wait 4 @1,2",
      "p3 out GreenMan 0 RedMan 1 @1,3",
      "w5 wait 1 @1,4",
      "c5 out RedLight 0 GreenLight 1 @1,5",
    ],
    e: [
      "s>g",
      "g>d",
      "d.y>a",
      "d.n>d",
      "a>c1",
      "c1>w2",
      "w2>c3",
      "c3>w3",
      "w3>p1",
      "p1>w4",
      "w4>p3",
      "p3>w5",
      "w5>c5",
      "c5>d",
    ],
    svg: `<rect width="260" height="210" fill="#8fc98f"/><rect y="104" width="260" height="76" fill="#4a4f57"/><g fill="#fff" opacity=".85"><rect x="112" y="108" width="10" height="68"/><rect x="130" y="108" width="10" height="68"/><rect x="148" y="108" width="10" height="68"/></g>
<rect x="22" y="6" width="40" height="86" rx="7" fill="#20242b"/><circle class="ls" data-o="RedLight" cx="42" cy="26" r="9" fill="#e5484d"/><circle class="ls" data-o="AmberLight" cx="42" cy="49" r="9" fill="#ffb020"/><circle class="ls" data-o="GreenLight" cx="42" cy="72" r="9" fill="#30c46b"/>
<rect x="198" y="6" width="40" height="62" rx="7" fill="#20242b"/><circle class="ls" data-o="RedMan" cx="218" cy="26" r="9" fill="#e5484d"/><circle class="ls" data-o="GreenMan" cx="218" cy="49" r="9" fill="#30c46b"/>
<rect x="206" y="74" width="24" height="24" rx="5" fill="#20242b"/><circle class="inp" data-i="CrossButton" cx="218" cy="86" r="7"/>
<g class="vis" data-o="GreenMan"><circle cx="135" cy="128" r="6" fill="#ffd9a0"/><path d="M135 134v18m0 0l-6 14m6-14l6 14m-12-26h12" stroke="#ffd9a0" stroke-width="3" fill="none" stroke-linecap="round"/></g>
<g class="vis" data-o="GreenLight"><rect x="58" y="150" width="46" height="18" rx="5" fill="#e5484d"/><circle cx="70" cy="170" r="5" fill="#111"/><circle cx="92" cy="170" r="5" fill="#111"/></g>`,
  },
  light: {
    name: "Lighthouse",
    out: ["Lamp", "Foghorn"],
    inp: { NightSensor: "Night time" },
    mom: [],
    latch: {},
    icons: { Foghorn: "horn" },
    n: [
      "s start @0,0",
      "d dec NightSensor @0,1",
      "l1 out Lamp 1 @0,2",
      "w1 wait 1 @0,3",
      "l0 out Lamp 0 @0,4",
      "w2 wait 1 @0,5",
      "n0 out Lamp 0 @1,2",
    ],
    e: ["s>d", "d.y>l1", "l1>w1", "w1>l0", "l0>w2", "w2>d", "d.n>n0", "n0>d"],
    svg: `<rect class="sky" data-i="NightSensor" width="260" height="210"/><circle class="sun" data-i="NightSensor" cx="40" cy="36" r="14"/><rect y="160" width="260" height="50" fill="#2a6fb0"/><path d="M90 168Q130 140 170 168Z" fill="#6b6256"/>
<polygon points="116,156 144,156 138,74 122,74" fill="#f3f3f3"/><polygon points="118.3,124 141.7,124 140.5,108 119.5,108" fill="#d94b4b"/><polygon points="116.4,154 143.6,154 142.4,138 117.6,138" fill="#d94b4b"/>
<rect x="121" y="58" width="18" height="16" rx="2" fill="#2b2b33"/><circle class="ls" data-o="Lamp" cx="130" cy="66" r="6" fill="#ffd54a"/><polygon points="118,58 130,44 142,58" fill="#c0392b"/><circle class="ls" data-o="Motor" cx="130" cy="92" r="6" fill="#4aa3ff"/>
<g class="vis" data-o="Lamp"><g class="rot" data-o="Motor"><polygon points="130,66 258,40 258,92" fill="#ffe27a" opacity=".55"/><polygon points="130,66 14,50 14,84" fill="#ffe27a" opacity=".35"/></g></g>`,
  },
};
let S,
  sel = null,
  ms = new Set(),
  box = null,
  pend = null,
  drag = null,
  run = null,
  out = {},
  inp = {},
  cm = false,
  sl = null,
  ld = false,
  lblOn = false;
D.cross.svg = `<defs><pattern id="zz" width="8" height="6" patternUnits="userSpaceOnUse"><path d="M0 5L4 1L8 5" stroke="#fff" stroke-width="1.2" fill="none"/></pattern><pattern id="tp" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#d9a28f"/><circle cx="2" cy="2" r=".9" fill="#b9786a"/></pattern><linearGradient id="skc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#e2f4ff"/></linearGradient><g id="fcar"><path d="M9 7l5-6h14l6 6z" fill="currentColor"/><rect x="0" y="6" width="44" height="11" rx="4" fill="currentColor"/><path d="M13.5 7l3.5-4.5h4.5v4.5zM23.5 7v-4.5h4l3.8 4.5z" fill="#cfe8ff"/><circle cx="10" cy="17" r="4" fill="#222"/><circle cx="34" cy="17" r="4" fill="#222"/><circle cx="10" cy="17" r="1.5" fill="#bbb"/><circle cx="34" cy="17" r="1.5" fill="#bbb"/><rect x="41" y="9" width="3" height="3" rx="1" fill="#ffe27a"/></g><g id="kid"><path d="M-2.5-3v8M2.5-3v8" stroke="#2b3a67" stroke-width="3" stroke-linecap="round"/><path d="M-4.5-11l-2 7M4.5-11l2 7" stroke="#f2c49b" stroke-width="2" stroke-linecap="round"/><rect x="-5" y="-13" width="10" height="11" rx="3" fill="#ff8a1f"/><circle cy="-17" r="4.2" fill="#f2c49b"/><path d="M-4.3-17.5a4.3 4.3 0 0 1 8.6 0q-4-2-8.6 0z" fill="#5a3a2a"/></g></defs><rect width="260" height="82" fill="url(#skc)"/><circle cx="236" cy="16" r="9" fill="#ffe27a"/><g fill="#fff" opacity=".9"><ellipse cx="150" cy="16" rx="15" ry="5"/><ellipse cx="160" cy="12" rx="9" ry="5"/></g><rect x="0" y="38" width="60" height="44" fill="#d98c5f"/><polygon points="-4,38 30,18 64,38" fill="#8a4b3a"/><g fill="#cfe8ff" stroke="#fff" stroke-width="1.5"><rect x="7" y="47" width="14" height="12"/><rect x="39" y="47" width="14" height="12"/></g><rect x="24" y="62" width="12" height="20" fill="#5a3a2a"/><rect x="196" y="42" width="64" height="40" fill="#e8d6a8"/><polygon points="192,42 228,24 264,42" fill="#6b6b78"/><g fill="#cfe8ff" stroke="#fff" stroke-width="1.5"><rect x="203" y="52" width="14" height="12"/><rect x="237" y="52" width="14" height="12"/></g><rect x="128" y="58" width="5" height="24" fill="#7a5230"/><circle cx="130" cy="50" r="13" fill="#3e9e4f"/><circle cx="121" cy="58" r="8" fill="#4fb35f"/><circle cx="139" cy="57" r="8" fill="#4fb35f"/><rect y="82" width="260" height="17" fill="#cfcfca"/><rect y="98" width="260" height="3" fill="#a3a39d"/><rect y="101" width="260" height="68" fill="#4a4f57"/><rect y="169" width="260" height="3" fill="#a3a39d"/><rect y="172" width="260" height="38" fill="#cfcfca"/><rect x="110" y="86" width="40" height="12" fill="url(#tp)"/><rect x="110" y="172" width="40" height="12" fill="url(#tp)"/><path d="M0 135H98M162 135H260" stroke="#fff" stroke-width="2" stroke-dasharray="12 9"/><rect x="16" y="102" width="80" height="6" fill="url(#zz)"/><rect x="164" y="102" width="80" height="6" fill="url(#zz)"/><rect x="16" y="162" width="80" height="6" fill="url(#zz)"/><rect x="164" y="162" width="80" height="6" fill="url(#zz)"/><path d="M110 102V168M150 102V168" stroke="#e8e8e8" stroke-width="3" stroke-dasharray="3 4"/><path d="M100 102V134M160 136V168" stroke="#fff" stroke-width="3"/><g class="vis neg" data-o="GreenLight"><use href="#fcar" x="54" y="110" style="color:#e5484d"/><use href="#fcar" transform="translate(206 142) scale(-1 1)" style="color:#2a62d6"/></g><g class="vis" data-o="GreenLight"><g class="drive"><use href="#fcar" x="0" y="110" style="color:#e5484d"/></g><g class="drive2"><use href="#fcar" transform="translate(206 142) scale(-1 1)" style="color:#2a62d6"/></g></g><g class="vis neg" data-o="GreenMan"><use href="#kid" x="124" y="198"/></g><g class="vis" data-o="GreenMan"><g class="walkup"><use href="#kid" x="130" y="196"/></g></g><rect x="85" y="62" width="3" height="36" fill="#3a3a3a"/><rect x="73" y="4" width="27" height="60" rx="3" fill="#fff"/><rect x="76" y="7" width="21" height="54" rx="3" fill="#20242b"/><g fill="#0c0e12"><circle cx="86.5" cy="18" r="8"/><circle cx="86.5" cy="34" r="8"/><circle cx="86.5" cy="50" r="8"/></g><rect x="167" y="78" width="3" height="20" fill="#3a3a3a"/><rect x="155" y="26" width="27" height="54" rx="3" fill="#fff"/><rect x="158" y="29" width="21" height="48" rx="3" fill="#20242b"/><rect x="166" y="194" width="3" height="16" fill="#3a3a3a"/><rect x="157" y="174" width="21" height="22" rx="3" fill="#ffcc1a" stroke="#c99a00"/><rect x="160" y="177" width="15" height="7" rx="1.5" fill="#222"/><text class="wt" data-i="CrossButton" x="167.5" y="182.6" text-anchor="middle">WAIT</text><circle class="inp" data-i="CrossButton" cx="167.5" cy="190" r="4"/><circle class="ls" data-o="RedLight" cx="86.5" cy="18" r="6.5" fill="#e5484d"/><circle class="ls" data-o="AmberLight" cx="86.5" cy="34" r="6.5" fill="#ffb020"/><circle class="ls" data-o="GreenLight" cx="86.5" cy="50" r="6.5" fill="#30c46b"/><circle class="ls" data-o="RedMan" cx="168.5" cy="41" r="9" fill="#e5484d"/><circle class="ls" data-o="GreenMan" cx="168.5" cy="65" r="9" fill="#30c46b"/>`;
D.light.svg = `<rect class="sky" data-i="NightSensor" width="260" height="210"/><g class="nv" data-i="NightSensor" fill="#fff"><circle cx="80" cy="20" r="1.2"/><circle cx="200" cy="14" r="1"/><circle cx="232" cy="44" r="1.3"/><circle cx="170" cy="28" r=".9"/><circle cx="18" cy="76" r="1"/><circle cx="105" cy="12" r="1"/><circle cx="246" cy="96" r=".9"/><circle cx="64" cy="58" r=".8"/><circle cx="190" cy="70" r="1"/></g><circle class="sun" data-i="NightSensor" cx="40" cy="34" r="14"/><circle class="nv" cx="47" cy="29" r="12" data-i="NightSensor" fill="#0b1b3a"/><g class="dv" data-i="NightSensor" fill="#fff"><ellipse cx="200" cy="34" rx="18" ry="7"/><ellipse cx="213" cy="28" rx="11" ry="7"/><ellipse cx="88" cy="22" rx="14" ry="5"/><ellipse cx="97" cy="18" rx="8" ry="5"/></g><g class="dv" data-i="NightSensor" fill="none" stroke="#2b3a67" stroke-width="1.2" stroke-linecap="round"><path d="M180 60q3-3 6 0q3-3 6 0"/><path d="M60 80q3-3 6 0q3-3 6 0"/></g><g class="vis" data-o="Lamp"><polygon points="130,61 262,30 262,92" fill="#ffe27a" opacity=".45"/><polygon points="130,61 -2,40 -2,82" fill="#ffe27a" opacity=".3"/><circle cx="130" cy="61" r="22" fill="#ffe27a" opacity=".35"/></g><rect class="sea" data-i="NightSensor" y="150" width="260" height="60"/><g stroke="#fff" stroke-width="1.5" fill="none" opacity=".5" stroke-linecap="round"><path d="M10 170q6-4 12 0t12 0"/><path d="M206 178q6-4 12 0t12 0"/><path d="M60 198q6-4 12 0t12 0"/><path d="M226 200q6-4 12 0t12 0"/><path d="M140 190q6-4 12 0t12 0"/></g><path d="M80 162q16-28 50-26q34-2 56 26z" fill="#6b6256"/><path d="M92 160q14-15 34-14M150 150q14 2 22 10" stroke="#857a6b" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="157" y="134" width="26" height="20" fill="#efe6d2"/><polygon points="154,135 170,124 186,135" fill="#8a4b3a"/><polygon points="114,152 146,152 140,76 120,76" fill="#f7f7f7"/><polygon points="115.9,128 144.1,128 142.5,108 117.5,108" fill="#d94b4b"/><polygon points="118.9,90 141.1,90 140,76 120,76" fill="#d94b4b"/><path d="M125 152v-10a5 5 0 0 1 10 0v10z" fill="#5a3a2a"/><rect x="127.5" y="94" width="5" height="9" rx="2.5" fill="#2b3a67"/><rect x="120" y="50" width="20" height="22" fill="#bfe3ff" stroke="#2b2b33" stroke-width="1.5"/><path d="M126.7 50v22M133.3 50v22" stroke="#2b2b33"/><path d="M117 51a13 11 0 0 1 26 0z" fill="#c0392b"/><path d="M130 40v-7" stroke="#2b2b33" stroke-width="1.5"/><circle cx="130" cy="32" r="1.8" fill="#2b2b33"/><rect x="113" y="72" width="34" height="5" fill="#2b2b33"/><path d="M114 72v-6M120 72v-6M140 72v-6M146 72v-6M113 66h34" stroke="#2b2b33" stroke-width="1.2"/><g class="sail"><path d="M0 186h32l-6 8h-20z" fill="#7a4b2a"/><path d="M16 185v-24l12 22z" fill="#fff"/><path d="M15 185v-19l-10 19z" fill="#f2f2f2"/></g><circle class="ls" data-o="Lamp" cx="130" cy="61" r="6" fill="#ffd54a"/><g class="vis" data-o="Foghorn" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path class="wave" d="M186 136q6 8 0 16"/><path class="wave w2" d="M192 130q10 14 0 28"/><path class="wave w3" d="M198 124q14 20 0 40"/></g><circle class="ls" data-o="Foghorn" cx="170" cy="144" r="8" fill="#ff8a1f"/>`;
const gpot = (x) =>
  `<path d="M${x - 12} 150l3-18h18l3 18z" fill="#c8693c"/><rect x="${x - 9}" y="131" width="18" height="4" fill="#8a6a45"/><rect x="${x - 9}" y="131" width="18" height="4" fill="#2e1a0c" data-op="SoilMoisture"/><g class="vis" data-ex="SoilMoisture>=30 and Temperature>=8 and Temperature<=32"><path d="M${x} 131v-20" stroke="#2f8a3b" stroke-width="2.5"/><ellipse cx="${x - 7}" cy="120" rx="8" ry="3.6" fill="#3fae4f" transform="rotate(-25 ${x - 7} 120)"/><ellipse cx="${x + 7}" cy="114" rx="8" ry="3.6" fill="#3fae4f" transform="rotate(25 ${x + 7} 114)"/><circle cx="${x}" cy="107" r="4.5" fill="#ff7aa8"/><circle cx="${x}" cy="107" r="1.8" fill="#ffe27a"/></g><g class="vis" data-ex="not (SoilMoisture>=30 and Temperature>=8 and Temperature<=32)"><path d="M${x} 131q0-12 7-16" stroke="#8a7a3b" stroke-width="2.5" fill="none"/><ellipse cx="${x + 9}" cy="121" rx="7" ry="3" fill="#a89a4a" transform="rotate(70 ${x + 9} 121)"/><ellipse cx="${x - 4}" cy="124" rx="7" ry="3" fill="#b2a14f" transform="rotate(-70 ${x - 4} 124)"/><circle cx="${x + 9}" cy="117" r="3.2" fill="#9c6b4a"/></g><path d="M${x - 6} 72v3M${x} 72v3M${x + 6} 72v3" stroke="#7b8a99" stroke-width="2"/><g class="vis" data-o="Sprinkler"><g class="rain" fill="#4aa3ff"><circle cx="${x - 6}" cy="80" r="1.6"/><circle cx="${x}" cy="84" r="1.6"/><circle cx="${x + 6}" cy="80" r="1.6"/><circle cx="${x - 4}" cy="96" r="1.6"/><circle cx="${x + 4}" cy="98" r="1.6"/></g></g>`;
D.green = {
  name: "Greenhouse",
  out: ["Heater", "Fan", "Sprinkler"],
  inp: { Temperature: "Temperature", SoilMoisture: "Soil moisture" },
  ana: {
    Temperature: { min: 0, max: 40, v: 14, u: "°C" },
    SoilMoisture: { min: 0, max: 100, v: 55, u: "%" },
  },
  mom: [],
  latch: {},
  n: [
    "s start @0,0",
    "d1 cond Temperature<18 @0,1",
    "h1 out Heater 1 Fan 0 @0,2",
    "d2 cond Temperature>26 @1,2",
    "f1 out Fan 1 Heater 0 @1,3",
    "o0 out Heater 0 Fan 0 @2,3",
    "d3 cond SoilMoisture<40 @0,4",
    "w1 out Sprinkler 1 @0,5",
    "w0 out Sprinkler 0 @1,5",
    "x wait 1 @0,6",
  ],
  e: [
    "s>d1",
    "d1.y>h1",
    "d1.n>d2",
    "d2.y>f1",
    "d2.n>o0",
    "h1>d3",
    "f1>d3",
    "o0>d3",
    "d3.y>w1",
    "d3.n>w0",
    "w1>x",
    "w0>x",
    "x>d1",
  ],
  sim(dt) {
    let T = +inp.Temperature,
      Mo = +inp.SoilMoisture;
    if (!isFinite(T) || !isFinite(Mo)) return;
    T += dt * ((out.Heater ? 1.5 : 0) - (out.Fan ? 1.2 : 0) + 0.04 * (12 - T));
    Mo += dt * ((out.Sprinkler ? 6 : 0) - 0.8);
    inp.Temperature = Math.round(Math.max(0, Math.min(40, T)) * 10) / 10;
    inp.SoilMoisture = Math.round(Math.max(0, Math.min(100, Mo)) * 10) / 10;
  },
  svg: `<defs><linearGradient id="gsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8ff"/><stop offset="1" stop-color="#e6f6ff"/></linearGradient></defs><rect width="260" height="210" fill="url(#gsk)"/><circle cx="236" cy="20" r="10" fill="#ffe27a"/><rect y="186" width="260" height="24" fill="#6fbf5a"/><polygon points="16,72 130,20 244,72" fill="#d3eefc" opacity=".8"/><rect x="16" y="72" width="228" height="114" fill="#e4f5ff" opacity=".75"/><g fill="none" stroke="#fff" stroke-width="3"><path d="M16 186V72L130 20L244 72V186M16 72H244"/><path d="M73 186V72M187 186V72M130 72V20" stroke-width="2"/></g><path d="M16 186V72L130 20L244 72V186" fill="none" stroke="#9bb0c4"/><path d="M40 72H220" stroke="#7b8a99" stroke-width="3"/><rect x="62" y="150" width="136" height="6" fill="#8a5a33"/><path d="M68 156v30M192 156v30" stroke="#8a5a33" stroke-width="4"/>${[85, 130, 175].map(gpot).join("")}<g class="vis" data-o="Heater" fill="none" stroke="#ff7a3d" stroke-width="2" stroke-linecap="round"><path class="wave" d="M32 148q-3-5 0-10q3-5 0-10"/><path class="wave w2" d="M42 148q-3-5 0-10q3-5 0-10"/><path class="wave w3" d="M52 148q-3-5 0-10q3-5 0-10"/></g><rect x="26" y="152" width="32" height="28" rx="3" fill="#e9edf2" stroke="#9aa6b2"/><path d="M32 155v22M38 155v22M44 155v22M50 155v22" stroke="#b9c3cc" stroke-width="2"/><rect class="vis" data-o="Heater" x="26" y="152" width="32" height="28" rx="3" fill="#ff7a3d" fill-opacity=".35"/><circle cx="222" cy="95" r="14" fill="#dfe6ec" stroke="#8a9bb0" stroke-width="2"/><g class="spinf" data-o="Fan" style="transform-origin:222px 95px" fill="#5d6f80"><ellipse cx="222" cy="87.5" rx="3.6" ry="7.5"/><ellipse cx="222" cy="87.5" rx="3.6" ry="7.5" transform="rotate(120 222 95)"/><ellipse cx="222" cy="87.5" rx="3.6" ry="7.5" transform="rotate(240 222 95)"/></g><circle cx="222" cy="95" r="2.5" fill="#2b3340"/><g class="vis" data-o="Fan" fill="none" stroke="#7d93a8" stroke-width="1.6" stroke-linecap="round"><path class="wave" d="M204 89h-14"/><path class="wave w2" d="M204 96h-18"/><path class="wave w3" d="M204 103h-14"/></g><rect x="24" y="80" width="12" height="52" rx="6" fill="#fff" stroke="#9aa6b2"/><rect x="27.5" y="86" width="5" height="44" fill="#f2d6d6"/><rect data-lv="Temperature" data-b="130" data-t="86" x="27.5" y="110" width="5" height="20" fill="#e5484d"/><circle cx="30" cy="133" r="6.5" fill="#e5484d"/><rect x="40" y="112" width="34" height="14" rx="3" fill="#17202c"/><text class="ro" data-rd="Temperature" x="57" y="122" text-anchor="middle">14°C</text><circle data-i="Temperature" cx="30" cy="86" r="5" fill="none"/><path d="M200 140q-12 0-20-8" stroke="#2b3340" stroke-width="1.5" fill="none"/><rect x="200" y="124" width="40" height="24" rx="4" fill="#2b3340"/><rect x="204" y="127" width="6" height="18" fill="#44505e"/><rect data-lv="SoilMoisture" data-b="145" data-t="127" x="204" y="135" width="6" height="10" fill="#4aa3ff"/><text class="ro" data-rd="SoilMoisture" x="226" y="139.5" text-anchor="middle">55%</text><circle data-i="SoilMoisture" cx="236" cy="158" r="3" fill="none"/><circle class="ls" data-o="Heater" cx="52" cy="158" r="3.5" fill="#ff7a3d"/><circle class="ls" data-o="Fan" cx="222" cy="114" r="3.5" fill="#4aa3ff"/><circle class="ls" data-o="Sprinkler" cx="130" cy="64" r="3.5" fill="#4aa3ff"/>`,
};
D.carpark = {
  name: "Car park barrier",
  out: ["RedLight", "GreenLight", "BarrierUp", "FullSign"],
  inp: {
    CarSensor: "Car arrives",
    TicketButton: "Press ticket button",
    FullSensor: "Car park full",
  },
  mom: ["TicketButton"],
  latch: { BarrierUp: "TicketButton" },
  icons: { BarrierUp: "gear" },
  lside: { RedLight: "r", GreenLight: "r" },
  iside: { FullSensor: "l" },
  n: [
    "s start @0,0",
    "r out RedLight 1 GreenLight 0 BarrierUp 0 @0,1",
    "d dec CarSensor @0,2",
    "t dec TicketButton @0,3",
    "g out RedLight 0 GreenLight 1 BarrierUp 1 @0,4",
    "w wait 4 @0,5",
  ],
  e: ["s>r", "r>d", "d.y>t", "d.n>d", "t.y>g", "t.n>d", "g>w", "w>r"],
  sim(dt, rdt) {
    if (out.BarrierUp && inp.CarSensor) {
      simT.c = (simT.c || 0) + rdt;
      if (simT.c > 2.6) {
        inp.CarSensor = false;
        simT.c = 0;
      }
    } else simT.c = 0;
  },
  svg: `<defs><linearGradient id="csk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#e2f4ff"/></linearGradient><g id="fcar"><path d="M9 7l5-6h14l6 6z" fill="currentColor"/><rect x="0" y="6" width="44" height="11" rx="4" fill="currentColor"/><path d="M13.5 7l3.5-4.5h4.5v4.5zM23.5 7v-4.5h4l3.8 4.5z" fill="#cfe8ff"/><circle cx="10" cy="17" r="4" fill="#222"/><circle cx="34" cy="17" r="4" fill="#222"/><circle cx="10" cy="17" r="1.5" fill="#bbb"/><circle cx="34" cy="17" r="1.5" fill="#bbb"/><rect x="41" y="9" width="3" height="3" rx="1" fill="#ffe27a"/></g></defs><rect width="260" height="140" fill="url(#csk)"/><g fill="#fff" opacity=".9"><ellipse cx="70" cy="22" rx="16" ry="6"/><ellipse cx="82" cy="17" rx="10" ry="6"/></g><rect x="172" y="30" width="88" height="110" fill="#b8bec6"/><g fill="#9aa2ad"><rect x="172" y="58" width="88" height="5"/><rect x="172" y="86" width="88" height="5"/><rect x="172" y="114" width="88" height="5"/></g><g fill="#2b3340" opacity=".3"><rect x="178" y="66" width="76" height="18"/><rect x="178" y="94" width="76" height="18"/><rect x="178" y="122" width="76" height="18"/></g><rect x="186" y="36" width="56" height="20" rx="3" fill="#20242b"/><text class="fs" data-o="FullSign" x="214" y="50.5" text-anchor="middle">FULL</text><g class="vis" data-ex="FullSensor"><use href="#fcar" transform="translate(181 70) scale(.68)" style="color:#e5484d"/><use href="#fcar" transform="translate(220 70) scale(.68)" style="color:#2a62d6"/><use href="#fcar" transform="translate(181 98) scale(.68)" style="color:#30c46b"/><use href="#fcar" transform="translate(220 98) scale(.68)" style="color:#ffb020"/><use href="#fcar" transform="translate(181 126) scale(.68)" style="color:#8a5cf6"/><use href="#fcar" transform="translate(220 126) scale(.68)" style="color:#e5484d"/></g><rect x="173" y="41" width="12" height="10" rx="2" fill="#2b3340"/><circle class="inp" data-i="FullSensor" cx="179" cy="46" r="3"/><rect x="29.5" y="62" width="3" height="78" fill="#6b7c8c"/><rect x="20" y="40" width="22" height="22" rx="4" fill="#2a62d6"/><text x="31" y="57" text-anchor="middle" style="font:700 16px 'Trebuchet MS',system-ui,sans-serif;fill:#fff">P</text><rect y="140" width="260" height="43" fill="#4a4f57"/><rect y="183" width="260" height="3" fill="#a3a39d"/><rect y="186" width="260" height="24" fill="#cfcfca"/><rect x="34" y="154" width="54" height="28" rx="3" fill="none" stroke="#e8e8e8" stroke-width="1.5" stroke-dasharray="4 3"/><rect x="56" y="188" width="12" height="9" rx="2" fill="#2b3340"/><circle class="inp" data-i="CarSensor" cx="62" cy="192.5" r="3"/><g class="vis" data-ex="CarSensor and not BarrierUp"><use href="#fcar" x="40" y="158" style="color:#2a62d6"/></g><g class="vis" data-ex="CarSensor and BarrierUp"><g class="cpgo"><use href="#fcar" x="40" y="158" style="color:#2a62d6"/></g></g><rect x="90" y="132" width="16" height="48" rx="3" fill="#2a62d6"/><rect x="93" y="136" width="10" height="6" rx="1" fill="#bfe3ff"/><rect x="93" y="155" width="10" height="2" fill="#20242b"/><circle class="inp" data-i="TicketButton" cx="98" cy="148" r="3"/><rect x="110" y="122" width="10" height="60" fill="#ffcc1a" stroke="#c99a00"/><rect x="108" y="95" width="14" height="28" rx="3" fill="#20242b"/><g class="arm" data-o="BarrierUp" style="transform-origin:115px 153px"><rect x="112" y="150" width="122" height="6" rx="3" fill="#fff" stroke="#c33" stroke-width=".8"/><g fill="#e5484d"><rect x="132" y="150" width="9" height="6"/><rect x="154" y="150" width="9" height="6"/><rect x="176" y="150" width="9" height="6"/><rect x="198" y="150" width="9" height="6"/><rect x="220" y="150" width="9" height="6"/></g></g><circle class="ls" data-o="RedLight" cx="115" cy="102" r="4.5" fill="#e5484d"/><circle class="ls" data-o="GreenLight" cx="115" cy="115" r="4.5" fill="#30c46b"/><circle class="ls" data-o="BarrierUp" cx="115" cy="170" r="6" fill="#4aa3ff"/><circle class="ls" data-o="FullSign" cx="214" cy="64" r="3.5" fill="#e5484d"/>`,
};
D.doors = {
  name: "Automatic doors",
  out: ["DoorMotor", "WarningLight"],
  inp: { OutsideSensor: "Person outside", InsideSensor: "Person inside" },
  mom: [],
  latch: {},
  icons: { DoorMotor: "gear" },
  iside: { OutsideSensor: "l", InsideSensor: "r" },
  lside: { WarningLight: "l", DoorMotor: "r" },
  n: [
    "s start @0,0",
    "c out DoorMotor 0 WarningLight 0 @0,1",
    "d1 dec OutsideSensor @0,2",
    "d2 dec InsideSensor @1,2",
    "o out WarningLight 1 DoorMotor 1 @0,3",
    "w wait 3 @0,4",
  ],
  e: ["s>c", "c>d1", "d1.y>o", "d1.n>d2", "d2.y>o", "d2.n>d1", "o>w", "w>c"],
  sim(dt, rdt) {
    for (const k of ["OutsideSensor", "InsideSensor"]) {
      if (out.DoorMotor && inp[k]) {
        simT[k] = (simT[k] || 0) + rdt;
        if (simT[k] > 2.4) {
          inp[k] = false;
          simT[k] = 0;
        }
      } else simT[k] = 0;
    }
  },
  svg: `<defs><g id="kid"><path d="M-2.5-3v8M2.5-3v8" stroke="#2b3a67" stroke-width="3" stroke-linecap="round"/><path d="M-4.5-11l-2 7M4.5-11l2 7" stroke="#f2c49b" stroke-width="2" stroke-linecap="round"/><rect x="-5" y="-13" width="10" height="11" rx="3" fill="#ff8a1f"/><circle cy="-17" r="4.2" fill="#f2c49b"/><path d="M-4.3-17.5a4.3 4.3 0 0 1 8.6 0q-4-2-8.6 0z" fill="#5a3a2a"/></g></defs><rect width="260" height="210" fill="#e9dcc5"/><rect width="260" height="7" fill="#b9a585"/><rect x="56" y="10" width="148" height="24" rx="4" fill="#2a62d6"/><text x="130" y="27" text-anchor="middle" style="font:700 12px 'Trebuchet MS',system-ui,sans-serif;fill:#fff;letter-spacing:1px">CORNER SHOP</text><rect x="8" y="72" width="40" height="78" fill="#bfe3ff" stroke="#8a9bb0" stroke-width="2"/><rect x="212" y="72" width="40" height="78" fill="#bfe3ff" stroke="#8a9bb0" stroke-width="2"/><circle cx="20" cy="141" r="5" fill="#e5484d"/><circle cx="31" cy="142" r="5" fill="#ff8a1f"/><circle cx="25" cy="134" r="5" fill="#30c46b"/><rect x="222" y="120" width="8" height="26" fill="#ffcc1a"/><rect x="234" y="114" width="8" height="32" fill="#e5484d"/><rect x="90" y="54" width="80" height="116" fill="#f7f0dd"/><g fill="#c9b48a"><rect x="96" y="80" width="68" height="4"/><rect x="96" y="108" width="68" height="4"/><rect x="96" y="136" width="68" height="4"/></g><rect x="100" y="70" width="8" height="10" fill="#e5484d"/><rect x="112" y="72" width="8" height="8" fill="#30c46b"/><rect x="140" y="98" width="10" height="10" fill="#2a62d6"/><rect x="152" y="126" width="8" height="10" fill="#ffcc1a"/><g class="vis" data-ex="InsideSensor and not DoorMotor"><use href="#kid" transform="translate(130 166) scale(1.2)"/></g><g class="dl" data-o="DoorMotor"><rect x="90" y="54" width="40" height="116" fill="#bfe3ff" fill-opacity=".55" stroke="#7d8fa3" stroke-width="2"/><path d="M125 102v22" stroke="#7d8fa3" stroke-width="3" stroke-linecap="round"/></g><g class="dr" data-o="DoorMotor"><rect x="130" y="54" width="40" height="116" fill="#bfe3ff" fill-opacity=".55" stroke="#7d8fa3" stroke-width="2"/><path d="M135 102v22" stroke="#7d8fa3" stroke-width="3" stroke-linecap="round"/></g><rect x="50" y="50" width="38" height="120" fill="#e9dcc5"/><rect x="172" y="50" width="38" height="120" fill="#e9dcc5"/><path d="M88 170V52H172V170" fill="none" stroke="#6b7c8c" stroke-width="4"/><rect x="88" y="38" width="84" height="14" fill="#6b7c8c"/><rect x="80" y="55" width="16" height="10" rx="3" fill="#2b3340"/><circle class="inp" data-i="OutsideSensor" cx="88" cy="60" r="3"/><rect x="164" y="55" width="16" height="10" rx="3" fill="#2b3340"/><circle class="inp" data-i="InsideSensor" cx="172" cy="60" r="3"/><rect y="170" width="260" height="40" fill="#cfcfca"/><rect x="94" y="170" width="72" height="7" fill="#4a4f57"/><g class="vis" data-ex="InsideSensor and DoorMotor"><g class="dout"><use href="#kid" transform="translate(130 166) scale(1.2)"/></g></g><g class="vis" data-ex="OutsideSensor and not DoorMotor"><use href="#kid" transform="translate(62 202) scale(1.5)"/></g><g class="vis" data-ex="OutsideSensor and DoorMotor"><g class="din"><use href="#kid" transform="translate(62 202) scale(1.5)"/></g></g><circle class="ls" data-o="DoorMotor" cx="130" cy="45" r="6" fill="#4aa3ff"/><rect x="104" y="38" width="16" height="14" rx="3" fill="#2b3440"/><circle class="ls" data-o="WarningLight" cx="112" cy="45" r="5" fill="#ffb020"/>`,
};
D.alarm = {
  name: "House alarm",
  out: ["Siren", "Lights", "ArmedLight"],
  inp: {
    AlarmSet: "Set the alarm",
    DoorSensor: "Open the door",
    MotionSensor: "Someone moves inside",
  },
  mom: [],
  latch: {},
  lside: { Lights: "r", ArmedLight: "l" },
  iside: { AlarmSet: "l", DoorSensor: "l", MotionSensor: "l" },
  n: [
    "s start @0,0",
    "o out Siren 0 Lights 0 ArmedLight 0 @0,1",
    "d1 dec AlarmSet @0,2",
    "sl out ArmedLight 1 @0,3",
    "d2 dec DoorSensor @0,4",
    "d3 dec MotionSensor @1,4",
    "al out Siren 1 Lights 1 @0,5",
    "w1 wait 1 @0,6",
    "a0 out Siren 0 @0,7",
    "w2 wait 1 @0,8",
    "d4 dec AlarmSet @0,9",
  ],
  e: [
    "s>o",
    "o>d1",
    "d1.y>sl",
    "d1.n>o",
    "sl>d2",
    "d2.y>al",
    "d2.n>d3",
    "d3.y>al",
    "d3.n>d1",
    "al>w1",
    "w1>a0",
    "a0>w2",
    "w2>d4",
    "d4.y>al",
    "d4.n>o",
  ],
  svg: `<defs><linearGradient id="hsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#e2f4ff"/></linearGradient><pattern id="brk" width="16" height="8" patternUnits="userSpaceOnUse"><rect width="16" height="8" fill="#c8664a"/><path d="M0 .5H16M0 4.5H16M4 .5V4.5M12 4.5V8" stroke="#e3a48c" stroke-width="1"/></pattern></defs><rect width="260" height="210" fill="url(#hsk)"/><g fill="#fff" opacity=".9"><ellipse cx="44" cy="22" rx="16" ry="6"/><ellipse cx="56" cy="17" rx="10" ry="6"/></g><rect y="186" width="260" height="24" fill="#6fbf5a"/><rect x="84" y="186" width="32" height="24" fill="#c9c2b4"/><rect x="182" y="30" width="16" height="30" fill="#8a4a36"/><rect x="30" y="70" width="200" height="116" fill="url(#brk)"/><polygon points="18,74 130,22 242,74" fill="#5b3a30"/><path d="M18 74L130 22L242 74" stroke="#3f2820" stroke-width="3" fill="none"/><rect x="40" y="88" width="36" height="30" fill="#bfe3ff" stroke="#f4f1ea" stroke-width="3"/><path d="M58 88v30" stroke="#f4f1ea" stroke-width="2"/><rect x="146" y="90" width="58" height="46" fill="#bfe3ff"/><rect class="vis" data-o="Lights" x="146" y="90" width="58" height="46" fill="#ffe27a" opacity=".9"/><g class="vis" data-ex="MotionSensor"><g fill="#20242b"><circle cx="168" cy="108" r="7"/><path d="M155 136q0-18 13-18t13 18z"/></g><rect x="161" y="105" width="14" height="4" rx="2" fill="#111"/><circle cx="165" cy="107" r="1.2" fill="#fff"/><circle cx="171" cy="107" r="1.2" fill="#fff"/><path d="M158 124h20M157 130h22" stroke="#f4f1ea" stroke-width="2"/></g><path d="M146 90h58v46h-58z M175 90v46" fill="none" stroke="#f4f1ea" stroke-width="3"/><rect x="148" y="93" width="10" height="8" rx="2" fill="#f4f1ea"/><circle class="inp" data-i="MotionSensor" cx="153" cy="97" r="2.5"/><rect x="82" y="122" width="36" height="64" fill="#f4f1ea"/><rect x="86" y="126" width="28" height="60" fill="#3a2a22"/><g class="vis neg" data-ex="DoorSensor"><rect x="86" y="126" width="28" height="60" fill="#2a62d6"/><rect x="90" y="132" width="20" height="18" rx="2" fill="#bfe3ff" opacity=".7"/><circle cx="109" cy="160" r="2" fill="#ffcc1a"/><rect x="95" y="166" width="10" height="3" fill="#ffcc1a"/></g><g class="vis" data-ex="DoorSensor"><path d="M86 126l-12 5v57l12-2z" fill="#2a62d6"/><circle cx="78" cy="160" r="1.6" fill="#ffcc1a"/><g class="vis" data-ex="MotionSensor==0"><use href="#kid" transform="translate(102 182) scale(1.5)"/></g></g><rect x="94" y="119" width="12" height="4" rx="1" fill="#6b7c8c"/><circle class="inp" data-i="DoorSensor" cx="100" cy="121" r="2.5"/><rect x="124" y="122" width="7" height="12" rx="2" fill="#2b3340"/><rect x="58" y="134" width="18" height="26" rx="3" fill="#2b3340"/><g fill="#9aa6b2"><rect x="61" y="145" width="3" height="2.5"/><rect x="65.5" y="145" width="3" height="2.5"/><rect x="70" y="145" width="3" height="2.5"/><rect x="61" y="149" width="3" height="2.5"/><rect x="65.5" y="149" width="3" height="2.5"/><rect x="70" y="149" width="3" height="2.5"/></g><circle class="inp" data-i="AlarmSet" cx="67" cy="155.5" r="2.5"/><g class="vis flash" data-o="Siren"><circle cx="216" cy="87" r="16" fill="#e5484d" opacity=".35"/></g><rect x="204" y="76" width="24" height="22" rx="3" fill="#2a62d6" stroke="#1b3f8f"/><text x="216" y="95" text-anchor="middle" style="font:700 5px 'Trebuchet MS',system-ui,sans-serif;fill:#fff">ALARM</text><g class="vis" data-o="Siren" fill="none" stroke="#e5484d" stroke-width="2" stroke-linecap="round"><path class="wave" d="M232 80q4 6 0 12"/><path class="wave w2" d="M237 76q6 10 0 20"/><path class="wave w3" d="M242 72q8 14 0 28"/><path class="wave" d="M200 80q-4 6 0 12"/><path class="wave w2" d="M195 76q-6 10 0 20"/></g><circle class="ls" data-o="Siren" cx="216" cy="84" r="5" fill="#e5484d"/><circle class="ls" data-o="Lights" cx="127.5" cy="128" r="3.5" fill="#ffd54a"/><circle class="ls" data-o="ArmedLight" cx="67" cy="139" r="2.5" fill="#30c46b"/>`,
};
D.wash = {
  name: "Washing machine",
  testDur: 110,
  out: ["DoorLock", "WaterValve", "Heater", "DrumMotor", "DrainPump"],
  inp: {
    StartButton: "Press Start",
    DoorClosed: "Shut the door",
    WaterLevel: "Water level",
    Temperature: "Water temperature",
  },
  mom: ["StartButton"],
  latch: { DoorLock: "StartButton" },
  icons: { DrumMotor: "gear" },
  auto: ["WaterLevel", "Temperature"],
  ana: {
    WaterLevel: { min: 0, max: 100, v: 0, u: "%" },
    Temperature: { min: 0, max: 95, v: 15, u: "°C" },
  },
  lside: { DoorLock: "r", WaterValve: "r", Heater: "l", DrumMotor: "r", DrainPump: "r" },
  iside: { StartButton: "l", DoorClosed: "r", Temperature: "l", WaterLevel: "r" },
  n: [
    "s start @0,0",
    "d1 dec DoorClosed @0,1",
    "d2 dec StartButton @0,2",
    "l out DoorLock 1 WaterValve 1 @0,3",
    "c1 cond WaterLevel>=80 @0,4",
    "h out WaterValve 0 Heater 1 @0,5",
    "c2 cond Temperature>=40 @0,6",
    "m out Heater 0 DrumMotor 1 @0,7",
    "w wait 5 @0,8",
    "p out DrumMotor 0 DrainPump 1 @0,9",
    "c3 cond WaterLevel<=5 @0,10",
    "e out DrainPump 0 DoorLock 0 @0,11",
  ],
  e: [
    "s>d1",
    "d1.y>d2",
    "d1.n>d1",
    "d2.y>l",
    "d2.n>d1",
    "l>c1",
    "c1.y>h",
    "c1.n>c1",
    "h>c2",
    "c2.y>m",
    "c2.n>c2",
    "m>w",
    "w>p",
    "p>c3",
    "c3.y>e",
    "c3.n>c3",
    "e>d1",
  ],
  sim(dt) {
    let L = +inp.WaterLevel,
      T = +inp.Temperature;
    if (!isFinite(L)) L = 0;
    if (!isFinite(T)) T = 15;
    L += dt * ((out.WaterValve ? 12 : 0) - (out.DrainPump ? 15 : 0));
    L = Math.max(0, Math.min(100, L));
    T += dt * ((out.Heater && L > 20 ? 4 : 0) + 0.03 * (15 - T));
    inp.WaterLevel = Math.round(L * 10) / 10;
    inp.Temperature = Math.round(Math.max(0, Math.min(95, T)) * 10) / 10;
  },
  svg: `<defs><pattern id="wtl" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#e8f1f4"/><path d="M0 .5H20M.5 0V20" stroke="#c9d8de"/></pattern><clipPath id="wmc"><circle cx="130" cy="124" r="32"/></clipPath></defs><rect width="260" height="210" fill="url(#wtl)"/><rect y="196" width="260" height="14" fill="#b98b5e"/><rect y="18" width="260" height="8" fill="#a8774a"/><rect x="22" y="56" width="16" height="8" rx="2" fill="#9aa6b2"/><rect x="27" y="50" width="6" height="8" fill="#7b8a99"/><path d="M38 60H72" stroke="#6b7c8c" stroke-width="5" fill="none"/><path class="flow" data-o="WaterValve" d="M38 60H72" stroke="#4aa3ff" stroke-width="2.5" stroke-dasharray="4 5" fill="none"/><rect x="228" y="112" width="10" height="84" fill="#9aa6b2"/><path d="M188 178q30 0 34-40q2-24 10-26" stroke="#6b7c8c" stroke-width="5" fill="none"/><path class="flow" data-o="DrainPump" d="M188 178q30 0 34-40q2-24 10-26" stroke="#4aa3ff" stroke-width="2.5" stroke-dasharray="4 5" fill="none"/><rect x="70" y="30" width="120" height="166" rx="8" fill="#f6f8fa" stroke="#aab6c2" stroke-width="2"/><path d="M72 66H188" stroke="#d3dbe3" stroke-width="2"/><rect x="78" y="38" width="26" height="12" rx="2" fill="#e3e9ef" stroke="#aab6c2"/><path d="M84 44h14" stroke="#aab6c2" stroke-width="2" stroke-linecap="round"/><rect x="110" y="36" width="44" height="24" rx="3" fill="#17202c"/><text class="ro" data-rd="Temperature" x="132" y="46" text-anchor="middle">15°C</text><text class="ro" data-rd="WaterLevel" x="132" y="57" text-anchor="middle">0%</text><circle data-i="Temperature" cx="110" cy="44" r="2" fill="none"/><circle data-i="WaterLevel" cx="154" cy="54" r="2" fill="none"/><circle cx="176" cy="48" r="8" fill="#e3e9ef" stroke="#aab6c2" stroke-width="1.5"/><path d="M176 48l0-6" stroke="#6b7c8c" stroke-width="2" stroke-linecap="round"/><rect x="80" y="53" width="22" height="9" rx="4.5" fill="#30c46b"/><text x="91" y="60" text-anchor="middle" style="font:700 6px 'Trebuchet MS',system-ui,sans-serif;fill:#fff">START</text><circle class="inp" data-i="StartButton" cx="80.5" cy="57.5" r="1"/><circle cx="130" cy="124" r="42" fill="#dfe5eb" stroke="#aab6c2" stroke-width="2"/><circle cx="130" cy="124" r="32" fill="#cfe3f1"/><g clip-path="url(#wmc)"><rect data-lv="WaterLevel" data-b="156" data-t="94" x="96" y="156" width="68" height="0" fill="#4aa3ff" opacity=".7"/><g class="vis" data-o="Heater"><rect x="98" y="150" width="64" height="6" fill="#ff7a3d"/><path class="wave" d="M114 146q-3-5 0-10M130 146q-3-5 0-10M146 146q-3-5 0-10" stroke="#ff7a3d" stroke-width="2" fill="none" stroke-linecap="round"/></g><g class="spinf" data-o="DrumMotor" style="transform-origin:130px 124px"><ellipse cx="120" cy="140" rx="12" ry="7" fill="#e5484d"/><ellipse cx="142" cy="138" rx="10" ry="6" fill="#ffcc1a"/><ellipse cx="131" cy="146" rx="11" ry="5" fill="#2a62d6"/><rect x="112" y="108" width="12" height="7" rx="3" fill="#30c46b" transform="rotate(-30 118 111)"/></g><g class="vis" data-o="WaterValve"><g class="rain" fill="#2a8ff0"><circle cx="122" cy="96" r="1.8"/><circle cx="130" cy="100" r="1.8"/><circle cx="138" cy="96" r="1.8"/></g></g></g><g class="vis" data-ex="DoorClosed"><circle cx="130" cy="124" r="35" fill="none" stroke="#8a97a5" stroke-width="6"/><path d="M130 92a32 32 0 0 1 24 10" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/></g><g class="vis neg" data-ex="DoorClosed"><circle cx="130" cy="124" r="32" fill="#3a4250"/><g fill="#5a6474"><circle cx="118" cy="114" r="2"/><circle cx="130" cy="108" r="2"/><circle cx="142" cy="114" r="2"/><circle cx="146" cy="128" r="2"/><circle cx="114" cy="128" r="2"/></g><ellipse cx="120" cy="140" rx="12" ry="7" fill="#e5484d"/><ellipse cx="141" cy="140" rx="10" ry="6" fill="#ffcc1a"/><ellipse cx="78" cy="124" rx="14" ry="38" fill="#dfe5eb" stroke="#8a97a5" stroke-width="4"/><ellipse cx="78" cy="124" rx="9" ry="30" fill="#cfe3f1"/></g><rect x="164" y="118" width="6" height="12" rx="2" fill="#8a97a5"/><circle class="inp" data-i="DoorClosed" cx="167" cy="124" r="2.5"/><rect x="80" y="172" width="100" height="18" rx="3" fill="#e9eef2" stroke="#c3ccd5"/><circle class="ls" data-o="DoorLock" cx="167" cy="106" r="3.5" fill="#ffb020"/><circle class="ls" data-o="WaterValve" cx="30" cy="76" r="4" fill="#4aa3ff"/><circle class="ls" data-o="Heater" cx="86" cy="181" r="4" fill="#ff7a3d"/><circle class="ls" data-o="DrumMotor" cx="106" cy="181" r="6" fill="#4aa3ff"/><circle class="ls" data-o="DrainPump" cx="174" cy="181" r="4" fill="#30c46b"/>`,
};
D.lift = {
  name: "Lift",
  out: ["MotorUp", "MotorDown", "Doors"],
  inp: {
    CallG: "Call to G",
    Call1: "Call to floor 1",
    Call2: "Call to floor 2",
    LiftAtG: "Lift at G",
    LiftAt1: "Lift at floor 1",
    LiftAt2: "Lift at floor 2",
  },
  mom: ["CallG", "Call1", "Call2"],
  latch: {},
  auto: ["LiftAtG", "LiftAt1", "LiftAt2"],
  lside: { MotorUp: "r", MotorDown: "r", Doors: "r" },
  iside: { CallG: "r", Call1: "r", Call2: "r", LiftAtG: "l", LiftAt1: "l", LiftAt2: "l" },
  pos: 0,
  n: [
    "s start @0,0",
    "c out Doors 1 @0,1",
    "w wait 2 @0,2",
    "c0 out Doors 0 @0,3",
    "d2 dec Call2 @0,4",
    "u out MotorUp 1 @0,5",
    "a2 dec LiftAt2 @0,6",
    "us out MotorUp 0 @0,7",
    "d0 dec CallG @1,4",
    "dn out MotorDown 1 @1,5",
    "a0 dec LiftAtG @1,6",
    "ds out MotorDown 0 @1,7",
  ],
  e: [
    "s>c",
    "c>w",
    "w>c0",
    "c0>d2",
    "d2.y>u",
    "d2.n>d0",
    "u>a2",
    "a2.y>us",
    "a2.n>a2",
    "us>c",
    "d0.y>dn",
    "d0.n>d2",
    "dn>a0",
    "a0.y>ds",
    "a0.n>a0",
    "ds>c",
  ],
  init() {
    D.lift.pos = 0;
    inp.LiftAtG = true;
    inp.LiftAt1 = false;
    inp.LiftAt2 = false;
  },
  sim(dt, rdt) {
    const L = D.lift,
      v = (out.MotorUp ? 1 : 0) - (out.MotorDown ? 1 : 0);
    let p = L.pos + v * 0.3 * rdt;
    p = Math.max(0, Math.min(2, p));
    if (!v) {
      const r = Math.round(p);
      if (Math.abs(p - r) < 0.15) p = r;
    }
    L.pos = p;
    for (let k = 0; k < 3; k++) {
      const a = Math.abs(p - k) < 0.1;
      inp[["LiftAtG", "LiftAt1", "LiftAt2"][k]] = a;
      if (a && out.Doors) inp[["CallG", "Call1", "Call2"][k]] = false;
    }
  },
  paint() {
    const p = D.lift.pos || 0,
      c = document.querySelector("#mimic [data-car]"),
      f = document.querySelector("#mimic [data-floor]");
    if (c) c.style.transform = "translateY(" + (-p * 55).toFixed(1) + "px)";
    if (f)
      f.textContent =
        (out.MotorUp ? "▲ " : out.MotorDown ? "▼ " : "") + ["G", "1", "2"][Math.round(p)];
  },
  svg: `<defs><linearGradient id="lsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#e2f4ff"/></linearGradient><clipPath id="lcc"><rect x="112" y="150" width="46" height="46"/></clipPath><g id="kid"><path d="M-2.5-3v8M2.5-3v8" stroke="#2b3a67" stroke-width="3" stroke-linecap="round"/><path d="M-4.5-11l-2 7M4.5-11l2 7" stroke="#f2c49b" stroke-width="2" stroke-linecap="round"/><rect x="-5" y="-13" width="10" height="11" rx="3" fill="#ff8a1f"/><circle cy="-17" r="4.2" fill="#f2c49b"/><path d="M-4.3-17.5a4.3 4.3 0 0 1 8.6 0q-4-2-8.6 0z" fill="#5a3a2a"/></g></defs><rect width="260" height="210" fill="url(#lsk)"/><rect x="14" y="20" width="232" height="190" fill="#e9dcc5"/><rect x="10" y="16" width="240" height="8" fill="#8a7a66"/><rect x="14" y="198" width="232" height="4" fill="#b9a585"/><rect x="14" y="143" width="232" height="4" fill="#b9a585"/><rect x="14" y="88" width="232" height="4" fill="#b9a585"/><rect x="108" y="30" width="54" height="170" fill="#4a4f57"/><path d="M135 30V200" stroke="#5c626b" stroke-width="1" stroke-dasharray="2 3"/><rect x="165" y="148" width="15" height="15" rx="3" fill="#2a62d6"/><text x="172.5" y="159" text-anchor="middle" style="font:700 11px 'Trebuchet MS',system-ui,sans-serif;fill:#fff">G</text><rect x="100" y="170" width="8" height="10" rx="2" fill="#2b3340"/><circle class="inp" data-i="LiftAtG" cx="104" cy="175" r="2.5"/><rect x="166" y="166" width="13" height="18" rx="3" fill="#c9ced6" stroke="#8a97a5"/><circle class="inp" data-i="CallG" cx="172.5" cy="175" r="3.5"/><g class="vis" data-ex="CallG"><use href="#kid" transform="translate(228 198) scale(1.6)"/></g><rect x="165" y="93" width="15" height="15" rx="3" fill="#2a62d6"/><text x="172.5" y="104" text-anchor="middle" style="font:700 11px 'Trebuchet MS',system-ui,sans-serif;fill:#fff">1</text><rect x="100" y="115" width="8" height="10" rx="2" fill="#2b3340"/><circle class="inp" data-i="LiftAt1" cx="104" cy="120" r="2.5"/><rect x="166" y="111" width="13" height="18" rx="3" fill="#c9ced6" stroke="#8a97a5"/><circle class="inp" data-i="Call1" cx="172.5" cy="120" r="3.5"/><g class="vis" data-ex="Call1"><use href="#kid" transform="translate(228 143) scale(1.6)"/></g><rect x="165" y="38" width="15" height="15" rx="3" fill="#2a62d6"/><text x="172.5" y="49" text-anchor="middle" style="font:700 11px 'Trebuchet MS',system-ui,sans-serif;fill:#fff">2</text><rect x="100" y="60" width="8" height="10" rx="2" fill="#2b3340"/><circle class="inp" data-i="LiftAt2" cx="104" cy="65" r="2.5"/><rect x="166" y="56" width="13" height="18" rx="3" fill="#c9ced6" stroke="#8a97a5"/><circle class="inp" data-i="Call2" cx="172.5" cy="65" r="3.5"/><g class="vis" data-ex="Call2"><use href="#kid" transform="translate(228 88) scale(1.6)"/></g><g data-car="1"><rect x="110" y="148" width="50" height="50" rx="2" fill="#c9ced6" stroke="#8a97a5" stroke-width="2"/><rect x="112" y="150" width="46" height="46" fill="#fff4c9"/><g clip-path="url(#lcc)"><g class="ldl" data-o="Doors"><rect x="112" y="150" width="23" height="46" fill="#9aa6b2" stroke="#7b8a99"/></g><g class="ldr" data-o="Doors"><rect x="135" y="150" width="23" height="46" fill="#9aa6b2" stroke="#7b8a99"/></g></g></g><rect x="12" y="56" width="32" height="62" rx="5" fill="#2b3340"/><text x="28" y="66" text-anchor="middle" style="font:700 6px 'Trebuchet MS',system-ui,sans-serif;fill:#cfd6de">MOTOR</text><path d="M16 81l3.5-6 3.5 6z" fill="#cfd6de"/><path d="M16 91l3.5 6 3.5-6z" fill="#cfd6de"/><path d="M15.5 111h3v-6h-3zM20.5 111h3v-6h-3z" fill="#cfd6de"/><rect x="116" y="2" width="38" height="13" rx="2" fill="#17202c"/><text class="ro" data-floor="1" x="135" y="11.5" text-anchor="middle">G</text><circle class="ls" data-o="MotorUp" cx="34" cy="80" r="5" fill="#30c46b"/><circle class="ls" data-o="MotorDown" cx="34" cy="94" r="5" fill="#ffb020"/><circle class="ls" data-o="Doors" cx="34" cy="108" r="5" fill="#4aa3ff"/>`,
};
D.rail = {
  name: "Level crossing",
  noCheck: ["SendTrain"],
  out: ["Amber", "RedLeft", "RedRight", "BarrierDown"],
  inp: { SendTrain: "Send a train", TrainSensor: "Train on the line" },
  mom: ["SendTrain"],
  latch: {},
  auto: ["TrainSensor"],
  lside: { RedLeft: "l", RedRight: "r", Amber: "r" },
  iside: { SendTrain: "r", TrainSensor: "r" },
  pos: -999,
  unsafe: false,
  n: [
    "s start @0,0",
    "o out Amber 0 RedLeft 0 RedRight 0 BarrierDown 0 @0,1",
    "d dec TrainSensor @0,2",
    "a out Amber 1 @0,3",
    "w wait 3 @0,4",
    "b out Amber 0 BarrierDown 1 @0,5",
    "f1 out RedLeft 1 RedRight 0 @0,6",
    "w1 wait 0.5 @0,7",
    "f2 out RedLeft 0 RedRight 1 @0,8",
    "w2 wait 0.5 @0,9",
    "c dec TrainSensor @0,10",
  ],
  e: [
    "s>o",
    "o>d",
    "d.n>d",
    "d.y>a",
    "a>w",
    "w>b",
    "b>f1",
    "f1>w1",
    "w1>f2",
    "f2>w2",
    "w2>c",
    "c.y>f1",
    "c.n>o",
  ],
  init() {
    D.rail.pos = -999;
    D.rail.unsafe = false;
    inp.TrainSensor = false;
  },
  sim(dt) {
    const R = D.rail;
    if (inp.SendTrain) {
      if (R.pos <= -500) {
        R.pos = -5;
        R.unsafe = false;
      }
      inp.SendTrain = false;
    }
    if (R.pos > -500) {
      R.pos += 15 * dt;
      if (R.pos > 430) R.pos = -999;
    }
    const p = R.pos;
    inp.TrainSensor = p >= 12 && p <= 310;
    if (p >= 100 && p - 150 <= 160 && !out.BarrierDown) R.unsafe = true;
  },
  paint() {
    const R = D.rail,
      t = document.querySelector("#mimic [data-train]"),
      u = document.querySelector("#mimic [data-unsafe]");
    if (t) t.style.transform = "translateX(" + (R.pos <= -500 ? -300 : R.pos).toFixed(1) + "px)";
    if (u) u.classList.toggle("on", !!R.unsafe);
  },
  svg: `<defs><linearGradient id="rsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#e2f4ff"/></linearGradient></defs><rect width="260" height="210" fill="url(#rsk)"/><g fill="#fff" opacity=".9"><ellipse cx="200" cy="22" rx="18" ry="6"/><ellipse cx="214" cy="17" rx="11" ry="6"/></g><path d="M0 62L40 48L80 58L130 44L180 56L220 46L260 58V70H0z" fill="#8cc97a"/><rect y="62" width="260" height="148" fill="#7cc06a"/><rect x="6" y="64" width="34" height="24" fill="#b8553f"/><polygon points="3,66 23,54 43,66" fill="#5b3a30"/><rect x="11" y="70" width="10" height="8" fill="#bfe3ff"/><rect x="25" y="70" width="10" height="8" fill="#bfe3ff"/><circle class="inp" data-i="SendTrain" cx="23" cy="83" r="3"/><rect x="100" y="62" width="60" height="148" fill="#4a4f57"/><path d="M130 66V210" stroke="#f2f2f2" stroke-width="2" stroke-dasharray="8 8"/><rect y="96" width="260" height="32" fill="#b9a585"/><rect x="2" y="98" width="6" height="28" fill="#6b4f35"/><rect x="14" y="98" width="6" height="28" fill="#6b4f35"/><rect x="26" y="98" width="6" height="28" fill="#6b4f35"/><rect x="38" y="98" width="6" height="28" fill="#6b4f35"/><rect x="50" y="98" width="6" height="28" fill="#6b4f35"/><rect x="62" y="98" width="6" height="28" fill="#6b4f35"/><rect x="74" y="98" width="6" height="28" fill="#6b4f35"/><rect x="86" y="98" width="6" height="28" fill="#6b4f35"/><rect x="170" y="98" width="6" height="28" fill="#6b4f35"/><rect x="182" y="98" width="6" height="28" fill="#6b4f35"/><rect x="194" y="98" width="6" height="28" fill="#6b4f35"/><rect x="206" y="98" width="6" height="28" fill="#6b4f35"/><rect x="218" y="98" width="6" height="28" fill="#6b4f35"/><rect x="230" y="98" width="6" height="28" fill="#6b4f35"/><rect x="242" y="98" width="6" height="28" fill="#6b4f35"/><rect x="254" y="98" width="6" height="28" fill="#6b4f35"/><rect x="100" y="96" width="60" height="32" fill="#8a8f98"/><path d="M100 96h60M100 128h60" stroke="#6b7078"/><path d="M0 104H260M0 120H260" stroke="#7b818a" stroke-width="3"/><path d="M0 103H260M0 119H260" stroke="#c9ced6" stroke-width="1"/><rect x="14" y="129" width="12" height="7" rx="2" fill="#2b3340"/><circle class="inp" data-i="TrainSensor" cx="20" cy="132.5" r="2.5"/><g><rect x="113" y="172" width="34" height="30" rx="7" fill="#2a62d6"/><rect x="117" y="176" width="26" height="8" rx="3" fill="#bfe3ff"/><rect x="117" y="193" width="26" height="5" rx="2" fill="#bfe3ff" opacity=".7"/><rect x="110" y="178" width="3" height="7" rx="1" fill="#1b2230"/><rect x="147" y="178" width="3" height="7" rx="1" fill="#1b2230"/><rect x="110" y="192" width="3" height="7" rx="1" fill="#1b2230"/><rect x="147" y="192" width="3" height="7" rx="1" fill="#1b2230"/></g><g data-train="1" style="transform:translateX(150px)"><rect x="-152" y="80" width="74" height="34" rx="4" fill="#f2ead7" stroke="#b3a88f"/><rect x="-146" y="86" width="12" height="10" rx="2" fill="#5f88b5"/><rect x="-130" y="86" width="12" height="10" rx="2" fill="#5f88b5"/><rect x="-114" y="86" width="12" height="10" rx="2" fill="#5f88b5"/><rect x="-98" y="86" width="12" height="10" rx="2" fill="#5f88b5"/><rect x="-152" y="104" width="74" height="4" fill="#2a62d6"/><rect x="-80" y="96" width="6" height="6" fill="#555"/><path d="M-74 80h58q14 0 16 14v20h-74z" fill="#e5484d" stroke="#a83236"/><rect x="-22" y="85" width="14" height="12" rx="2" fill="#bfe3ff"/><rect x="-68" y="86" width="12" height="10" rx="2" fill="#bfe3ff"/><rect x="-74" y="104" width="74" height="4" fill="#ffcc1a"/><circle cx="-2" cy="108" r="2" fill="#fff3b0"/><circle cx="-140" cy="116" r="4" fill="#2b2b2b"/><circle cx="-92" cy="116" r="4" fill="#2b2b2b"/><circle cx="-62" cy="116" r="4" fill="#2b2b2b"/><circle cx="-14" cy="116" r="4" fill="#2b2b2b"/></g><rect x="162" y="140" width="9" height="36" rx="2" fill="#5b6470"/><g class="rbar" data-o="BarrierDown"><rect x="96" y="147" width="72" height="6" rx="3" fill="#fff" stroke="#9aa0a8" stroke-width=".8"/><rect x="102" y="147" width="8" height="6" fill="#e5484d"/><rect x="118" y="147" width="8" height="6" fill="#e5484d"/><rect x="134" y="147" width="8" height="6" fill="#e5484d"/><rect x="150" y="147" width="8" height="6" fill="#e5484d"/></g><circle cx="166.5" cy="150" r="3" fill="#2b3340"/><rect x="196" y="140" width="4" height="56" fill="#5b6470"/><rect x="180" y="132" width="36" height="34" rx="5" fill="#1b2230"/><path d="M186 166l12 8 12-8" stroke="#fff" stroke-width="3" fill="none"/><path d="M186 174l12 -8 12 8" stroke="#e5484d" stroke-width="2" fill="none" opacity=".0"/><g class="uns" data-unsafe="1"><rect x="62" y="6" width="136" height="24" rx="12" fill="#e5484d"/><text x="130" y="23" text-anchor="middle" style="font:800 13px 'Trebuchet MS',system-ui,sans-serif;fill:#fff;letter-spacing:1px">⚠ UNSAFE!</text></g><circle class="ls" data-o="RedLeft" cx="189" cy="142" r="5" fill="#ff3b30"/><circle class="ls" data-o="RedRight" cx="207" cy="142" r="5" fill="#ff3b30"/><circle class="ls" data-o="Amber" cx="198" cy="157" r="4.5" fill="#ffb020"/>`,
};
D.blank = {
  name: "Blank mimic",
  out: [],
  inp: {},
  mom: [],
  latch: {},
  n: ["s start @0,0", "e end @0,1"],
  e: ["s>e"],
  svg: `<rect width="260" height="210" fill="#e3e9f0"/>`,
};
const LAMP =
  /<circle class="ls" data-o="(\w+)" cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="(#\w+)"\/>/g;
const IPOS = (s) => {
  const o = {};
  for (const m of s.matchAll(/data-i="(\w+)" cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g))
    o[m[1]] = [+m[2], +m[3], +m[4]];
  return o;
};
function mmOf(k) {
  const d = D[k];
  return {
    ver: 3,
    name: d.name,
    lamps: [...d.svg.matchAll(LAMP)].map((m) => ({
      o: m[1],
      x: +m[2],
      y: +m[3],
      r: +m[4],
      c: m[5],
      lb: "",
      ic: (d.icons || {})[m[1]] || "",
      sd: (d.lside || {})[m[1]] || "",
    })),
    inps: Object.entries(d.inp).map(([q, l], ix) => {
      const p = IPOS(d.svg)[q];
      return {
        k: q,
        l,
        mom: d.mom.includes(q),
        ...(p ? { x: p[0], y: p[1], r: p[2], bg: 1 } : { x: 20 + ix * 30, y: 196, r: 7 }),
        ...(d.ana && d.ana[q] ? { an: 1, ...d.ana[q] } : {}),
        ...(d.iside && d.iside[q] ? { sd: d.iside[q] } : {}),
        ...(d.auto && d.auto.includes(q) ? { auto: 1 } : {}),
      };
    }),
    latch: { ...d.latch },
    sh: [],
    img: "",
  };
}
const bgOf = (k) => D[k].svg.replace(LAMP, "");
const ICN = {
  stand: `<circle cy="-6.5" r="2.4"/><path d="M-2.8-3.6h5.6v6.4h-1.2v6.4h-1.4v-5h-.4v5h-1.4v-6.4h-1.2z"/>`,
  walk: `<circle cx="1" cy="-6.8" r="2.4"/><path d="M.6-3.4L-.4 2.6L-3 8.6M-.4 2.6L2.6 8.6M.4-2.6L-3.2.4M.4-2.6L3.8.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  horn: `<path d="M-6-2.5h3l4.5-4v13l-4.5-4h-3z"/><path d="M3.5-3a4 4 0 0 1 0 6M5.5-5.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
  gear: `<g class="gs"><circle r="5.4" fill="none" stroke="currentColor" stroke-width="3.4" stroke-dasharray="2.1 2"/><circle r="2.2"/></g>`,
};
function lampIcon(l, i) {
  return `<g data-o="${l.o}" data-li="${i}" transform="translate(${l.x} ${l.y}) scale(${l.r / 9})"><rect x="-9" y="-11" width="18" height="22" rx="3" fill="#15181d"${cm && sl == i ? ' stroke="var(--acc)" stroke-width="2.5"' : ""}/><g class="ls" data-o="${l.o}" fill="currentColor" style="color:${l.c}">${ICN[l.ic]}</g></g>`;
}
const byId = (i) => S.n.find((n) => n.id == i),
  M = () => {
    const m = S.mm;
    return {
      name: m.name,
      out: [...new Set(m.lamps.map((l) => l.o))],
      inp: Object.fromEntries(m.inps.map((i) => [i.k, i.l])),
      mom: m.inps.filter((i) => i.mom).map((i) => i.k),
      latch: m.latch || {},
    };
  },
  esc = (s) =>
    String(s).replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    );
const label = (n) =>
  n.t == "start"
    ? n.nm || "Start"
    : n.t == "end"
      ? "End"
      : n.t == "out"
        ? n.o.map((x) => x.a + " " + (x.v ? "ON" : "OFF")).join(", ")
        : n.t == "wait"
          ? lines(n).join("; ")
          : n.t == "sub"
            ? n.c
            : decText(n);
const OPS = { "<": "<", ">": ">", "=": "=", "!=": "≠", "<=": "≤", ">=": "≥" },
  kq = (n) => `${n.cv} ${n.co == "=" ? "==" : n.co || "<"} ${+n.cx || 0}`,
  decText = (n) =>
    n.m == "k"
      ? `Is ${n.cv} ${OPS[n.co] || n.co} ${+n.cx || 0}?`
      : n.m == "c"
        ? `Is ${n.q || "…"}?`
        : `Is ${n.i} ${n.off ? "OFF" : "ON"}?`,
  wrap2 = (t) => {
    if (t.length <= 13) return [t];
    const md = t.length / 2;
    let i = -1,
      b = 1e9;
    for (let k = 0; k < t.length; k++)
      if (t[k] == " " && Math.abs(k - md) < b) {
        b = Math.abs(k - md);
        i = k;
      }
    return i < 0 ? [t] : [t.slice(0, i), t.slice(i + 1)];
  };
const st = (m) => ($("#st").textContent = m);
const hh = (n) =>
    n.t == "dec" || n.t == "gD"
      ? Math.ceil(Math.max(60, 24 + 18 * lines(n).length) / 10) * 10
      : n.t == "out" || n.t == "wait" || n.t == "gP" || n.t == "gIO" || n.t == "gS" || n.t == "gF"
        ? Math.max(H, Math.ceil((18 + 14 * lines(n).length) / 10) * 10)
        : H,
  lines = (n) =>
    n.t && n.t[0] == "g"
      ? gLines(n)
      : n.t == "out" || n.t == "wait"
        ? wrapL(lines0(n), 17, 8)
        : lines0(n),
  lines0 = (n) =>
    n.t == "out"
      ? n.o.map((x) => x.a + " " + (x.v ? "ON" : "OFF"))
      : n.t == "wait"
        ? [
            ...(n.calc || []).map((c) => c.v + " = " + c.x),
            ...(n.s > 0 || !(n.calc || []).length ? ["Wait " + n.s + " s"] : []),
          ]
        : n.t == "dec"
          ? wrap2(label(n))
          : [label(n)];
function build(k, ex) {
  const d = D[k],
    B = ex ? d : { n: ["s start @0,0"], e: [] };
  return {
    m: k,
    act: "Main",
    cs: {},
    vars: [],
    mm: mmOf(k),
    n: B.n.map((s) => {
      const p = s.split(" "),
        [c, r] = p.pop().slice(1).split(",").map(Number),
        [id, t, a, b] = p,
        o = { id, t, x: 60 + c * G, y: 40 + r * R };
      if (t == "out") {
        o.o = [];
        for (let i = 2; i < p.length; i += 2) o.o.push({ a: p[i], v: p[i + 1] == "1" });
      }
      if (t == "wait") o.s = +a;
      if (t == "dec") o.i = a;
      if (t == "cond") {
        o.t = "dec";
        const mt = a.match(/^(\w+)(<=|>=|!=|<|>|=)(-?[\d.]+)$/);
        if (mt) {
          o.m = "k";
          o.cv = mt[1];
          o.co = mt[2];
          o.cx = +mt[3];
        } else {
          o.m = "c";
          o.q = a;
        }
      }
      return o;
    }),
    e: B.e.map((s) => {
      const [l, t] = s.split(">"),
        [f, p] = l.split(".");
      return { f, p: { y: "yes", n: "no" }[p] || "next", t };
    }),
  };
}
const bez = (a, c, d, b) => `M${a}C${c} ${d} ${b}`;
const rc = { k: "", v: [] };
function routes() {
  const ck =
    W +
    "|" +
    S.n.map((n) => n.id + "," + n.x + "," + n.y + "," + hh(n) + (n.fl ? "f" : "")).join(";") +
    "|" +
    S.e.map((e) => e.f + "." + e.p + ">" + e.t).join(";");
  if (ck == rc.k) return rc.v;
  const key = (x, y) => x * 4096 + y,
    blk = new Set(),
    near = new Set();
  let mx = 0,
    my = 0;
  S.n.forEach((n) => {
    const h = hh(n);
    mx = Math.max(mx, n.x + W);
    my = Math.max(my, n.y + h);
    for (let x = Math.floor((n.x - 5) / 10) + 1; x * 10 < n.x + W + 5; x++)
      for (let y = Math.floor((n.y - 5) / 10) + 1; y * 10 < n.y + h + 5; y++) blk.add(key(x, y));
  });
  blk.forEach((k) => {
    const x = Math.floor(k / 4096),
      y = k % 4096;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const q = key(x + dx, y + dy);
      if (!blk.has(q)) near.add(q);
    }
  });
  const NX = Math.ceil(mx / 10) + 12,
    NY = Math.ceil(my / 10) + 12,
    dist = new Float64Array(NX * NY * 4),
    prev = new Int32Array(NX * NY * 4),
    stamp = new Int32Array(NX * NY * 4);
  let gen = 0;
  const uh = new Map(),
    uv = new Map(),
    uhN = new Set(),
    uvN = new Set(),
    res = new Array(S.e.length).fill(""),
    DX = [0, 1, 0, -1],
    DY = [-1, 0, 1, 0],
    hp = [];
  const push = (it) => {
      hp.push(it);
      let k = hp.length - 1;
      while (k > 0) {
        const p = (k - 1) >> 1;
        if (hp[p][0] <= hp[k][0]) break;
        [hp[p], hp[k]] = [hp[k], hp[p]];
        k = p;
      }
    },
    pop = () => {
      const top = hp[0],
        last = hp.pop();
      if (hp.length) {
        hp[0] = last;
        let k = 0;
        for (;;) {
          const l = 2 * k + 1,
            r = l + 1;
          let m = k;
          if (l < hp.length && hp[l][0] < hp[m][0]) m = l;
          if (r < hp.length && hp[r][0] < hp[m][0]) m = r;
          if (m == k) break;
          [hp[m], hp[k]] = [hp[k], hp[m]];
          k = m;
        }
      }
      return top;
    };
  const score = (i) => {
    const e = S.e[i],
      f = byId(e.f),
      t = byId(e.t);
    if (!f || !t) return 1e9;
    const back = t.y <= f.y;
    return (
      (back ? 1e5 : 0) + (e.p == "next" ? 0 : 200) + Math.abs(t.x - f.x) + Math.abs(t.y - f.y) / 4
    );
  };
  const order = S.e.map((e, i) => i).sort((a, b) => score(a) - score(b));
  const inc = {},
    gOff = new Array(S.e.length).fill(0);
  S.e.forEach((e, i) => {
    (inc[e.t] = inc[e.t] || []).push(i);
  });
  if (0)
    for (const tid in inc) {
      const L = inc[tid],
        tn = byId(tid);
      if (L.length < 2 || !tn) continue;
      const kx = (i) => {
        const e = S.e[i],
          f = byId(e.f);
        if (!f) return 0;
        const px = e.p != "next" && (e.p == "no") != !!f.fl ? f.x + W : f.x + W / 2;
        return tn.y <= f.y ? -1e6 + px : px;
      };
      L.sort((a, b) => kx(a) - kx(b));
      const room = tn.t == "dec" || tn.t == "gD" ? W * 0.45 : W - 30,
        sp = Math.max(10, Math.min(20, Math.floor(room / (L.length - 1) / 10) * 10));
      L.forEach((ei, k) => (gOff[ei] = Math.round(((k - (L.length - 1) / 2) * sp) / 10) * 10));
      const st0 = L.find((i) => {
        const e = S.e[i],
          f = byId(e.f);
        return f && f.y < tn.y && e.p == "next" && f.x == tn.x;
      });
      if (st0 !== undefined) {
        const c = L.reduce((a, b) => (Math.abs(gOff[b]) < Math.abs(gOff[a]) ? b : a));
        [gOff[st0], gOff[c]] = [gOff[c], gOff[st0]];
      }
    }
  const mark = (m, k, t) => {
    let s = m.get(k);
    if (!s) m.set(k, (s = new Set()));
    s.add(t);
  };
  for (const ei of order) {
    const e = S.e[ei],
      f = byId(e.f),
      t = byId(e.t);
    if (!f || !t) continue;
    let sd = 2,
      P = [f.x + W / 2, f.y + hh(f)];
    if (e.p != "next" && (e.p == "no") != !!f.fl) {
      sd = 1;
      P = [f.x + W, f.y + hh(f) / 2];
    }
    const s = [Math.round(P[0] / 10) + DX[sd], Math.round(P[1] / 10) + DY[sd]],
      off = gOff[ei],
      g = [Math.round((t.x + W / 2 + off) / 10), Math.round(t.y / 10) - 1],
      T = [
        t.x + W / 2 + off,
        t.y + (t.t == "dec" || t.t == "gD" ? ((Math.abs(off) / (W / 2)) * hh(t)) / 2 : 0),
      ],
      sk = key(s[0], s[1]),
      gk = key(g[0], g[1]),
      back = t.y <= f.y,
      ok = (x, y) =>
        x >= 1 &&
        y >= 1 &&
        x < NX &&
        y < NY &&
        x >= bx0 &&
        x <= bx1 &&
        y >= by0 &&
        y <= by1 &&
        (!blk.has(key(x, y)) || key(x, y) == sk || key(x, y) == gk);
    gen++;
    hp.length = 0;
    const bx0 = Math.min(s[0], g[0]) - 30,
      bx1 = Math.max(s[0], g[0]) + 30,
      by0 = Math.min(s[1], g[1]) - 30,
      by1 = Math.max(s[1], g[1]) + 30;
    const i0 = (s[1] * NX + s[0]) * 4 + sd;
    dist[i0] = 0;
    stamp[i0] = gen;
    prev[i0] = -1;
    push([Math.abs(s[0] - g[0]) + Math.abs(s[1] - g[1]), i0, 0]);
    let fin = -1;
    while (hp.length) {
      const [, i, gc] = pop();
      if (gc > dist[i]) continue;
      const d = i & 3,
        c = i >> 2,
        x = c % NX,
        y = (c / NX) | 0;
      if (x == g[0] && y == g[1]) {
        fin = i;
        break;
      }
      for (let nd = 0; nd < 4; nd++) {
        if (nd == (d + 2) % 4) continue;
        const nx = x + DX[nd],
          ny = y + DY[nd];
        if (!(nx >= bx0 && nx <= bx1 && ny >= by0 && ny <= by1) || !ok(nx, ny)) continue;
        const k = key(nx, ny),
          hz = nd % 2 == 1;
        let c2 = gc + 1 + (nd != d ? 4 : 0);
        const same = (hz ? uh : uv).get(k),
          cross = (hz ? uv : uh).get(k),
          mine = same && same.size == 1 && same.has(e.t);
        if (same && !mine) c2 += 9;
        else if (cross && !mine) c2 += 1.5;
        if (!mine && (hz ? uhN : uvN).has(k)) c2 += 2.5;
        if (near.has(k) && k != gk && k != sk) c2 += 3;
        if (back && nx * 10 > T[0] + 10) c2 += 1.2;
        const j = (ny * NX + nx) * 4 + nd;
        if (stamp[j] != gen || c2 < dist[j]) {
          stamp[j] = gen;
          dist[j] = c2;
          prev[j] = i;
          push([c2 + Math.abs(nx - g[0]) + Math.abs(ny - g[1]), j, c2]);
        }
      }
    }
    if (fin < 0) {
      res[ei] = "M" + P.join(",") + "L" + T.join(",");
      continue;
    }
    const cells = [];
    for (let i = fin, gd = 0; i >= 0 && gd < 20000; i = prev[i], gd++) {
      const c = i >> 2;
      cells.push([c % NX, (c / NX) | 0]);
    }
    cells.reverse();
    for (let i = 1; i < cells.length; i++) {
      const a = cells[i - 1],
        b = cells[i],
        hz = a[1] == b[1];
      for (const q of [a, b]) {
        mark(hz ? uh : uv, key(q[0], q[1]), e.t);
        if (hz) {
          uhN.add(key(q[0], q[1] - 1));
          uhN.add(key(q[0], q[1] + 1));
        } else {
          uvN.add(key(q[0] - 1, q[1]));
          uvN.add(key(q[0] + 1, q[1]));
        }
      }
    }
    const pts = [P, ...cells.map((c) => [c[0] * 10, c[1] * 10]), T].filter(
      (p, i, a) =>
        !(
          i &&
          i < a.length - 1 &&
          ((a[i - 1][0] == p[0] && p[0] == a[i + 1][0]) ||
            (a[i - 1][1] == p[1] && p[1] == a[i + 1][1]))
        ),
    );
    res[ei] = "M" + pts.map((p) => p.join(",")).join("L");
  }
  rc.k = ck;
  rc.v = res;
  return res;
}
function tidy() {
  const ch = chartList().sort((a, b) => (b.name == "Main") - (a.name == "Main"));
  if (!ch.length && S.n.length) ch.push({ name: "", st: S.n[0] });
  const pos = {},
    seen = new Set();
  let cb = 0;
  for (const c of ch) {
    if (seen.has(c.st.id)) continue;
    const used = new Set();
    let mc = 0;
    const Q = [[c.st.id, 0, 0]];
    seen.add(c.st.id);
    let qi = 0;
    const place = (id, cc, r) => {
      while (used.has(cc + "," + r)) cc++;
      pos[id] = [cb + cc, r];
      used.add(cc + "," + r);
      mc = Math.max(mc, cc);
      return cc;
    };
    while (qi < Q.length) {
      const [id, c0, r] = Q[qi++],
        cc = place(id, c0, r);
      const nf = byId(id).fl,
        rt = (e) => e.p != "next" && (e.p == "no") != !!nf;
      S.e
        .filter((e) => e.f == id)
        .sort((a, b) => rt(a) - rt(b))
        .forEach((e) => {
          if (!seen.has(e.t) && byId(e.t)) {
            seen.add(e.t);
            Q.push([e.t, rt(e) ? cc + 1 : cc, r + 1]);
          }
        });
    }
    cb += mc + 2;
  }
  let k = 0;
  S.n
    .filter((n) => !seen.has(n.id))
    .forEach((n) => {
      pos[n.id] = [cb + (k % 3), Math.floor(k / 3)];
      k++;
    });
  const rh = [];
  S.n.forEach((n) => {
    const r = pos[n.id][1];
    rh[r] = Math.max(rh[r] || 0, hh(n));
  });
  const ry = [];
  let y = 40;
  for (let i = 0; i < rh.length; i++) {
    ry[i] = y;
    y += Math.max(rh[i] || H, H) + 50;
  }
  S.n.forEach((n) => {
    const p = pos[n.id];
    n.x = (GC ? 70 : 60) + p[0] * G;
    n.y = ry[p[1]];
  });
  draw();
}
$("#tidy").onclick = tidy;
$("#clr").onclick = () => {
  halt();
  if (GC) {
    gStop();
    S.n = [{ id: "s", t: "gT", tx: "Start", x: 30, y: 40 }];
    S.e = [];
    S.cs = {};
    $("#code").value = "";
    edSync();
  } else {
    S.n = [{ id: "s", t: "start", x: 60, y: 40 }];
    S.e = [];
    S.cs = {};
  }
  sel = null;
  ms = new Set();
  pend = null;
  rc.k = "";
  draw();
  insp();
  st("Cleared. Press Undo if you didn’t mean to.");
};
let simT = {};
setInterval(() => {
  if (!run) {
    simT = {};
    return;
  }
  const f = D[S.m] && D[S.m].sim;
  if (f) {
    f(0.25 * spd(), 0.25);
    paint();
  }
}, 250);
if ($("#ex")) $("#ex").onclick = () => {
  if (GC) {
    gExample();
    return;
  }
  if (S.act != "Main") goChart("Main");
  halt();
  out = {};
  paint();
  const b = build(S.m, true);
  S.n = b.n;
  S.e = b.e;
  sel = null;
  ms = new Set();
  pend = null;
  draw();
  insp();
  tabs();
  st("Example loaded. Press Run to try it.");
};
const fnName = (c) => (c == "Main" ? "run" : "sub_" + c),
  chartNames = () => chartList().map((c) => c.name),
  chartOf = (nm) => {
    const c = chartList().find((c) => c.name == nm);
    return c ? { n: S.n, e: S.e, st: c.st } : undefined;
  };
function goChart(nm) {
  return;
  S.cs[S.act] = { n: S.n, e: S.e };
  const c = S.cs[nm];
  delete S.cs[nm];
  S.act = nm;
  S.n = c.n;
  S.e = c.e;
  sel = null;
  ms = new Set();
  pend = null;
  box = null;
  draw();
  insp();
  tabs();
}
function view() {
  if (run) goChart(run.ch);
}
let vals = {};
const RES = ["and", "or", "not", "true", "false", "min", "max", "abs", "round", "int", "rand"];
function tok(s) {
  const t = [],
    re = /\s*(?:(\d+\.?\d*|\.\d+)|([A-Za-z_]\w*)|(==|!=|<=|>=|&&|\|\||[-+*\/%(),<>!=]))/y;
  let m,
    i = 0;
  s = String(s);
  while (i < s.length) {
    re.lastIndex = i;
    m = re.exec(s);
    if (!m) {
      if (/^\s*$/.test(s.slice(i))) break;
      throw Error("Can’t read “" + s.slice(i).trim().slice(0, 12) + "” in “" + s + "”");
    }
    i = re.lastIndex;
    t.push(m[1] !== undefined ? { n: +m[1] } : m[2] ? { id: m[2] } : { o: m[3] });
  }
  return t;
}
function ev(s) {
  const T = tok(s),
    V =
      Object.keys(vals).length || !S.vars.length
        ? vals
        : Object.fromEntries(S.vars.map((v) => [v.k, v.v]));
  let p = 0;
  const nx = () => T[p++],
    isO = (...a) => T[p] && T[p].o && a.includes(T[p].o),
    isW = (w) => T[p] && T[p].id == w,
    F = {
      min: Math.min,
      max: Math.max,
      abs: Math.abs,
      round: Math.round,
      int: Math.trunc,
      rand: (a, b) => Math.floor(Math.random() * (b - a + 1)) + a,
    };
  function or() {
    let a = and();
    while (isW("or") || isO("||")) {
      nx();
      const b = and();
      a = a || b ? 1 : 0;
    }
    return a;
  }
  function and() {
    let a = not();
    while (isW("and") || isO("&&")) {
      nx();
      const b = not();
      a = a && b ? 1 : 0;
    }
    return a;
  }
  function not() {
    if (isW("not") || isO("!")) {
      nx();
      return not() ? 0 : 1;
    }
    return cmp();
  }
  function cmp() {
    let a = add();
    while (isO("==", "=", "!=", "<", "<=", ">", ">=")) {
      const o = nx().o,
        b = add();
      a = (
        o == "=" || o == "=="
          ? a == b
          : o == "!="
            ? a != b
            : o == "<"
              ? a < b
              : o == "<="
                ? a <= b
                : o == ">"
                  ? a > b
                  : a >= b
      )
        ? 1
        : 0;
    }
    return a;
  }
  function add() {
    let a = mul();
    while (isO("+", "-")) {
      const o = nx().o,
        b = mul();
      a = o == "+" ? a + b : a - b;
    }
    return a;
  }
  function mul() {
    let a = un();
    while (isO("*", "/", "%")) {
      const o = nx().o,
        b = un();
      if ((o == "/" || o == "%") && b == 0) throw Error("Can’t divide by zero in “" + s + "”");
      a = o == "*" ? a * b : o == "/" ? a / b : a % b;
    }
    return a;
  }
  function un() {
    if (isO("-")) {
      nx();
      return -un();
    }
    if (isO("+")) {
      nx();
      return un();
    }
    return pr();
  }
  function pr() {
    const t = nx();
    if (!t) throw Error("“" + s + "” ends too soon");
    if (t.n !== undefined) return t.n;
    if (t.o == "(") {
      const v = or();
      if (!isO(")")) throw Error("Missing ) in “" + s + "”");
      nx();
      return v;
    }
    if (t.id) {
      if (isO("(")) {
        nx();
        const a = [];
        if (!isO(")")) {
          for (;;) {
            a.push(or());
            if (isO(",")) nx();
            else break;
          }
        }
        if (!isO(")")) throw Error("Missing ) in “" + s + "”");
        nx();
        if (!F[t.id]) throw Error("Unknown function “" + t.id + "”");
        return F[t.id](...a);
      }
      if (t.id in V) return V[t.id];
      if (t.id == "true") return 1;
      if (t.id == "false") return 0;
      {
        const ii = S.mm.inps.find((q) => q.k == t.id);
        if (ii) return ii.an ? +(inp[t.id] ?? ii.v) : inp[t.id] ? 1 : 0;
      }
      if (M().out.includes(t.id)) return out[t.id] ? 1 : 0;
      throw Error("Unknown name “" + t.id + "”");
    }
    throw Error("Didn’t expect “" + (t.o || "") + "” in “" + s + "”");
  }
  const r = or();
  if (p < T.length)
    throw Error("Didn’t expect “" + (T[p].o || T[p].id || T[p].n) + "” in “" + s + "”");
  return r;
}
function doCalc(n) {
  (n.calc || []).forEach((c) => {
    if (!c.v) return;
    const r = ev(c.x || "0");
    vals[c.v] = Math.round(r * 1e9) / 1e9;
  });
  varLive();
}
function varsUI() {
  histSched();
  const el = $("#vlist");
  el.innerHTML = S.vars.length
    ? S.vars
        .map(
          (v, i) =>
            `<div class="vr"><input type="text" data-vk="${i}" value="${esc(v.k)}" aria-label="Variable name" style="width:96px"><span class="mut">starts at</span><input type="number" data-vv="${i}" value="${v.v}" aria-label="Starting value" style="width:72px"><b class="vn" title="Current value"></b><button data-vx="${i}" aria-label="Delete variable">✕</button></div>`,
        )
        .join("")
    : `<div class="mut" style="padding:8px">No variables yet. Add one, then use it in a Process or Decision block.</div>`;
  el.querySelectorAll("[data-vk]").forEach(
    (e) => (e.onchange = () => renameVar(+e.dataset.vk, e.value)),
  );
  el.querySelectorAll("[data-vv]").forEach(
    (e) =>
      (e.onchange = () => {
        S.vars[+e.dataset.vv].v = +e.value || 0;
      }),
  );
  el.querySelectorAll("[data-vx]").forEach(
    (b) =>
      (b.onclick = () => {
        S.vars.splice(+b.dataset.vx, 1);
        varsUI();
        insp();
      }),
  );
  varLive();
}
function varLive() {
  document.querySelectorAll("#vlist .vn").forEach((e, i) => {
    const v = S.vars[i];
    e.textContent = v && vals[v.k] !== undefined ? "= " + Math.round(vals[v.k] * 1000) / 1000 : "";
  });
}
function renameVar(i, v) {
  v = v.replace(/\W/g, "");
  const o = S.vars[i].k;
  if (
    !v ||
    /^\d/.test(v) ||
    RES.includes(v) ||
    S.vars.some((q) => q.k == v) ||
    M().inp[v] !== undefined
  ) {
    varsUI();
    return;
  }
  S.vars[i].k = v;
  const re = new RegExp("\\b" + o + "\\b", "g");
  [...Object.values(S.cs), S].forEach((C) =>
    C.n.forEach((n) => {
      if (n.calc)
        n.calc.forEach((c) => {
          if (c.v == o) c.v = v;
          c.x = (c.x || "").replace(re, v);
        });
      if (n.q) n.q = n.q.replace(re, v);
      if (n.cv == o) n.cv = v;
    }),
  );
  varsUI();
  draw();
  insp();
}
$("#addv").onclick = () => {
  let k = 1;
  while (S.vars.some((q) => q.k == "var" + k)) k++;
  S.vars.push({ k: "var" + k, v: 0 });
  varsUI();
  insp();
};
function dropSub(nm) {
  [...Object.values(S.cs), S].forEach((C) => {
    const ids = new Set(C.n.filter((n) => n.t == "sub" && n.c == nm).map((n) => n.id));
    C.n = C.n.filter((n) => !ids.has(n.id));
    C.e = C.e.filter((e) => !ids.has(e.f) && !ids.has(e.t));
  });
}
function renameChart(v) {
  v = v.replace(/\W/g, "");
  if (!v || v == "Main" || chartNames().includes(v)) {
    tabs();
    return;
  }
  const old = S.act;
  S.act = v;
  if (GC) {
    const s0 = S.n.find((n) => n.t == "gT" && !n.e);
    if (s0)
      s0.tx = (s0.tx || "").replace(new RegExp("^(\\s*(?:def\\s+)?)" + old + "\\b"), "$1" + v);
  }
  [...Object.values(S.cs), S].forEach((C) =>
    C.n.forEach((n) => {
      if (n.t == "sub" && n.c == old) n.c = v;
    }),
  );
  draw();
  insp();
  tabs();
}
function tabsOld() {
  const el = $("#tabs");
  el.innerHTML =
    chartNames()
      .map(
        (k) =>
          `<button data-ch="${k}"${k == S.act ? ' class="pri"' : ""}>${k == "Main" ? "Main program" : esc(k)}</button>`,
      )
      .join("") +
    `<button id="nsub" title="Create a new subprogram">+ Subprogram</button>` +
    (S.act != "Main"
      ? `<input type="text" id="chn" value="${esc(S.act)}" aria-label="Subprogram name"><button id="dsub">Delete</button>`
      : "");
  el.querySelectorAll("[data-ch]").forEach((b) => (b.onclick = () => goChart(b.dataset.ch)));
  $("#nsub").onclick = () => {
    let k = 1;
    while (chartNames().includes("Sub" + k)) k++;
    S.cs[S.act] = { n: S.n, e: S.e };
    S.act = "Sub" + k;
    S.n = GC
      ? [
          { id: "s", t: "gT", tx: "Sub" + k + "()", x: 30, y: 20 },
          { id: "e", t: "gT", e: 1, tx: "End", x: 30, y: 110 },
        ]
      : [
          { id: "s", t: "start", x: 30, y: 20 },
          { id: "e", t: "end", x: 30, y: 110 },
        ];
    S.e = [{ f: "s", p: "next", t: "e" }];
    sel = null;
    ms = new Set();
    pend = null;
    draw();
    insp();
    tabs();
  };
  const c = $("#chn");
  if (c) c.onchange = () => renameChart(c.value);
  const d = $("#dsub");
  if (d)
    d.onclick = () => {
      const nm = S.act;
      goChart("Main");
      delete S.cs[nm];
      dropSub(nm);
      draw();
      insp();
      tabs();
    };
}
function route(e) {
  const f = byId(e.f),
    t = byId(e.t);
  if (!f || !t) return "";
  const fh = hh(f),
    th = hh(t);
  if (f === t) return `M${f.x + W},${f.y + fh / 2}h30V${f.y - 16}H${f.x + W / 2}V${f.y}`;
  const below = t.y >= f.y + fh - 2,
    top = [t.x + W / 2, t.y];
  let dir = 0,
    a = [f.x + W / 2, f.y + fh];
  if (e.p == "yes") {
    a = [f.x, f.y + H / 2];
    dir = -1;
  } else if (e.p == "no") {
    a = [f.x + W, f.y + H / 2];
    dir = 1;
  }
  if (e.p == "next" && !below && t.t != "dec") {
    if (t.x >= f.x + W + 10) {
      const s = [f.x + W, f.y + fh / 2],
        b = [t.x, t.y + th / 2];
      return bez(s, [s[0] + 60, s[1]], [b[0] - 60, b[1]], b);
    }
    if (t.x + W + 10 <= f.x) {
      const s = [f.x, f.y + fh / 2],
        b = [t.x + W, t.y + th / 2];
      return bez(s, [s[0] - 60, s[1]], [b[0] + 60, b[1]], b);
    }
  }
  if (below) return bez(a, [a[0] + dir * 50, a[1] + (dir ? 0 : 50)], [top[0], top[1] - 50], top);
  const xs = f.x > t.x ? Math.min(f.x, t.x) - 16 : Math.max(f.x, t.x) + W + 16;
  return `M${a}` + (dir ? `H${xs}` : `V${a[1] + 16}H${xs}`) + `V${t.y - 16}H${top[0]}V${top[1]}`;
}
function node(n) {
  const c =
      (chkBad.has(n.id) ? " bad" : "") +
      ((run && run.cur == n.id) ||
      (grun && grun.mode == "chart" && !(grun.fin && !grun.err) && grun.cur == n.id)
        ? " cur"
        : "") +
      (ms.has(n.id) ? " sel" : "") +
      (pend && pend.f == n.id ? " pend" : ""),
    dc = n.t == "dec" || n.t == "gD";
  const shape = dc
    ? `<polygon points="${W / 2},0 ${W},${hh(n) / 2} ${W / 2},${hh(n)} 0,${hh(n) / 2}"/>`
    : n.t == "out" || n.t == "gIO"
      ? `<polygon points="14,0 ${W},0 ${W - 14},${hh(n)} 0,${hh(n)}"/>`
      : n.t == "sub" || n.t == "gS"
        ? `<rect width="${W}" height="${hh(n)}" rx="2"/><path d="M12,0V${hh(n)}M${W - 12},0V${hh(n)}"/>`
        : n.t == "gF"
          ? `<path d="M0,0H${W}V${hh(n) - 6}C${W * 0.75},${hh(n) - 16} ${W * 0.25},${hh(n) + 6} 0,${hh(n) - 6}Z"/>`
          : `<rect width="${W}" height="${hh(n)}" rx="${/start|end|gT/.test(n.t) ? 20 : 3}"/>`;
  const pt = (p, x, y) =>
    `<circle class="pt" data-port="${p}" cx="${x}" cy="${y}" r="6"><title>Drag to the next block, or click here then click it</title></circle>`;
  const ports =
    n.t == "end" || (n.t == "gT" && n.e)
      ? ""
      : dc
        ? n.fl
          ? pt("no", W / 2, hh(n)) + pt("yes", W, hh(n) / 2)
          : pt("yes", W / 2, hh(n)) + pt("no", W, hh(n) / 2)
        : pt("next", W / 2, hh(n));
  return `<g class="nd t-${n.t == "gT" ? (n.e ? "end" : "start") : { gD: "dec", gIO: "out", gP: "wait", gS: "sub", gF: "file" }[n.t] || n.t}${GC ? " gc" : ""}${c}" data-id="${n.id}" transform="translate(${n.x},${n.y})">${shape}<text text-anchor="middle">${lines(
    n,
  )
    .map(
      (l, i) =>
        `<tspan x="${W / 2}" y="${hh(n) / 2 + 4 - (lines(n).length - 1) * 7 + i * 14}"${l.length > (GC ? (n.t == "gD" ? 18 : 23) : n.t == "dec" ? 13 : 18) ? ` textLength="${n.t == "dec" || n.t == "gD" ? W - 44 : W - 24}" lengthAdjust="spacingAndGlyphs"` : ""}>${esc(l)}</tspan>`,
    )
    .join(
      "",
    )}</text>${dc ? ynTag(n.fl ? "No" : "Yes", W / 2 + 6, hh(n) + 4) + ynTag(n.fl ? "Yes" : "No", W + 8, hh(n) / 2 - 18) : ""}${ports}</g>`;
}
const ynTag = (t, x, y) => {
  const w = t == "Yes" ? 28 : 24;
  return `<g class="yn ${t == "Yes" ? "yy" : "nn"}"><rect x="${x}" y="${y}" width="${w}" height="15" rx="7.5"/><text x="${x + w / 2}" y="${y + 11}" text-anchor="middle">${t}</text></g>`;
};
function draw() {
  histSched();
  let h = `<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--mut)"/></marker><marker id="arh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--acc)"/></marker></defs>`;
  h += framesSvg();
  const RT = routes(),
    plen = (d) => {
      let L = 0;
      const q = d
        .slice(1)
        .split("L")
        .map((x) => x.split(",").map(Number));
      for (let k = 1; k < q.length; k++)
        L += Math.abs(q[k][0] - q[k - 1][0]) + Math.abs(q[k][1] - q[k - 1][1]);
      return L;
    };
  S.e
    .map((e, i) => i)
    .filter((i) => RT[i])
    .sort((a, b) => {
      const ba = byId(S.e[a].t) && byId(S.e[a].f) && byId(S.e[a].t).y <= byId(S.e[a].f).y,
        bb = byId(S.e[b].t) && byId(S.e[b].f) && byId(S.e[b].t).y <= byId(S.e[b].f).y;
      return bb - ba || plen(RT[b]) - plen(RT[a]);
    })
    .forEach((i) => {
      const e = S.e[i],
        d = RT[i];
      if (d)
        h += `<g class="eg"><path class="edh" d="${d}"/><path class="ed" d="${d}" marker-end="url(#ar)"/><path class="hit" data-e="${i}" d="${d}"><title>Click to remove this arrow</title></path></g>`;
    });
  S.n.forEach((n) => (h += node(n)));
  if (box)
    h += `<rect x="${Math.min(box.x0, box.x1)}" y="${Math.min(box.y0, box.y1)}" width="${Math.abs(box.x1 - box.x0)}" height="${Math.abs(box.y1 - box.y0)}" fill="rgba(42,98,214,.12)" stroke="var(--acc)" stroke-dasharray="4 3"/>`;
  const cw = Math.max(520, ...S.n.map((n) => n.x + W + 80)),
    chh = Math.max(380, ...S.n.map((n) => n.y + hh(n) + 60));
  svg.setAttribute("viewBox", `0 0 ${cw} ${chh}`);
  svg.setAttribute("width", Math.round(cw * Z));
  svg.setAttribute("height", Math.round(chh * Z));
  svg.innerHTML = h;
  try {
    placePop();
  } catch (e) {}
}
function insp() {
  const n = ms.size == 1 ? byId([...ms][0]) : null,
    showP = !!n || ms.size > 1,
    pp = $("#bpop");
  $("#insp").innerHTML =
    `<span class="mut">Tip: click a block to edit · drag from a ● dot to a block to join (or click the dot, then the block) · click an arrow to remove · drag on empty space to select several</span>`;
  pp.hidden = !showP;
  if (!showP) return;
  $("#popt").textContent =
    ms.size > 1
      ? "Selection"
      : (GC
          ? KN[n.t]
          : {
              out: "Output",
              wait: "Process",
              dec: "Decision",
              start: "Terminator",
              end: "Terminator",
              sub: "Subprogram",
            }[n.t]) || "Block";
  const el = $("#popb");
  setTimeout(placePop);
  if (GC && n && n.t[0] == "g") {
    gInsp(n, el);
    return;
  }
  if (ms.size > 1) {
    el.innerHTML = `<b>${ms.size} blocks selected</b><span class="mut">Drag any of them to move the group.</span><button id="idel">Delete ${ms.size} blocks</button>`;
    $("#idel").onclick = delSel;
    return;
  }
  if (!n) {
    el.innerHTML = `<span class="mut">Tip: click a block to edit · click a ● dot then a block to join · click an arrow to remove · drag to select several</span>`;
    return;
  }
  const m = M(),
    op = (l, v) =>
      (l.includes(v) ? l : [...l, v])
        .map((o) => `<option${o == v ? " selected" : ""}>${o}</option>`)
        .join("");
  let h = "";
  if (n.t == "out")
    h =
      n.o
        .map(
          (x, i) =>
            `<span class="oo"><select data-oa="${i}" aria-label="Output">${op(m.out, x.a)}</select><select data-ov="${i}" aria-label="On or off"><option value="1"${x.v ? " selected" : ""}>ON</option><option value="0"${x.v ? "" : " selected"}>OFF</option></select>${n.o.length > 1 ? `<button data-ox="${i}" aria-label="Remove this output">✕</button>` : ""}</span>`,
        )
        .join("") + `<button id="iadd">+ Output</button>`;
  if (n.t == "wait")
    h =
      `Wait <input id="is" type="number" min="0" step="0.5" value="${n.s}" style="width:80px"> seconds` +
      (n.calc || [])
        .map(
          (c, i) =>
            `<span class="oo"><select data-cv="${i}" aria-label="Variable">${op(
              S.vars.map((v) => v.k),
              c.v,
            )}</select> = <input type="text" data-cx="${i}" value="${esc(c.x || "")}" placeholder="e.g. count + 1" aria-label="Calculation" style="width:150px"><button data-cd="${i}" aria-label="Remove calculation">✕</button></span>`,
        )
        .join("") +
      `<button id="ica"${S.vars.length ? "" : ' disabled title="Add a variable first: open Advanced in the shapes bar"'}>+ Calculation</button>`;
  if (n.t == "dec") {
    const K = [...S.mm.inps.filter((i) => i.an).map((i) => i.k), ...S.vars.map((v) => v.k)];
    h =
      `<select id="idm" aria-label="Decision type">${[
        ["i", "Input ON/OFF"],
        ["k", "Compare a value"],
        ["c", "Condition (advanced)"],
      ]
        .map(
          ([v, t]) => `<option value="${v}"${(n.m || "i") == v ? " selected" : ""}>${t}</option>`,
        )
        .join("")}</select> ` +
      (n.m == "c"
        ? `Is <input type="text" id="idq" value="${esc(n.q || "")}" placeholder="e.g. count >= 3 and Button" aria-label="Condition" style="width:190px">?`
        : n.m == "k"
          ? K.length
            ? `Is <select id="icv" aria-label="Sensor or variable">${op(K, n.cv)}</select> <select id="ico" aria-label="Comparison">${Object.entries(
                OPS,
              )
                .map(
                  ([v, t]) => `<option value="${v}"${n.co == v ? " selected" : ""}>${t}</option>`,
                )
                .join(
                  "",
                )}</select> <input type="number" id="icx" value="${+n.cx || 0}" aria-label="Value" style="width:72px">?`
            : `<span class="mut">Add a sensor or a variable first.</span>`
          : `Is <select id="ii" aria-label="Input">${op(
              S.mm.inps.filter((i) => !i.an).map((i) => i.k),
              n.i,
            )}</select> <select id="ion" aria-label="ON or OFF"><option value="0"${n.off ? "" : " selected"}>ON</option><option value="1"${n.off ? " selected" : ""}>OFF</option></select>?`) +
      `<span class="nl"></span><span class="mut">Yes arrow leaves from the</span> <select id="ifl" aria-label="Side the Yes arrow leaves from"><option value="0"${n.fl ? "" : " selected"}>bottom</option><option value="1"${n.fl ? " selected" : ""}>right</option></select>`;
  }
  if (n.t == "start" || n.t == "end")
    h = `<span class="mut">Terminator</span> <select id="it"><option value="start"${n.t == "start" ? " selected" : ""}>Start</option><option value="end"${n.t == "end" ? " selected" : ""}>End</option></select>${n.t == "start" ? ` <input type="text" id="inm" value="${esc(n.nm || "")}" placeholder="Main program" title="Leave empty for the main program, or type a name to make this a subprogram" aria-label="Subprogram name, empty for the main program" style="width:160px">` : ""}`;
  if (n.t == "sub")
    h = `<span class="mut">Subprogram</span> <select id="isb">${op(
      chartNames().filter((x) => x != "Main"),
      n.c,
    )}</select>`;
  el.innerHTML = h + `<button id="idel">Delete block</button>`;
  const on = (i, f) => {
    const e = $(i);
    if (e)
      e.onchange = () => {
        f(e.value);
        draw();
      };
  };
  el.querySelectorAll("[data-oa]").forEach(
    (s) =>
      (s.onchange = () => {
        n.o[+s.dataset.oa].a = s.value;
        draw();
      }),
  );
  el.querySelectorAll("[data-ov]").forEach(
    (s) =>
      (s.onchange = () => {
        n.o[+s.dataset.ov].v = s.value == "1";
        draw();
      }),
  );
  el.querySelectorAll("[data-ox]").forEach(
    (b) =>
      (b.onclick = () => {
        n.o.splice(+b.dataset.ox, 1);
        draw();
        insp();
      }),
  );
  const ad = $("#iadd");
  if (ad)
    ad.onclick = () => {
      n.o.push({ a: m.out.find((o) => !n.o.some((x) => x.a == o)) || m.out[0], v: true });
      draw();
      insp();
    };
  on("#is", (v) => (n.s = Math.max(0, +v || 0)));
  on("#ii", (v) => (n.i = v));
  on("#it", (v) => {
    n.t = v;
    if (v == "end") delete n.nm;
  });
  {
    const q = $("#inm");
    if (q)
      q.onchange = () => {
        const v = q.value.replace(/\W/g, "").slice(0, 24),
          old = n.nm;
        if (v && v !== old && chartList().some((c) => c.name == v)) {
          q.value = old || "";
          st("There is already a subprogram called " + v + ".");
          return;
        }
        if (v) n.nm = v;
        else delete n.nm;
        S.n.forEach((m) => {
          if (m.t == "sub" && old && m.c == old) m.c = v || undefined;
        });
        draw();
        insp();
      };
  }
  on("#ifl", (v) => (n.fl = v == "1"));
  on("#idm", (v) => {
    n.m = v;
    if (v == "c" && !n.q) n.q = n.cv ? kq(n) : "";
    if (v == "k" && !n.cv) {
      const a = S.mm.inps.find((i) => i.an);
      n.cv = a ? a.k : (S.vars[0] || {}).k || "";
      n.co = "<";
      n.cx = a ? Math.round((a.min + a.max) / 2) : 0;
    }
    if (v == "i" && !n.i) {
      const d = S.mm.inps.find((i) => !i.an);
      n.i = d && d.k;
    }
    insp();
  });
  on("#ion", (v) => (n.off = v == "1"));
  on("#icv", (v) => (n.cv = v));
  on("#ico", (v) => (n.co = v));
  {
    const x = $("#icx");
    if (x)
      x.oninput = () => {
        n.cx = +x.value || 0;
        draw();
      };
  }
  {
    const q = $("#idq");
    if (q)
      q.oninput = () => {
        n.q = q.value;
        draw();
      };
  }
  el.querySelectorAll("[data-cv]").forEach(
    (s) =>
      (s.onchange = () => {
        n.calc[+s.dataset.cv].v = s.value;
        draw();
      }),
  );
  el.querySelectorAll("[data-cx]").forEach(
    (s) =>
      (s.oninput = () => {
        n.calc[+s.dataset.cx].x = s.value;
        draw();
      }),
  );
  el.querySelectorAll("[data-cd]").forEach(
    (b) =>
      (b.onclick = () => {
        n.calc.splice(+b.dataset.cd, 1);
        draw();
        insp();
      }),
  );
  {
    const ac = $("#ica");
    if (ac)
      ac.onclick = () => {
        (n.calc = n.calc || []).push({ v: S.vars[0].k, x: "" });
        draw();
        insp();
      };
  }
  on("#isb", (v) => (n.c = v));
  $("#idel").onclick = () => delNode(n.id);
}
function placePop() {
  const pp = $("#bpop");
  if (pp.hidden) return;
  const L = [...ms].map(byId).filter(Boolean);
  if (!L.length) {
    pp.hidden = true;
    return;
  }
  const sec = pp.offsetParent;
  if (!sec) return;
  pp.style.width = Math.max(200, Math.min(320, $("#cv").clientWidth - 12)) + "px";
  const R = sec.getBoundingClientRect(),
    sr = svg.getBoundingClientRect(),
    cr = $("#cv").getBoundingClientRect(),
    pw = pp.offsetWidth,
    ph = pp.offsetHeight,
    x0 = Math.min(...L.map((n) => n.x)),
    x1 = Math.max(...L.map((n) => n.x + W)),
    y0 = Math.min(...L.map((n) => n.y)),
    y1 = Math.max(...L.map((n) => n.y + hh(n))),
    bl = sr.left - R.left + x0 * Z,
    br = sr.left - R.left + x1 * Z,
    bt = sr.top - R.top + y0 * Z,
    bb = sr.top - R.top + y1 * Z,
    cl = cr.left - R.left,
    cw = cr.width,
    ct = cr.top - R.top,
    ch = cr.height;
  const ar = sr.left - R.left + Math.max(...S.n.map((n) => n.x + W)) * Z + 48;
  let x,
    y = bt;
  if (ar + pw <= cl + cw - 6 && ar - br < 420) x = Math.max(ar, br + 12);
  else if (br + 12 + pw <= cl + cw - 6) x = br + 12;
  else if (bl - 12 - pw >= cl + 6) x = bl - 12 - pw;
  else {
    x = Math.max(cl + 6, Math.min(bl, cl + cw - pw - 6));
    y = bb + 10;
    if (y + ph > ct + ch - 6) y = bt - ph - 10;
  }
  y = Math.max(ct + 6, Math.min(y, ct + ch - ph - 6));
  x = Math.max(cl + 6, Math.min(x, cl + cw - pw - 6));
  x = Math.max(6 - R.left, Math.min(x, innerWidth - R.left - pw - 8));
  pp.style.left = Math.round(x) + "px";
  pp.style.top = Math.round(y) + "px";
}
$("#popx").onclick = () => {
  ms = new Set();
  sel = null;
  pend = null;
  insp();
  draw();
};
$("#cv").addEventListener("scroll", () => placePop());
addEventListener("resize", () => placePop());
function delNode(id) {
  ms = new Set([id]);
  delSel();
}
function delSel() {
  const g = new Set(ms);
  S.n = S.n.filter((n) => !g.has(n.id));
  S.e = S.e.filter((e) => !g.has(e.f) && !g.has(e.t));
  ms = new Set();
  sel = null;
  pend = null;
  draw();
  insp();
}
document.querySelectorAll("[data-add]").forEach(
  (b) =>
    (b.onclick = () => {
      if (GC) {
        gAdd(b.dataset.add);
        return;
      }
      const t =
          b.dataset.add == "term"
            ? S.n.some((n) => n.t == "start" && !n.nm)
              ? "end"
              : "start"
            : b.dataset.add,
        m = M(),
        cv = $("#cv");
      if (t == "sub" && chartList().length < 2)
        return st("Make a subprogram first: use New subprogram in the shapes bar.");
      if (
        (t == "out" && !m.out.length) ||
        (t == "dec" && !Object.keys(m.inp).length && !S.vars.length)
      )
        return st("Add a lamp or an input in Customise first.");
      const id = "n" + Date.now().toString(36),
        n = {
          id,
          t,
          x: Math.round((cv.scrollLeft + 20 + (S.n.length % 5) * 20) / 10) * 10,
          y: Math.round((cv.scrollTop + 20 + (S.n.length % 5) * 20) / 10) * 10,
        };
      if (t == "out") n.o = [{ a: m.out[0], v: true }];
      if (t == "wait") n.s = 1;
      if (t == "sub") n.c = (chartList().find((c) => c.name != "Main") || {}).name;
      if (t == "dec") {
        const dg = S.mm.inps.filter((i) => !i.an);
        n.i = dg[0] && dg[0].k;
        if (!n.i) {
          const a = S.mm.inps.find((i) => i.an);
          if (a) {
            n.m = "k";
            n.cv = a.k;
            n.co = "<";
            n.cx = Math.round((a.min + a.max) / 2);
          } else {
            n.m = "c";
            n.q = "";
          }
        }
      }
      S.n.push(n);
      sel = id;
      ms = new Set([id]);
      draw();
      insp();
    }),
);
$("#cv").addEventListener("pointerdown", (ev) => {
  const t = ev.target,
    g = t.closest(".nd"),
    he = t.closest("[data-e]"),
    cv = $("#cv");
  if (t === cv && (ev.offsetX >= cv.clientWidth || ev.offsetY >= cv.clientHeight)) return;
  if (he) {
    S.e.splice(+he.dataset.e, 1);
    draw();
    return;
  }
  if (t.dataset && t.dataset.port) {
    pend = { f: g.dataset.id, p: t.dataset.port };
    sel = null;
    ms = new Set();
    insp();
    st("Drag to the block this arrow should lead to, or click it.");
    draw();
    const r = svg.getBoundingClientRect(),
      gn = byId(pend.f);
    pdrag = {
      sx: ev.clientX,
      sy: ev.clientY,
      px: gn.x + +t.getAttribute("cx"),
      py: gn.y + +t.getAttribute("cy"),
      mv: false,
    };
    ev.preventDefault();
    return;
  }
  const fr = t.closest && t.closest("[data-fr]");
  if (fr && !pend) {
    const sid = fr.dataset.fr,
      n0 = byId(sid);
    if (n0) {
      ms = new Set(compOf(sid).map((n) => n.id));
      sel = null;
      const r = svg.getBoundingClientRect();
      drag = {
        id: sid,
        ox: (ev.clientX - r.left) / Z - n0.x,
        oy: (ev.clientY - r.top) / Z - n0.y,
        mx: n0.x,
        my: n0.y,
        s: [...ms].map((i) => {
          const m = byId(i);
          return [m, m.x, m.y];
        }),
      };
      insp();
      draw();
      ev.preventDefault();
      return;
    }
  }
  if (g) {
    const id = g.dataset.id;
    if (pend) {
      S.e = S.e.filter((e) => !(e.f == pend.f && e.p == pend.p));
      S.e.push({ f: pend.f, p: pend.p, t: id });
      pend = null;
      st("");
    }
    if (ev.shiftKey || ev.ctrlKey || ev.metaKey) {
      ms.has(id) ? ms.delete(id) : ms.add(id);
    } else if (!ms.has(id)) ms = new Set([id]);
    sel = ms.size == 1 ? [...ms][0] : null;
    const n = byId(id),
      r = svg.getBoundingClientRect();
    drag = {
      id,
      ox: (ev.clientX - r.left) / Z - n.x,
      oy: (ev.clientY - r.top) / Z - n.y,
      mx: n.x,
      my: n.y,
      s: [...ms].map((i) => {
        const m = byId(i);
        return [m, m.x, m.y];
      }),
    };
    insp();
    draw();
    ev.preventDefault();
    return;
  }
  if (ev.pointerType == "touch" && !placing) {
    if (pend) {
      pend = null;
      st("");
      draw();
    }
    tpan = {
      x: ev.clientX,
      y: ev.clientY,
      l: cv.scrollLeft,
      t: cv.scrollTop,
      id: ev.pointerId,
    };
    return;
  }
  pend = null;
  st("");
  const r = svg.getBoundingClientRect(),
    x = (ev.clientX - r.left) / Z,
    y = (ev.clientY - r.top) / Z,
    add = ev.shiftKey || ev.ctrlKey || ev.metaKey;
  box = { x0: x, y0: y, x1: x, y1: y, prev: add ? new Set(ms) : new Set() };
  if (!add) {
    ms = new Set();
    sel = null;
  }
  insp();
  draw();
  ev.preventDefault();
});
let pdrag = null;
const dropAt = (x, y) => {
  const e = document.elementFromPoint(x, y),
    g = e && e.closest && e.closest("#svg .nd");
  return g && g.dataset.id != (pend && pend.f) ? g : null;
};
addEventListener("pointermove", (ev) => {
  const r = svg.getBoundingClientRect();
  if (pdrag) {
    if (!pdrag.mv && Math.hypot(ev.clientX - pdrag.sx, ev.clientY - pdrag.sy) < 6) return;
    pdrag.mv = true;
    let ln = svg.querySelector("#rub");
    if (!ln) {
      ln = document.createElementNS("http://www.w3.org/2000/svg", "path");
      ln.id = "rub";
      svg.append(ln);
    }
    ln.setAttribute(
      "d",
      `M${pdrag.px},${pdrag.py}L${(ev.clientX - r.left) / Z},${(ev.clientY - r.top) / Z}`,
    );
    svg.querySelectorAll(".nd.drop").forEach((x) => x.classList.remove("drop"));
    const g = dropAt(ev.clientX, ev.clientY);
    if (g) g.classList.add("drop");
    return;
  }
  if (box) {
    box.x1 = (ev.clientX - r.left) / Z;
    box.y1 = (ev.clientY - r.top) / Z;
    const a = Math.min(box.x0, box.x1),
      b = Math.max(box.x0, box.x1),
      c = Math.min(box.y0, box.y1),
      d = Math.max(box.y0, box.y1);
    ms = new Set(box.prev);
    S.n.forEach((n) => {
      if (n.x < b && n.x + W > a && n.y < d && n.y + hh(n) > c) ms.add(n.id);
    });
    draw();
    return;
  }
  if (!drag) return;
  let dx = Math.round(((ev.clientX - r.left) / Z - drag.ox) / 10) * 10 - drag.mx,
    dy = Math.round(((ev.clientY - r.top) / Z - drag.oy) / 10) * 10 - drag.my;
  dx = Math.max(dx, -Math.min(...drag.s.map((a) => a[1])));
  dy = Math.max(dy, -Math.min(...drag.s.map((a) => a[2])));
  drag.s.forEach(([m, x, y]) => {
    m.x = x + dx;
    m.y = y + dy;
  });
  draw();
});
addEventListener("pointerup", (ev) => {
  if (pdrag) {
    const d = pdrag;
    pdrag = null;
    if (d.mv) {
      const g = dropAt(ev.clientX, ev.clientY);
      if (g && pend) {
        S.e = S.e.filter((e) => !(e.f == pend.f && e.p == pend.p));
        S.e.push({ f: pend.f, p: pend.p, t: g.dataset.id });
        st("");
      } else st("Drop the arrow on a block to join them.");
      pend = null;
      draw();
    }
    return;
  }
  drag = null;
  if (box) {
    box = null;
    sel = ms.size == 1 ? [...ms][0] : null;
    insp();
    draw();
  }
});
addEventListener("keydown", (ev) => {
  if (ev.key == "Escape" && ev.target.closest && ev.target.closest("#bpop")) {
    $("#popx").click();
    return;
  }
  if (/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) return;
  if (ev.key == "Escape") {
    pend = null;
    ms = new Set();
    sel = null;
    st("");
    insp();
    draw();
  }
  if ((ev.key == "Delete" || ev.key == "Backspace") && ms.size) delSel();
  if ((ev.ctrlKey || ev.metaKey) && ev.key == "a") {
    ev.preventDefault();
    ms = new Set(S.n.map((n) => n.id));
    sel = null;
    insp();
    draw();
  }
});
/* mimic */
function mimicDraw() {
  histSched();
  const m = S.mm,
    L =
      m.lamps
        .map((l, i) =>
          l.ic && ICN[l.ic]
            ? lampIcon(l, i)
            : `<circle class="ls" data-o="${l.o}" data-li="${i}" cx="${l.x}" cy="${l.y}" r="${l.r}" fill="${l.c}"${cm && sl == i ? ' stroke="var(--acc)" stroke-width="2.5"' : ""}/>`,
        )
        .join("") +
      m.inps
        .map((i, ix) =>
          i.bg
            ? ""
            : `<circle class="inp" data-i="${i.k}" data-ii="${ix}" cx="${i.x ?? 20 + ix * 30}" cy="${i.y ?? 196}" r="${i.r ?? 7}" stroke="#fff" stroke-width="1.5"/>`,
        )
        .join(""),
    T = lblOn
      ? m.lamps
          .map(
            (l) =>
              `<text class="lt" data-o="${l.o}" data-lc="${l.c}" x="${l.x + ((l.sd ? l.sd == "l" : l.x > 130) ? -1 : 1) * (l.r + 3)}" y="${l.y + 3}" text-anchor="${(l.sd ? l.sd == "l" : l.x > 130) ? "end" : "start"}">${esc(l.lb || l.o)}</text>`,
          )
          .join("") +
        m.inps
          .map((i, ix) => {
            const x = i.x ?? 20 + ix * 30,
              y = i.y ?? 196,
              r = i.r ?? 7,
              Ls = i.sd ? i.sd == "l" : x > 130;
            return `<text class="lt" data-i="${i.k}" x="${x + (Ls ? -1 : 1) * (r + 3)}" y="${y + 3}" text-anchor="${Ls ? "end" : "start"}">${esc(i.k)}</text>`;
          })
          .join("")
      : "";
  $("#mimic").innerHTML =
    `<svg viewBox="0 0 260 210" role="img" aria-label="${esc(m.name)} mimic"${cm ? ' class="cm"' : ""}>${bgOf(S.m)}${m.img ? `<image href="${m.img}" width="260" height="210" preserveAspectRatio="xMidYMid slice"/>` : ""}${L}${T}</svg>`;
  $("#mimic")
    .querySelectorAll("text.lt")
    .forEach((t) => {
      const b = t.getBBox(),
        r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      r.setAttribute("class", t.dataset.i ? "lb in" : "lb");
      if (t.dataset.o) r.setAttribute("data-o", t.dataset.o);
      if (t.dataset.i) r.setAttribute("data-i", t.dataset.i);
      r.setAttribute("x", b.x - 3.5);
      r.setAttribute("y", b.y - 2);
      r.setAttribute("width", b.width + 7);
      r.setAttribute("height", b.height + 4);
      r.setAttribute("rx", t.dataset.i ? (b.height + 4) / 2 : 2);
      if (t.dataset.lc) r.style.stroke = t.dataset.lc;
      t.before(r);
    });
  paint();
  fitAside();
}
function mimicSetup() {
  $("#mm").value = S.m;
  if ($("#mm").selectedOptions[0]) $("#mm").selectedOptions[0].textContent = S.mm.name;
  $("#mt").textContent = S.mm.name;
  mimicDraw();
  S.mm.inps.forEach((i) => {
    if (i.an && typeof inp[i.k] != "number") inp[i.k] = i.v;
  });
  $("#ins").innerHTML = S.mm.inps
    .filter((i) => !i.auto)
    .map((i) =>
      i.an
        ? `<label class="anl">${esc(i.l)}<input type="range" data-an="${esc(i.k)}" min="${i.min}" max="${i.max}" step="${i.max - i.min > 20 ? 1 : 0.1}" value="${inp[i.k]}" aria-label="${esc(i.l)}"><b data-rv="${esc(i.k)}"></b></label>`
        : `<button data-in="${esc(i.k)}">${esc(i.l)}</button>`,
    )
    .join("");
  document.querySelectorAll("#ins [data-an]").forEach(
    (r) =>
      (r.oninput = () => {
        inp[r.dataset.an] = +r.value;
        paint();
      }),
  );
  {
    const dd = D[S.m];
    if (dd && dd.init) dd.init();
  }
  document.querySelectorAll("[data-in]").forEach(
    (b) =>
      (b.onclick = () => {
        const k = b.dataset.in;
        inp[k] = M().mom.includes(k) ? true : !inp[k];
        paint();
      }),
  );
  paint();
  chRender();
}
function horn() {}
$("#lbl").onchange = (e) => {
  lblOn = e.target.checked;
  $("#lgd").classList.toggle("on", lblOn);
  mimicDraw();
};
let fl = false,
  fd = null,
  rd = null,
  gd = false;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
function popToggle() {
  const b = $("#mbox");
  if (!fl) {
    const r = b.getBoundingClientRect();
    b.style.left = cl(r.left, 8, innerWidth - 260) + "px";
    b.style.top = cl(r.top, 8, innerHeight - 120) + "px";
    b.style.setProperty("--fw", cl(r.width, 240, innerWidth - 16) + "px");
  } else {
    b.style.left = b.style.top = "";
    b.style.removeProperty("--fw");
  }
  fl = !fl;
  b.classList.toggle("float", fl);
  $("#rz").hidden = !fl;
  $("#rzl").hidden = !fl;
  $("#pop").textContent = fl ? "Dock" : "Pop out";
  mimicDraw();
  layoutAside();
}
$("#pop").onclick = popToggle;
$("#mbox").addEventListener("pointerdown", (ev) => {
  if (!fl) return;
  const b = $("#mbox");
  if (ev.target.closest("#rz")) {
    rd = { x: ev.clientX, w: b.offsetWidth };
    ev.preventDefault();
  } else if (ev.target.closest("#rzl")) {
    rl = { x: ev.clientX, w: b.offsetWidth, l: b.offsetLeft };
    ev.preventDefault();
  } else if (ev.target.closest(".mh") && !ev.target.closest("button")) {
    const r = b.getBoundingClientRect();
    fd = { dx: ev.clientX - r.left, dy: ev.clientY - r.top };
    ev.preventDefault();
  }
});
$("#gut").addEventListener("pointerdown", (ev) => {
  gd = true;
  ev.preventDefault();
});
$("#gut").addEventListener("keydown", (ev) => {
  if (ev.key == "ArrowLeft" || ev.key == "ArrowRight") {
    $("main").style.setProperty(
      "--aw",
      cl(
        $("aside").offsetWidth + (ev.key == "ArrowLeft" ? 20 : -20),
        240,
        Math.min(760, innerWidth * 0.7),
      ) + "px",
    );
    ev.preventDefault();
  }
});
addEventListener("pointermove", (ev) => {
  const b = $("#mbox");
  if (fd) {
    b.style.left = cl(ev.clientX - fd.dx, 0, innerWidth - 80) + "px";
    b.style.top = cl(ev.clientY - fd.dy, 0, innerHeight - 40) + "px";
  }
  if (rd)
    b.style.setProperty(
      "--fw",
      cl(rd.w + ev.clientX - rd.x, 240, innerWidth - b.offsetLeft - 4) + "px",
    );
  if (rl) {
    const w = cl(rl.w - (ev.clientX - rl.x), 240, rl.l + rl.w);
    b.style.setProperty("--fw", w + "px");
    b.style.left = rl.l + rl.w - w + "px";
  }
  if (gd)
    $("main").style.setProperty(
      "--aw",
      cl(innerWidth - 12 - ev.clientX - 5, 240, Math.min(760, innerWidth * 0.7)) + "px",
    );
});
let rl = null;
addEventListener("pointerup", () => {
  fd = rd = rl = null;
  gd = false;
});
$("#mimic").addEventListener("pointerdown", (ev) => {
  const q = ev.target.closest("circle[data-i]");
  if (q && !S.mm.inps.some((i) => i.k == q.dataset.i && (i.an || i.auto))) {
    const k = q.dataset.i;
    inp[k] = M().mom.includes(k) ? true : !inp[k];
    paint();
  }
});
let ss = null,
  sdrag = null,
  di = null;
const col = (c, d) => (/^#[0-9a-fA-F]{3,8}$/.test(c || "") ? c : d),
  num = (v, d) => (v !== "" && v != null && isFinite(+v) ? +v : d),
  nm = (v) =>
    String(v || "")
      .replace(/\W/g, "")
      .slice(0, 24);
function cleanMM(mm, base) {
  const f = mmOf(base);
  if (!mm || typeof mm != "object") return f;
  return {
    ver: num(mm.ver, 0),
    name: String(mm.name || f.name).slice(0, 60),
    lamps: (Array.isArray(mm.lamps) ? mm.lamps : f.lamps)
      .filter((l) => l && nm(l.o))
      .slice(0, 60)
      .map((l) => ({
        o: nm(l.o),
        x: num(l.x, 130),
        y: num(l.y, 100),
        r: cl(num(l.r, 9), 2, 30),
        c: col(l.c, "#30c46b"),
        lb: String(l.lb || "").slice(0, 40),
        ic: ICN[l.ic] ? l.ic : "",
        sd: l.sd == "l" || l.sd == "r" ? l.sd : "",
      })),
    inps: (Array.isArray(mm.inps) ? mm.inps : f.inps)
      .filter((i) => i && nm(i.k))
      .slice(0, 30)
      .map((i) => ({
        k: nm(i.k),
        l: String(i.l || i.k).slice(0, 40),
        mom: !!i.mom,
        ...(i.x != null ? { x: num(i.x, 20), y: num(i.y, 196), r: cl(num(i.r, 7), 2, 30) } : {}),
        ...(i.bg ? { bg: 1 } : {}),
        ...(i.sd == "l" || i.sd == "r" ? { sd: i.sd } : {}),
        ...(i.auto ? { auto: 1 } : {}),
        ...(i.an
          ? (() => {
              const mn = num(i.min, 0),
                mx = Math.max(mn + 1, num(i.max, 100));
              return {
                an: 1,
                min: mn,
                max: mx,
                v: cl(num(i.v, mn), mn, mx),
                u: String(i.u || "").slice(0, 6),
              };
            })()
          : {}),
      })),
    latch: Object.fromEntries(
      Object.entries(mm.latch && typeof mm.latch == "object" ? mm.latch : {})
        .map(([a, b]) => [nm(a), nm(b)])
        .filter(([a, b]) => a && b),
    ),
    sh: [],
    img:
      typeof mm.img == "string" &&
      /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(mm.img)
        ? mm.img
        : "",
  };
}
const DLP = Promise.resolve(null);
function paint() {
  horn();
  const AN = new Set(S.mm.inps.filter((i) => i.an).map((i) => i.k));
  document
    .querySelectorAll("#mimic [data-o]")
    .forEach((e) => e.classList.toggle("on", !!out[e.dataset.o]));
  document.querySelectorAll("#mimic [data-i],#ins [data-in]").forEach((e) => {
    const k = e.dataset.i || e.dataset.in;
    e.classList.toggle("on", !AN.has(k) && !!inp[k]);
  });
  document
    .querySelectorAll(
      "#mimic [data-lv],#mimic [data-op],#mimic [data-rd],#ins [data-an],#ins [data-rv]",
    )
    .forEach((e) => {
      const k = e.dataset.lv || e.dataset.op || e.dataset.rd || e.dataset.an || e.dataset.rv,
        i = S.mm.inps.find((q) => q.k == k);
      if (!i || !i.an) return;
      const v = +(inp[k] ?? i.v),
        f = Math.max(0, Math.min(1, (v - i.min) / (i.max - i.min || 1)));
      if (e.dataset.lv) {
        const b = +e.dataset.b,
          t = +e.dataset.t;
        e.setAttribute("y", b - (b - t) * f);
        e.setAttribute("height", (b - t) * f);
      } else if (e.dataset.op) e.setAttribute("opacity", f);
      else if (e.dataset.an) {
        if (document.activeElement !== e) e.value = v;
      } else e.textContent = Math.round(v) + (i.u || "");
    });
  document.querySelectorAll("#mimic [data-ex]").forEach((e) => {
    let v = 0;
    try {
      v = ev(e.dataset.ex);
    } catch (x) {}
    e.classList.toggle("on", !!v);
  });
  const dp = D[S.m] && D[S.m].paint;
  if (dp)
    try {
      dp();
    } catch (x) {}
}
function setOut(k, v) {
  out[k] = v;
  const l = M().latch[k];
  if (v && l) inp[l] = false;
  paint();
}
/* engine */
const spd = () => +$("#spd").value;
function halt(m) {
  clearTimeout(run && run.timer);
  run = null;
  st(m || "");
  draw();
}
function stepOnce(force) {
  const C = chartOf(run.ch),
    n = C.n.find((x) => x.id == run.cur);
  if (!n) return halt("A block is missing.");
  if (n.t == "wait") {
    if (!run.until) {
      try {
        doCalc(n);
      } catch (er) {
        return halt(er.message);
      }
      run.until = Date.now() + (n.s * 1000) / spd();
    }
    if (!force && Date.now() < run.until) return;
    run.until = 0;
  } else if (n.t == "out") n.o.forEach((x) => setOut(x.a, x.v));
  else if (n.t == "end") {
    if (!run.stack.length) return halt("Finished.");
    const fr = run.stack.pop();
    run.ch = fr.ch;
    const r = chartOf(fr.ch).e.find((e) => e.f == fr.ret && e.p == "next");
    if (!r) return halt("Stopped: no arrow leaves the subprogram block.");
    run.cur = r.t;
    view();
    draw();
    return;
  } else if (n.t == "sub") {
    const c = chartOf(n.c),
      s0 = c && c.st;
    if (!s0) return halt("Subprogram “" + n.c + "” needs a Start block.");
    if (run.stack.length > 20) return halt("Too many subprograms inside each other.");
    run.stack.push({ ch: run.ch, ret: n.id });
    run.ch = n.c;
    run.cur = s0.id;
    view();
    draw();
    return;
  }
  let tv = 0;
  if (n.t == "dec") {
    try {
      tv =
        n.m == "c" ? ev(n.q || "0") : n.m == "k" ? ev(kq(n)) : (inp[n.i] ? 1 : 0) ^ (n.off ? 1 : 0);
    } catch (er) {
      return halt(er.message);
    }
  }
  const p = n.t == "dec" ? (tv ? "yes" : "no") : "next",
    e = C.e.find((e) => e.f == n.id && e.p == p);
  if (!e)
    return halt(
      "Stopped: no arrow leaves “" + label(n) + "”" + (n.t == "dec" ? " (" + p + ")" : "") + ".",
    );
  run.cur = e.t;
  draw();
}
function start() {
  const s = S.n.find((n) => n.t == "start" && !n.nm);
  if (!s) return st("Add a Start block first.");
  halt();
  out = {};
  paint();
  vals = {};
  S.vars.forEach((v) => (vals[v.k] = v.v));
  run = { cur: s.id, ch: "Main", stack: [], until: 0 };
  varLive();
  st("Running…");
  draw();
}
function loop() {
  if (!run) return;
  stepOnce();
  if (run) run.timer = setTimeout(loop, 260 / spd());
}
$("#run").onclick = () => {
  start();
  if (run) loop();
};
$("#step").onclick = () => {
  if (!run) {
    start();
    return;
  }
  clearTimeout(run.timer);
  stepOnce(true);
};
$("#stop").onclick = () => {
  halt("Stopped.");
  out = {};
  paint();
};
/* python */
/* save link */
const encObj = () =>
  GC
    ? {
        md: "g",
        n: S.n,
        e: S.e,
        act: S.act,
        cs: S.cs,
        code: $("#code").value,
        ...(Object.keys(FILES).length ? { files: FILES } : {}),
      }
    : { m: S.m, n: S.n, e: S.e, act: S.act, cs: S.cs, vars: S.vars };
const enc = () =>
  btoa(unescape(encodeURIComponent(JSON.stringify(encObj()))))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
/* short links: deflate the JSON (old uncompressed links still open) */
const ZC = {};
async function zEnc(o) {
  const j = JSON.stringify(o);
  if (!window.CompressionStream)
    return btoa(unescape(encodeURIComponent(j)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  const st_ = new Blob([j]).stream().pipeThrough(new CompressionStream("deflate-raw")),
    b = new Uint8Array(await new Response(st_).arrayBuffer());
  let bin = "";
  for (let i = 0; i < b.length; i += 8192)
    bin += String.fromCharCode.apply(null, b.subarray(i, i + 8192));
  return "z" + btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function zDec(h) {
  let t = h.slice(1).replace(/-/g, "+").replace(/_/g, "/");
  while (t.length % 4) t += "=";
  const bin = atob(t),
    b = Uint8Array.from(bin, (c) => c.charCodeAt(0)),
    st_ = new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return JSON.parse(await new Response(st_).text());
}
function dec(h) {
  if (ZC[h]) return ZC[h];
  if (h[0] == "z") throw Error("compressed");
  h = h.replace(/-/g, "+").replace(/_/g, "/");
  while (h.length % 4) h += "=";
  return JSON.parse(decodeURIComponent(escape(atob(h))));
}
const MIG = {
  cross: {
    CarRed: "RedLight",
    CarAmber: "AmberLight",
    CarGreen: "GreenLight",
    PedRed: "RedMan",
    PedGreen: "GreenMan",
    Button: "CrossButton",
  },
  light: { Night: "NightSensor" },
  green: { Temp: "Temperature", Moisture: "SoilMoisture" },
  carpark: {
    CarWaiting: "CarSensor",
    Ticket: "TicketButton",
    Full: "FullSensor",
    Barrier: "BarrierUp",
  },
  doors: {
    Doors: "DoorMotor",
    Warning: "WarningLight",
    PersonOutside: "OutsideSensor",
    PersonInside: "InsideSensor",
  },
  alarm: {
    Alarm: "Siren",
    Light: "Lights",
    SetLED: "ArmedLight",
    Set: "AlarmSet",
    DoorOpen: "DoorSensor",
    Motion: "MotionSensor",
  },
  wash: {
    Lock: "DoorLock",
    Water: "WaterValve",
    Motor: "DrumMotor",
    Pump: "DrainPump",
    Start: "StartButton",
    DoorShut: "DoorClosed",
    Temp: "Temperature",
  },
  lift: {
    Up: "MotorUp",
    Down: "MotorDown",
    Door: "Doors",
    Call0: "CallG",
    At0: "LiftAtG",
    At1: "LiftAt1",
    At2: "LiftAt2",
  },
};
function migNames(S) {
  const mp = MIG[S.m];
  if (!mp) return;
  const r = (v) => mp[v] || v,
    rx = new RegExp("\\b(" + Object.keys(mp).join("|") + ")\\b", "g"),
    m = S.mm;
  if (!m.lamps.some((l) => mp[l.o]) && !m.inps.some((i) => mp[i.k])) return;
  m.lamps.forEach((l) => (l.o = r(l.o)));
  m.inps.forEach((i) => (i.k = r(i.k)));
  m.latch = Object.fromEntries(Object.entries(m.latch).map(([a, b]) => [r(a), r(b)]));
  [S, ...Object.values(S.cs || {})].forEach((C) =>
    (C.n || []).forEach((n) => {
      if (n.t == "out" && n.o) n.o.forEach((x) => (x.a = r(x.a)));
      if (n.t == "dec") {
        if (n.i) n.i = r(n.i);
        if (n.cv) n.cv = r(n.cv);
        if (n.q) n.q = n.q.replace(rx, (v) => mp[v]);
      }
    }),
  );
  const f = mmOf(S.m);
  f.lamps.forEach((q) => {
    if (!m.lamps.some((z) => z.o == q.o)) m.lamps.push({ ...q });
  });
  f.inps.forEach((q) => {
    if (!m.inps.some((z) => z.k == q.k)) m.inps.push({ ...q });
  });
  Object.assign(m.latch, f.latch);
}
function loadCode(h, auto) {
  if (h[0] == "z" && !ZC[h]) {
    if (!window.DecompressionStream) {
      st("This browser is too old to open that link.");
      return false;
    }
    zDec(h)
      .then((o) => {
        ZC[h] = o;
        if (loadCode(h, auto)) {
          document.body.classList.remove("home");
          histReset();
          st(o && o.task ? $("#st").textContent : "Flowchart opened.");
        }
      })
      .catch(() => st("That link couldn’t be opened."));
    return true;
  }
  try {
    const o = dec(h);
    if (o && o.md == "g" && Array.isArray(o.n)) {
      gLoad(o);
      return true;
    }
    if (GC) setMode(false);
    if (!o || !Array.isArray(o.n) || !Array.isArray(o.e)) throw 0;
    S = { m: D[o.m] ? o.m : "cross", n: o.n, e: o.e };
    S.mm = cleanMM(o.mm, S.m);
    S.cs = o.cs && typeof o.cs == "object" ? o.cs : {};
    S.act = o.act || "Main";
    S.vars = Array.isArray(o.vars) ? o.vars : [];
    try {
      migNames(S);
    } catch (e) {}
    delete S.cs[S.act];
    if (S.m == "light" && !(S.mm.ver >= 3) && !S.mm.lamps.some((l) => l.o == "Foghorn")) {
      S.mm.lamps.forEach((l) => {
        if (l.o == "Motor") l.o = "Foghorn";
      });
      [S, ...Object.values(S.cs)].forEach((C) =>
        C.n.forEach((n) => {
          if (n.t == "out" && n.o)
            n.o.forEach((x) => {
              if (x.a == "Motor") x.a = "Foghorn";
            });
        }),
      );
    }
    if (!(S.mm.ver >= 3) && S.m != "blank") {
      const f = mmOf(S.m);
      S.mm.lamps.forEach((l) => {
        const q = f.lamps.find((z) => z.o == l.o);
        if (q) Object.assign(l, { x: q.x, y: q.y, r: q.r, ic: q.ic, sd: q.sd });
      });
      f.lamps.forEach((q) => {
        if (!S.mm.lamps.some((z) => z.o == q.o)) S.mm.lamps.push({ ...q });
      });
      S.mm.inps.forEach((i) => {
        const q = f.inps.find((z) => z.k == i.k);
        if (q) Object.assign(i, { x: q.x, y: q.y, r: q.r, bg: q.bg });
      });
      S.mm.ver = 3;
    }
    S.mm.lamps.forEach((l) => {
      if (l.ic == null) l.ic = "";
    });
    S.mm.inps.forEach((i) => {
      if (i.x == null) {
        const b = mmOf(S.m).inps.find((q) => q.k == i.k);
        if (b) Object.assign(i, { x: b.x, y: b.y, r: b.r, bg: b.bg });
      }
    });
    S.n.forEach((n) => {
      n.x = Math.round(n.x / 10) * 10;
      n.y = Math.round(n.y / 10) * 10;
      if (n.t == "out" && !n.o) n.o = [{ a: n.a, v: n.v }];
    });
    $("#mm").value = S.m;
    reset();
    if (o.task && !auto) taskApply(o.task);
    return true;
  } catch (e) {
    st("That link couldn’t be opened.");
    return false;
  }
}
function reset() {
  $("#chk").hidden = true;
  chkBad = new Set();
  mergeCS(S);
  setTimeout(histReset, 0);
  halt();
  out = {};
  inp = {};
  sel = null;
  sl = null;
  ms = new Set();
  box = null;
  pend = null;
  mimicSetup();
  vals = {};
  varsUI();
  draw();
  insp();
  tabs();
}
$("#save").onclick = async () => {
  const c = await zEnc(encObj());
  dirty = false;
  try {
    history.replaceState(null, "", "#" + c);
  } catch (e) {
    try {
      location.hash = c;
    } catch (e2) {}
  }
  const base = location.href.split("#")[0];
  $("#lk").value = base + "#" + c;
  $("#sv").hidden = false;
  $("#lk").select();
};
$("#cp").onclick = () =>
  navigator.clipboard.writeText($("#lk").value).then(
    () => st("Link copied. Anyone with it can open your flowchart."),
    () => {
      $("#lk").select();
      st("Press Ctrl+C (or Cmd+C) to copy the link.");
    },
  );
$("#lb").onclick = () => {
  const v = $("#ld").value.trim(),
    i = v.indexOf("#"),
    c = i >= 0 ? v.slice(i + 1) : v;
  if (c && loadCode(c)) {
    st("Flowchart opened.");
    $("#sv").hidden = true;
  }
};
addEventListener("hashchange", () => {
  const h = location.hash.slice(1);
  if (h.length > 20) loadCode(h);
});

addEventListener("pointercancel", () => {
  tpan = null;
  if (box || drag) {
    box = null;
    drag = null;
    draw();
  }
});
/* touch: one finger on empty canvas scrolls, two fingers pinch to zoom */
let tpan = null;
const tps = new Map();
let pinch = null;
$("#cv").addEventListener(
  "pointerdown",
  (e) => {
    if (e.pointerType != "touch") return;
    tps.set(e.pointerId, [e.clientX, e.clientY]);
    if (tps.size == 2) {
      const [a, b] = [...tps.values()];
      pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z: Z };
      tpan = null;
      drag = null;
      box = null;
    }
  },
  true,
);
addEventListener("pointermove", (e) => {
  if (e.pointerType != "touch") return;
  if (tps.has(e.pointerId)) tps.set(e.pointerId, [e.clientX, e.clientY]);
  const cv = $("#cv");
  if (pinch && tps.size >= 2) {
    const [a, b] = [...tps.values()],
      r = cv.getBoundingClientRect();
    setZoom(
      (pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1])) / pinch.d,
      (a[0] + b[0]) / 2 - r.left,
      (a[1] + b[1]) / 2 - r.top,
    );
    return;
  }
  if (tpan && e.pointerId == tpan.id) {
    cv.scrollLeft = tpan.l - (e.clientX - tpan.x);
    cv.scrollTop = tpan.t - (e.clientY - tpan.y);
  }
});
["pointerup", "pointercancel"].forEach((t) =>
  addEventListener(t, (e) => {
    if (e.pointerType != "touch") return;
    tps.delete(e.pointerId);
    if (tps.size < 2) pinch = null;
    if (tpan && tpan.id == e.pointerId) tpan = null;
  }),
);

/* ---- automatic challenge checking: run the flowchart in "virtual time" ---- */
function vrun(evts, dur, opt) {
  opt = opt || {};
  const d = D[S.m],
    sv = { out, inp, vals, simT, pos: d && d.pos, uns: d && d.unsafe },
    BLK = 0.26;
  evts = (evts || []).slice().sort((a, b) => a[0] - b[0]);
  out = {};
  inp = {};
  vals = {};
  simT = {};
  S.vars.forEach((v) => (vals[v.k] = v.v));
  S.mm.inps.forEach((i) => {
    if (i.an) inp[i.k] = i.v;
  });
  if (d && d.init) d.init();
  const tr = [],
    snap = () =>
      tr.push({
        t: Math.round(t * 1000) / 1000,
        o: { ...out },
        i: { ...inp },
        p: d && d.pos !== undefined ? d.pos : 0,
        u: !!(d && d.unsafe),
      });
  let t = 0,
    ei = 0,
    nsim = 0.25,
    err = null,
    ended = false,
    stack = [],
    ch = "Main",
    cur = null,
    steps = 0;
  const apply = () => {
    while (ei < evts.length && evts[ei][0] <= t + 1e-9) {
      Object.assign(inp, evts[ei][1]);
      ei++;
    }
  };
  const adv = (dt) => {
    const end = t + dt;
    while (t < end - 1e-9) {
      const nx = Math.min(end, nsim, ei < evts.length ? Math.max(t, evts[ei][0]) : Infinity);
      t = nx;
      apply();
      if (t >= nsim - 1e-9) {
        if (d && d.sim && !ended) {
          try {
            const keep = opt.nosim ? Object.fromEntries(opt.nosim.map((k) => [k, inp[k]])) : null;
            d.sim(0.25, 0.25);
            if (keep) Object.assign(inp, keep);
          } catch (e) {}
        }
        nsim += 0.25;
      }
      snap();
    }
  };
  const setO = (k, v) => {
    out[k] = v;
    const l = M().latch[k];
    if (v && l) inp[l] = false;
  };
  try {
    const s0 = chartOf("Main");
    if (!s0) throw Error("There is no Start block.");
    cur = s0.st.id;
    apply();
    snap();
    while (t < dur && steps < 20000) {
      steps++;
      const n = byId(cur);
      if (!n) throw Error("A block is missing.");
      let p = "next";
      if (n.t == "wait") {
        doCalc(n);
        adv(Math.max(0, +n.s || 0));
      } else if (n.t == "out") {
        (n.o || []).forEach((x) => setO(x.a, x.v));
        snap();
      } else if (n.t == "end") {
        if (!stack.length) {
          ended = true;
          adv(Math.max(0, dur - t));
          break;
        }
        const fr = stack.pop();
        ch = fr.ch;
        const r = S.e.find((e) => e.f == fr.ret && e.p == "next");
        if (!r) throw Error("No arrow leaves the subprogram block.");
        cur = r.t;
        adv(BLK);
        continue;
      } else if (n.t == "sub") {
        const c = chartOf(n.c);
        if (!c) throw Error("There’s no subprogram called “" + n.c + "”.");
        if (stack.length > 20) throw Error("Too many subprograms inside each other.");
        stack.push({ ch, ret: n.id });
        ch = n.c;
        cur = c.st.id;
        adv(BLK);
        continue;
      } else if (n.t == "dec") {
        const tv =
          n.m == "c"
            ? ev(n.q || "0")
            : n.m == "k"
              ? ev(kq(n))
              : (inp[n.i] ? 1 : 0) ^ (n.off ? 1 : 0);
        p = tv ? "yes" : "no";
      }
      const e = S.e.find((e) => e.f == n.id && e.p == p);
      if (!e)
        throw Error(
          "No arrow leaves “" + label(n) + "”" + (n.t == "dec" ? " (" + p + ")" : "") + ".",
        );
      cur = e.t;
      adv(BLK);
    }
  } catch (x) {
    err = x.message || String(x);
  }
  const R = {
    tr,
    err,
    ended,
    at: (tt) => {
      let r = tr[0];
      for (const s of tr) {
        if (s.t <= tt + 1e-9) r = s;
        else break;
      }
      return r;
    },
    on: (k, tt) => !!R.at(tt).o[k],
    inp: (k, tt) => R.at(tt).i[k],
    span: (k, a, b, v) => {
      v = v === undefined ? true : v;
      return (
        tr.filter((s) => s.t >= a && s.t <= b).every((s) => !!s.o[k] === v) && !!R.at(a).o[k] === v
      );
    },
    dur: (k, a, b) => {
      let x = 0;
      for (let j = 0; j < tr.length; j++) {
        const s = tr[j],
          nt = j + 1 < tr.length ? tr[j + 1].t : b;
        const lo = Math.max(a, s.t),
          hi = Math.min(b, nt);
        if (hi > lo && s.o[k]) x += hi - lo;
      }
      return x;
    },
    rises: (k, a, b) => {
      let c = 0,
        pv = !!R.at(a).o[k];
      for (const s of tr) {
        if (s.t <= a || s.t > b) continue;
        const v = !!s.o[k];
        if (v && !pv) c++;
        pv = v;
      }
      return c;
    },
    first: (k, a, b, v) => {
      v = v === undefined ? true : v;
      if (!!R.at(a).o[k] === v) return a;
      for (const s of tr) {
        if (s.t > a && s.t <= b && !!s.o[k] === v) return s.t;
      }
      return null;
    },
    firstI: (k, a, b) => {
      for (const s of tr) {
        if (s.t >= a && s.t <= b && s.i[k]) return s.t;
      }
      return null;
    },
    periods: (k, a, b) => {
      const r = [];
      let st = null;
      for (let j = 0; j < tr.length; j++) {
        const s = tr[j];
        if (s.t < a || s.t > b) continue;
        const v = !!s.o[k];
        if (v && st === null) st = s.t;
        if (!v && st !== null) {
          r.push(s.t - st);
          st = null;
        }
      }
      return r;
    },
    ever: (f, a, b) => tr.some((s) => s.t >= a && s.t <= b && f(s)),
  };
  out = sv.out;
  inp = sv.inp;
  vals = sv.vals;
  simT = sv.simT;
  if (d && "pos" in d) d.pos = sv.pos;
  if (d && "unsafe" in d) d.unsafe = sv.uns;
  return R;
}
const usesSub = (nm) =>
  chartList().some((c) => c.name == nm) && S.n.some((n) => n.t == "sub" && n.c == nm);
const subIn = (outer, inner) => {
  const c = chartList().find((c) => c.name == outer);
  return !!c && compOf(c.st.id).some((n) => n.t == "sub" && n.c == inner);
};
const cOK = () => ({ ok: true }),
  cNO = (m) => ({ ok: false, m });
const cNeed = (...a) => {
  for (const [c, m] of a) if (!c) return cNO(m);
  return cOK();
};
const errOr = (R, f) => (R.err ? cNO("Your flowchart stopped: " + R.err) : f());
const fastEnough = (R, k, a, b, max) => {
  const f = R.first(k, a, b);
  return f !== null && f - a <= max;
};
const CHK = {
  light: [
    () => {
      const R = vrun([], 4);
      return errOr(R, () =>
        cNeed(
          [R.on("Lamp", 2), "The Lamp isn’t switched ON."],
          [R.ended, "Add an End block after switching the Lamp ON."],
        ),
      );
    },
    () => {
      const R = vrun([[0, { NightSensor: true }]], 12);
      return errOr(R, () => {
        const p = R.periods("Lamp", 0, 12);
        return cNeed(
          [R.rises("Lamp", 0, 12) >= 4, "The lamp should keep flashing on and off."],
          [
            p.length && p.every((x) => x > 0.7 && x < 1.6),
            "Each flash should last about 1 second.",
          ],
          [!R.ended, "The flashing should go on forever, with no End block."],
        );
      });
    },
    () => {
      const R = vrun(
        [
          [6, { NightSensor: true }],
          [16, { NightSensor: false }],
        ],
        24,
      );
      return errOr(R, () =>
        cNeed(
          [R.dur("Lamp", 0, 6) < 0.3, "The lamp should stay off during the day."],
          [R.rises("Lamp", 6, 16) >= 3, "The lamp should flash when NightSensor is ON."],
          [R.dur("Lamp", 18.5, 24) < 0.3, "The lamp should stop flashing when day comes."],
        ),
      );
    },
    () => {
      const R = vrun([[0, { NightSensor: true }]], 30);
      return errOr(R, () => {
        const f = R.first("Foghorn", 0, 30);
        const p = R.periods("Foghorn", 0, 30);
        return cNeed(
          [f !== null, "The Foghorn never comes on."],
          [
            f === null ||
              R.rises("Lamp", 0, f) == 3 ||
              (R.on("Lamp", 0) && R.rises("Lamp", 0, f) == 2),
            "There should be 3 flashes before the foghorn.",
          ],
          [
            p.length && p.every((x) => x > 1.6 && x < 2.8),
            "The foghorn should sound for about 2 seconds.",
          ],
          [R.rises("Foghorn", 0, 30) >= 2, "The pattern should repeat."],
        );
      });
    },
    () => {
      const R = vrun([[0, { NightSensor: true }]], 30);
      return errOr(R, () => {
        const p = R.periods("Lamp", 0, 30);
        let gap = 0,
          last = null;
        R.tr.forEach((s) => {
          if (s.o.Lamp) {
            if (last !== null) gap = Math.max(gap, s.t - last);
            last = null;
          } else if (last === null) last = s.t;
        });
        return cNeed(
          [
            p.filter((x) => x < 1.1).length >= 4,
            "Make quick flashes (shorter than the normal 1 second flash).",
          ],
          [gap >= 2.5, "Leave a gap of about 3 seconds between groups of flashes."],
          [R.rises("Foghorn", 0, 30) >= 1, "Sound the Foghorn as part of the pattern."],
        );
      });
    },
  ],
  cross: [
    () => {
      const R = vrun([], 3);
      return errOr(R, () =>
        cNeed(
          [R.on("GreenLight", 2), "The cars should see a green light."],
          [R.on("RedMan", 2), "The people should see the red man."],
        ),
      );
    },
    () => {
      const R = vrun(
        [
          [1, { CrossButton: true }],
          [20, { CrossButton: true }],
        ],
        30,
      );
      return errOr(R, () => {
        const ta = R.first("AmberLight", 0, 30),
          tr_ = ta === null ? null : R.first("RedLight", ta, 30),
          tg = tr_ === null ? null : R.first("GreenLight", tr_, 30);
        return cNeed(
          [ta !== null && R.ever((s) => s.o.GreenLight, 0, ta), "Go from green to amber."],
          [tr_ !== null, "After amber, show red."],
          [tg !== null, "After red, go back to green."],
          [R.dur("AmberLight", 0, 30) >= 1.4, "Wait about 2 seconds on each colour."],
        );
      });
    },
    () => {
      const R = vrun([[8, { CrossButton: true }]], 16);
      return errOr(R, () =>
        cNeed(
          [R.span("GreenLight", 1, 8), "Keep the cars on green until the button is pressed."],
          [R.dur("AmberLight", 0, 8) == 0, "Don’t change the lights before the button is pressed."],
          [
            fastEnough(R, "AmberLight", 8, 16, 4),
            "When the button is pressed, the lights should change.",
          ],
        ),
      );
    },
    () => {
      const R = vrun([[3, { CrossButton: true }]], 30);
      return errOr(R, () => {
        const gm = R.first("GreenMan", 3, 30),
          bad = R.ever((s) => s.o.GreenMan && (s.o.GreenLight || s.o.AmberLight), 0, 30),
          ra = gm === null ? false : R.ever((s) => s.o.RedLight && s.o.AmberLight, gm, 30),
          p = R.periods("GreenMan", 0, 30);
        return cNeed(
          [gm !== null, "Show the green man after the cars stop."],
          [!bad, "Danger! The green man must only show when the cars are on red."],
          [p.length && Math.max(...p) >= 4, "Show the green man for about 5 seconds."],
          [gm === null || R.first("RedMan", gm, 30) !== null, "Bring the red man back afterwards."],
          [ra, "Show red and amber together before green."],
          [gm === null || R.first("GreenLight", gm, 30) !== null, "Go back to green at the end."],
        );
      });
    },
    () => {
      const R = vrun([[3, { CrossButton: true }]], 32);
      return errOr(R, () => {
        const gm = R.first("GreenMan", 3, 32);
        return cNeed(
          [gm !== null, "Show the green man after the cars stop."],
          [
            !R.ever((s) => s.o.GreenMan && (s.o.GreenLight || s.o.AmberLight), 0, 32),
            "Danger! The green man must only show when the cars are on red.",
          ],
          [
            gm !== null && R.rises("GreenMan", gm - 0.01, 32) >= 5,
            "Flash the green man on and off 4 times before the red man comes back.",
          ],
        );
      });
    },
  ],
  green: [
    () => {
      const R = vrun(
        [
          [0, { Temperature: 10, SoilMoisture: 60 }],
          [4, { Temperature: 25 }],
        ],
        7,
      );
      return errOr(R, () =>
        cNeed(
          [fastEnough(R, "Heater", 0, 4, 2), "Switch the Heater ON when it is below 18 °C."],
          [
            R.first("Heater", 4, 7, false) !== null && !R.on("Heater", 6.5),
            "Switch the Heater OFF when it is warm enough.",
          ],
        ),
      );
    },
    () => {
      const R = vrun(
        [
          [0, { Temperature: 30, SoilMoisture: 60 }],
          [4, { Temperature: 22 }],
          [8, { Temperature: 10 }],
        ],
        12,
      );
      return errOr(R, () =>
        cNeed(
          [fastEnough(R, "Fan", 0, 4, 2), "Switch the Fan ON when it is above 26 °C."],
          [!R.on("Fan", 7.5), "Switch the Fan OFF when it cools down."],
          [
            R.on("Heater", 11.5) && !R.on("Fan", 11.5),
            "When it is cold, the heater should be on and the fan off.",
          ],
        ),
      );
    },
    () => {
      const R = vrun([[0, { Temperature: 22, SoilMoisture: 20 }]], 6);
      return errOr(R, () =>
        cNeed([
          fastEnough(R, "Sprinkler", 0, 6, 3),
          "Switch the Sprinkler ON when the soil moisture is below 40%.",
        ]),
      );
    },
    () => {
      const ev_ = [];
      for (let x = 0; x < 25; x += 0.5) ev_.push([x, { SoilMoisture: 10, Temperature: 22 }]);
      const R = vrun(ev_, 25);
      return errOr(R, () => {
        const p = R.periods("Sprinkler", 0, 25);
        let gaps = [],
          last = null;
        R.tr.forEach((s) => {
          if (!s.o.Sprinkler) {
            if (last === null) last = s.t;
          } else if (last !== null) {
            if (last > 0.5) gaps.push(s.t - last);
            last = null;
          }
        });
        return cNeed(
          [p.length >= 2, "Keep watering in bursts while the soil is dry."],
          [p.every((x) => x > 2.4 && x < 3.8), "Water for about 3 seconds at a time."],
          [gaps.length && gaps.every((x) => x >= 4.4), "Wait about 5 seconds between waterings."],
        );
      });
    },
    () => {
      const ev_ = [];
      for (let x = 0; x < 20; x += 0.5) ev_.push([x, { SoilMoisture: 60, Temperature: 35 }]);
      const R = vrun(ev_, 20);
      return errOr(R, () => {
        const p = R.periods("Sprinkler", 0, 20);
        return cNeed(
          [R.dur("Fan", 0, 20) > 15, "Keep the Fan ON in a heatwave."],
          [p.length >= 1, "Water the plants as well when it is above 30 °C."],
          [p.every((x) => x > 1.4 && x < 2.9), "Water for about 2 seconds."],
        );
      });
    },
  ],
  carpark: [
    () => {
      const R = vrun([], 3);
      return errOr(R, () =>
        cNeed(
          [R.on("RedLight", 2), "Switch the RedLight ON."],
          [!R.on("BarrierUp", 2), "Keep the barrier down."],
          [!R.on("FullSign", 2), "Keep the FULL sign off."],
        ),
      );
    },
    () => {
      const R = vrun(
        [
          [3, { CarSensor: true }],
          [3.5, { TicketButton: true }],
        ],
        16,
      );
      return errOr(R, () => {
        const u = R.first("BarrierUp", 0, 16);
        return cNeed(
          [R.dur("BarrierUp", 0, 3) == 0, "Keep the barrier down until a car arrives."],
          [u !== null && u <= 6, "Lift the barrier when a car arrives."],
          [
            !R.ever((s) => s.o.BarrierUp && !s.o.GreenLight, 0, 16),
            "Show green while the barrier is up.",
          ],
          [
            u !== null && R.first("BarrierUp", u, 16, false) !== null,
            "Lower the barrier again afterwards.",
          ],
          [
            R.on("RedLight", 15.5) && !R.on("BarrierUp", 15.5),
            "Go back to red with the barrier down.",
          ],
        );
      });
    },
    () => {
      const R = vrun(
        [
          [1, { CarSensor: true }],
          [5, { TicketButton: true }],
        ],
        9,
      );
      return errOr(R, () =>
        cNeed(
          [
            R.dur("BarrierUp", 0, 5) == 0,
            "Don’t lift the barrier until the ticket button is pressed.",
          ],
          [
            fastEnough(R, "BarrierUp", 5, 9, 2.5),
            "Lift the barrier once the ticket button is pressed.",
          ],
        ),
      );
    },
    () => {
      const R = vrun(
        [
          [1, { CarSensor: true }],
          [1.5, { TicketButton: true }],
          [8, { CarSensor: false }],
        ],
        13,
        { nosim: ["CarSensor"] },
      );
      return errOr(R, () => {
        const u = R.first("BarrierUp", 1, 5);
        return cNeed(
          [u !== null, "Lift the barrier for the car."],
          [
            u !== null && R.span("BarrierUp", u + 0.3, 8),
            "Keep the barrier up while the car is still there.",
          ],
          [!R.on("BarrierUp", 12.5), "Lower the barrier about 1 second after the car has gone."],
        );
      });
    },
    () => {
      const R = vrun(
        [
          [0, { FullSensor: true }],
          [1, { CarSensor: true }],
          [1.5, { TicketButton: true }],
          [7, { FullSensor: false }],
          [7.5, { TicketButton: true }],
        ],
        13,
        { nosim: ["CarSensor"] },
      );
      return errOr(R, () =>
        cNeed(
          [
            fastEnough(R, "FullSign", 0, 7, 2),
            "Switch the FULL sign ON when the car park is full.",
          ],
          [R.dur("BarrierUp", 0, 7) == 0, "Don’t let cars in when the car park is full."],
          [!R.on("FullSign", 9.5), "Switch the FULL sign OFF when there is space."],
          [R.first("BarrierUp", 7, 13) !== null, "Let cars in again when there is space."],
        ),
      );
    },
  ],
  doors: [
    () => {
      const R = vrun([[1, { OutsideSensor: true }]], 10);
      return errOr(R, () => {
        const o = R.first("DoorMotor", 1, 10),
          p = R.periods("DoorMotor", 0, 10);
        return cNeed(
          [o !== null && o <= 3, "Open the doors when someone is outside."],
          [p.length && p[0] >= 2.4, "Keep the doors open for about 3 seconds."],
          [!R.on("DoorMotor", 9.8), "Close the doors afterwards."],
        );
      });
    },
    () => {
      const R = vrun([[1, { InsideSensor: true }]], 10);
      return errOr(R, () =>
        cNeed(
          [fastEnough(R, "DoorMotor", 1, 10, 2), "Open the doors for people inside the shop too."],
          [!R.on("DoorMotor", 9.8), "Close the doors afterwards."],
        ),
      );
    },
    () => {
      const R = vrun(
        [
          [1, { OutsideSensor: true }],
          [12, { InsideSensor: true }],
        ],
        22,
      );
      return errOr(R, () => {
        const bad = R.tr.filter((s) => !!s.o.DoorMotor !== !!s.o.WarningLight).length;
        return cNeed(
          [
            R.dur("WarningLight", 0, 22) > 1,
            "Switch the WarningLight ON while the doors are open.",
          ],
          [R.dur("DoorMotor", 0, 22) > 1, "Open the doors when someone arrives."],
          [bad <= 2, "The WarningLight should be ON exactly when the doors are open."],
        );
      });
    },
    () => {
      const R = vrun(
        [
          [1, { OutsideSensor: true }],
          [7, { OutsideSensor: false }],
        ],
        12,
        { nosim: ["OutsideSensor", "InsideSensor"] },
      );
      return errOr(R, () =>
        cNeed(
          [R.span("DoorMotor", 3, 7), "Keep the doors open while someone is still there."],
          [R.on("DoorMotor", 8.4), "Wait about 2 seconds after everyone has gone before closing."],
          [!R.on("DoorMotor", 11.8), "Close the doors once everyone has gone."],
        ),
      );
    },
    () => {
      const R = vrun(
        [
          [1, { OutsideSensor: true }],
          [7, { OutsideSensor: false }],
        ],
        12,
        { nosim: ["OutsideSensor", "InsideSensor"] },
      );
      return errOr(R, () =>
        cNeed(
          [R.span("DoorMotor", 3, 7), "Keep the doors open while someone is still there."],
          [
            R.rises("WarningLight", 2, 7.5) >= 2,
            "Flash the WarningLight every half a second while the doors are open.",
          ],
          [!R.on("DoorMotor", 11.8), "Close the doors once everyone has gone."],
        ),
      );
    },
  ],
  alarm: [
    () => {
      const R = vrun(
        [
          [1, { AlarmSet: true }],
          [5, { AlarmSet: false }],
        ],
        8,
      );
      return errOr(R, () =>
        cNeed(
          [fastEnough(R, "ArmedLight", 1, 5, 2), "Switch the ArmedLight ON when the alarm is set."],
          [!R.on("ArmedLight", 7.5), "Switch the ArmedLight OFF when the alarm is not set."],
        ),
      );
    },
    () => {
      const A = vrun([[1, { DoorSensor: true }]], 6),
        B = vrun(
          [
            [1, { AlarmSet: true }],
            [3, { DoorSensor: true }],
          ],
          18,
        );
      return errOr(A, () =>
        errOr(B, () =>
          cNeed(
            [A.dur("Siren", 0, 6) == 0, "Don’t sound the siren when the alarm isn’t set."],
            [
              B.first("Siren", 3, 18) !== null,
              "Switch the Siren ON when the door opens while the alarm is set.",
            ],
          ),
        ),
      );
    },
    () => {
      const R = vrun(
        [
          [1, { AlarmSet: true }],
          [3, { MotionSensor: true }],
        ],
        18,
      );
      return errOr(R, () =>
        cNeed(
          [R.first("Siren", 3, 18) !== null, "Switch the Siren ON when someone moves inside."],
          [R.dur("Siren", 0, 3) == 0, "Don’t sound the siren before anything happens."],
        ),
      );
    },
    () => {
      const R = vrun(
        [
          [1, { AlarmSet: true }],
          [2, { DoorSensor: true }],
          [24, { AlarmSet: false }],
        ],
        30,
      );
      return errOr(R, () => {
        const f = R.first("Siren", 2, 24);
        return cNeed(
          [f !== null, "Sound the siren when someone breaks in."],
          [f !== null && R.rises("Siren", f - 0.01, 24) >= 3, "Make the siren flash on and off."],
          [f !== null && R.on("Lights", f + 0.5), "Switch the Lights ON as well."],
          [
            R.dur("Siren", 26, 30) == 0 && !R.on("Lights", 29.5),
            "Switch everything OFF when the alarm is unset.",
          ],
        );
      });
    },
    () => {
      const A = vrun(
          [
            [1, { AlarmSet: true }],
            [2, { DoorSensor: true }],
          ],
          18,
        ),
        B = vrun(
          [
            [1, { AlarmSet: true }],
            [2, { DoorSensor: true }],
            [6, { AlarmSet: false }],
          ],
          18,
        );
      return errOr(A, () =>
        errOr(B, () =>
          cNeed(
            [A.dur("Siren", 0, 11) == 0, "Wait about 10 seconds before sounding the siren."],
            [
              A.first("Siren", 11, 18) !== null,
              "Sound the siren if the alarm is still set after the wait.",
            ],
            [B.dur("Siren", 0, 18) == 0, "Don’t sound the siren if the alarm was unset in time."],
          ),
        ),
      );
    },
  ],
  wash: [
    () => {
      const A = vrun(
          [
            [1, { StartButton: true }],
            [3, { DoorClosed: true }],
          ],
          6,
        ),
        B = vrun([[0, { DoorClosed: true }]], 4);
      return errOr(A, () =>
        errOr(B, () =>
          cNeed(
            [A.dur("DoorLock", 0, 3) == 0, "Don’t lock the door while it is open."],
            [
              A.first("DoorLock", 3, 6) !== null,
              "Lock the door when it is shut and Start has been pressed.",
            ],
            [B.dur("DoorLock", 0, 4) == 0, "Wait for the Start button before locking."],
          ),
        ),
      );
    },
    () => {
      const R = vrun(
        [
          [0, { DoorClosed: true }],
          [0.5, { StartButton: true }],
        ],
        20,
      );
      return errOr(R, () => {
        const f = R.first("WaterValve", 0, 20),
          hi = R.tr.find((s) => s.i.WaterLevel >= 80);
        return cNeed(
          [f !== null, "Switch the WaterValve ON to fill the drum."],
          [
            hi && !R.on("WaterValve", hi.t + 1.2),
            "Switch the WaterValve OFF when the water reaches 80%.",
          ],
          [!R.ever((s) => s.i.WaterLevel >= 95, 0, 20), "Don’t overfill the drum."],
        );
      });
    },
    () => {
      const R = vrun(
        [
          [0, { DoorClosed: true }],
          [0.5, { StartButton: true }],
        ],
        40,
      );
      return errOr(R, () => {
        const h = R.first("Heater", 0, 40),
          hot = R.tr.find((s) => s.i.Temperature >= 40);
        return cNeed(
          [h !== null, "Switch the Heater ON to warm the water."],
          [hot, "Heat the water to 40 °C."],
          [hot && !R.on("Heater", hot.t + 1.2), "Switch the Heater OFF at 40 °C."],
          [
            !R.ever((s) => s.o.Heater && s.o.WaterValve, 0, 40),
            "Fill the drum before you start heating.",
          ],
        );
      });
    },
    () => {
      const R = vrun(
        [
          [0, { DoorClosed: true }],
          [0.5, { StartButton: true }],
        ],
        60,
      );
      return errOr(R, () => {
        const m = R.periods("DrumMotor", 0, 60),
          pm = R.first("DrainPump", 0, 60);
        return cNeed(
          [
            m.length >= 1 && m[0] >= 4.4 && m[0] <= 6.5,
            "Spin the drum (DrumMotor) for about 5 seconds.",
          ],
          [pm !== null, "Switch the DrainPump ON to drain the water."],
          [R.at(59).i.WaterLevel <= 5, "Drain the water until it is 5% or less."],
          [
            !R.on("DrainPump", 59.5) && !R.on("DoorLock", 59.5),
            "Then switch the pump OFF and unlock the door.",
          ],
        );
      });
    },
    () => {
      const R = vrun(
        [
          [0, { DoorClosed: true }],
          [0.5, { StartButton: true }],
        ],
        100,
      );
      return errOr(R, () =>
        cNeed(
          [R.rises("WaterValve", 0, 100) >= 2, "Fill the drum a second time for the rinse."],
          [R.rises("DrumMotor", 0, 100) >= 2, "Spin a second time."],
          [R.rises("DrainPump", 0, 100) >= 2, "Drain a second time."],
          [R.rises("Heater", 0, 100) == 1, "Only heat the water once; the rinse uses cold water."],
          [!R.on("DoorLock", 99.5), "Unlock the door at the end."],
        ),
      );
    },
  ],
  lift: [
    () => {
      const R = vrun([], 6);
      return errOr(R, () => {
        const p = R.periods("Doors", 0, 6);
        return cNeed(
          [R.first("Doors", 0, 6) !== null, "Open the doors (Doors ON)."],
          [
            p.length && p[0] >= 1.5 && p[0] <= 3,
            "Keep them open for about 2 seconds, then close them.",
          ],
        );
      });
    },
    () => {
      const R = vrun([[1, { Call2: true }]], 22);
      return errOr(R, () => {
        const a = R.tr.find((s) => s.i.LiftAt2 && s.t > 1);
        return cNeed(
          [a, "Go up to floor 2 when someone calls from there."],
          [a && !R.on("MotorUp", a.t + 1.2), "Stop the motor when the lift reaches floor 2."],
          [a && R.first("Doors", a.t, a.t + 4) !== null, "Open the doors when the lift arrives."],
        );
      });
    },
    () => {
      const R = vrun(
        [
          [1, { Call2: true }],
          [20, { CallG: true }],
        ],
        42,
      );
      return errOr(R, () => {
        const a = R.tr.find((s) => s.i.LiftAtG && s.t > 20 && !s.o.MotorDown);
        return cNeed(
          [R.ever((s) => s.p > 1.5, 0, 20), "First make the lift go up to floor 2 (challenge 2)."],
          [a, "Come back down to G when someone calls from there."],
          [a && R.first("Doors", a.t, a.t + 4) !== null, "Open the doors when the lift arrives."],
        );
      });
    },
    () => {
      const R = vrun(
        [
          [1, { Call1: true }],
          [16, { Call2: true }],
          [32, { Call1: true }],
        ],
        48,
      );
      return errOr(R, () => {
        const a = R.tr.find(
            (s) => s.i.LiftAt1 && s.t > 1 && s.t < 16 && !s.o.MotorUp && !s.o.MotorDown,
          ),
          b = R.tr.find((s) => s.i.LiftAt1 && s.t > 32 && !s.o.MotorUp && !s.o.MotorDown);
        return cNeed(
          [a, "Go up from G and stop at floor 1."],
          [a && R.first("Doors", a.t, a.t + 4) !== null, "Open the doors at floor 1."],
          [b, "From floor 2, come down and stop at floor 1."],
        );
      });
    },
    () => {
      const R = vrun(
        [
          [1, { Call2: true }],
          [18, { CallG: true }],
          [36, { Call1: true }],
          [50, { Call2: true }],
          [66, { Call1: true }],
        ],
        82,
      );
      return errOr(R, () => {
        const stop = (k, a, b) => R.tr.find((s) => s.i[k] && s.t > a && s.t < b && s.o.Doors);
        return cNeed(
          [stop("LiftAt2", 1, 18), "Answer the call from floor 2."],
          [stop("LiftAtG", 18, 36), "Answer the call from G."],
          [stop("LiftAt1", 36, 50), "Answer the call from floor 1 (going up)."],
          [stop("LiftAt2", 50, 66), "Answer the call from floor 2 again."],
          [stop("LiftAt1", 66, 82), "Answer the call from floor 1 (going down)."],
          [
            !R.ever((s) => s.o.Doors && (s.o.MotorUp || s.o.MotorDown), 0, 82),
            "Danger! The lift must never move with the doors open.",
          ],
        );
      });
    },
  ],
  rail: [
    () => {
      const R = vrun([], 3);
      return errOr(R, () =>
        cNeed(
          [!R.on("BarrierDown", 2), "Keep the barrier up when no train is coming."],
          [
            !R.on("Amber", 2) && !R.on("RedLeft", 2) && !R.on("RedRight", 2),
            "Keep all the lights off when no train is coming.",
          ],
        ),
      );
    },
    () => {
      const R = vrun([[1, { SendTrain: true }]], 30);
      return errOr(R, () =>
        cNeed(
          [
            R.first("BarrierDown", 0, 30) !== null,
            "Lower the barrier when a train is on the line.",
          ],
          [
            !R.ever((s) => s.u, 0, 30),
            "Danger! The barrier must be down before the train reaches the road.",
          ],
          [!R.on("BarrierDown", 29.5), "Raise the barrier again once the train has gone."],
        ),
      );
    },
    () => {
      const R = vrun([[1, { SendTrain: true }]], 30);
      return errOr(R, () => {
        const bd = R.first("BarrierDown", 0, 30),
          a = R.first("Amber", 0, 30);
        return cNeed(
          [a !== null, "Show the Amber light first."],
          [
            bd !== null && a !== null && R.dur("Amber", a, bd) >= 2.4,
            "Keep the Amber light on for about 3 seconds before the barrier comes down.",
          ],
          [
            !R.ever((s) => s.u, 0, 30),
            "Danger! The barrier must be down before the train reaches the road.",
          ],
        );
      });
    },
    () => {
      const R = vrun([[1, { SendTrain: true }]], 30);
      return errOr(R, () => {
        const bd = R.first("BarrierDown", 0, 30) || 0,
          up = bd ? R.first("BarrierDown", bd, 30, false) || 30 : 30;
        return cNeed(
          [bd > 0, "Lower the barrier when a train is coming."],
          [
            !R.ever((s) => s.o.RedLeft && s.o.RedRight, 0, 30),
            "Flash the lights one after the other, not both at once.",
          ],
          [
            R.rises("RedLeft", bd, up) >= 4 && R.rises("RedRight", bd, up) >= 4,
            "Keep flashing RedLeft and RedRight while the barrier is down.",
          ],
          [
            !R.ever((s) => s.u, 0, 30),
            "Danger! The barrier must be down before the train reaches the road.",
          ],
        );
      });
    },
    () => {
      const R = vrun(
        [
          [1, { SendTrain: true }],
          [32, { SendTrain: true }],
        ],
        62,
      );
      return errOr(R, () =>
        cNeed(
          [
            !R.ever((s) => s.u, 0, 62),
            "Danger! The barrier must be down before each train reaches the road.",
          ],
          [
            !R.on("BarrierDown", 30) && !R.on("RedLeft", 30) && !R.on("RedRight", 30),
            "After the first train, raise the barrier and switch the red lights off.",
          ],
          [
            R.first("BarrierDown", 31, 62) !== null,
            "Lower the barrier again for the second train.",
          ],
          [
            !R.on("BarrierDown", 61.5) && !R.on("RedLeft", 61.5) && !R.on("RedRight", 61.5),
            "After the second train, open the crossing again.",
          ],
        ),
      );
    },
  ],
};
const CHKB = {
  light: [
    () => cNeed([usesSub("Flash"), "Make a subprogram called Flash and use it."]),
    () =>
      cNeed(
        [usesSub("Flash"), "Use your Flash subprogram."],
        [usesSub("SoundFoghorn"), "Make a subprogram called SoundFoghorn and use it."],
      ),
  ],
  cross: [
    () => cNeed([usesSub("FlashGreenMan"), "Make a subprogram called FlashGreenMan and use it."]),
    () =>
      cNeed(
        [usesSub("StopCars"), "Make a subprogram called StopCars and use it."],
        [usesSub("StartCars"), "Make a subprogram called StartCars and use it."],
      ),
  ],
  green: [
    () => cNeed([usesSub("Heating"), "Make a subprogram called Heating and use it."]),
    () =>
      cNeed([
        usesSub("Heating") && usesSub("Watering"),
        "Use both Heating and Watering subprograms.",
      ]),
  ],
  carpark: [
    () => cNeed([usesSub("LetCarIn"), "Make a subprogram called LetCarIn and use it."]),
    () => {
      const R = vrun(
        [
          [1, { CarSensor: true }],
          [1.5, { TicketButton: true }],
        ],
        14,
      );
      return cNeed(
        [subIn("LetCarIn", "FlashGreen"), "Use FlashGreen inside LetCarIn."],
        [R.rises("GreenLight", 0, 14) >= 3, "FlashGreen should flash the GreenLight 3 times."],
      );
    },
  ],
  doors: [() => cNeed([usesSub("OpenDoors"), "Make a subprogram called OpenDoors and use it."])],
  alarm: [
    () => cNeed([usesSub("SoundAlarm"), "Make a subprogram called SoundAlarm and use it."]),
    () =>
      cNeed(
        [usesSub("EntryDelay"), "Make a subprogram called EntryDelay and use it."],
        [usesSub("SoundAlarm"), "Use SoundAlarm after EntryDelay."],
      ),
  ],
  wash: [
    () =>
      cNeed(
        [usesSub("Fill"), "Make a subprogram called Fill and use it."],
        [usesSub("Spin"), "Make a subprogram called Spin and use it."],
        [usesSub("Drain"), "Make a subprogram called Drain and use it."],
      ),
    () => {
      const c = (k) => S.n.filter((n) => n.t == "sub" && n.c == k).length;
      return cNeed(
        [
          usesSub("Fill") && usesSub("Spin") && usesSub("Drain"),
          "Use your Fill, Spin and Drain subprograms.",
        ],
        [
          c("Fill") >= 2 || c("Drain") >= 2,
          "Use the subprograms twice: once to wash and once to rinse.",
        ],
      );
    },
  ],
  lift: [
    () =>
      cNeed(
        [usesSub("GoToG"), "Make a subprogram called GoToG and use it."],
        [usesSub("GoTo2"), "Make a subprogram called GoTo2 and use it."],
      ),
    () => cNeed([usesSub("GoTo1"), "Make a subprogram called GoTo1 and use it."]),
  ],
  rail: [
    () => cNeed([usesSub("FlashReds"), "Make a subprogram called FlashReds and use it."]),
    () =>
      cNeed(
        [usesSub("CloseCrossing"), "Make a subprogram called CloseCrossing and use it."],
        [usesSub("OpenCrossing"), "Make a subprogram called OpenCrossing and use it."],
      ),
  ],
};
/* bonus challenges also need the matching main behaviour to still work */
const BONUS_ALSO = {
  light: [4, 3],
  cross: [4, 3],
  green: [1, 2],
  carpark: [3, 3],
  doors: [3],
  alarm: [3, 4],
  wash: [0, 4],
  lift: [2, 3],
  rail: [3, 4],
};
function checkChallenge(gi) {
  const L = CH[S.m] || [],
    n = L.length;
  try {
    if (S.n.length < 2) return cNO("Build your flowchart first, then check it.");
    const nn = n + (CHB[S.m] || []).length;
    if (gi >= nn) {
      const g = (BUGS[S.m] || [])[gi - nn];
      if (!g) return cNO("This can’t be checked automatically.");
      if (g.chk == "liftSafe") {
        const R = vrun(
          [
            [1, { Call2: true }],
            [20, { CallG: true }],
          ],
          40,
        );
        return errOr(R, () =>
          cNeed(
            [
              !R.ever((s) => s.o.Doors && (s.o.MotorUp || s.o.MotorDown), 0, 40),
              "The lift still moves with its doors open.",
            ],
            [
              R.ever((s) => s.p > 1.5, 0, 20),
              "The lift should still go up to floor 2 when called.",
            ],
          ),
        );
      }
      const r = CHK[S.m][g.chk]();
      return r.ok ? r : cNO(r.m);
    }
    if (gi < n) {
      const f = (CHK[S.m] || [])[gi];
      return f ? f() : cNO("This challenge can’t be checked automatically.");
    }
    const b = gi - n,
      f = (CHKB[S.m] || [])[b];
    if (!f) return cNO("This challenge can’t be checked automatically.");
    const r = f();
    if (!r.ok) return r;
    const also = (BONUS_ALSO[S.m] || [])[b];
    if (also != null) {
      const r2 = CHK[S.m][also]();
      if (!r2.ok)
        return cNO("Your subprograms are there, but the mimic doesn’t work properly yet: " + r2.m);
    }
    return cOK();
  } catch (e) {
    return cNO("Something went wrong while checking: " + e.message);
  }
}

/* ---- OCR Exam Reference Language view ---- */
function toERL(src) {
  const ast = pyParse(src),
    out = [],
    arrays = new Set(),
    fileVars = new Set(),
    PR = {
      or: 1,
      and: 2,
      not: 3,
      cmp: 4,
      "+": 5,
      "-": 5,
      "*": 6,
      "/": 6,
      "//": 6,
      "%": 6,
      neg: 7,
      "**": 8,
    };
  const raw = (n) => src.slice(n.s, n.e),
    q = (s) => JSON.stringify(s),
    strw = (n) => (n.k == "str" ? E(n) : "str(" + E(n) + ")");
  const prec = (n) =>
    n.k == "bool"
      ? PR[n.op]
      : n.k == "un"
        ? n.op == "not"
          ? 3
          : 7
        : n.k == "cmp"
          ? 4
          : n.k == "bin"
            ? PR[n.op]
            : 9;
  const P = (n, p) => {
    const s = E(n);
    return prec(n) < p ? "(" + s + ")" : s;
  };
  const isStrLit = (n) =>
    n.k == "str" ||
    n.k == "fstr" ||
    (n.k == "call" &&
      ((n.f.k == "name" && ["str", "input", "chr"].includes(n.f.id)) ||
        (n.f.k == "attr" && ["upper", "lower", "left", "right", "substring"].includes(n.f.a)))) ||
    (n.k == "attr" && ["upper", "lower"].includes(n.a)) ||
    n.k == "slice";
  function E(n) {
    switch (n.k) {
      case "num":
        return String(n.v);
      case "str":
        return q(n.v);
      case "const":
        return n.v === null ? "null" : n.v ? "true" : "false";
      case "name":
        return n.id;
      case "fstr":
        return n.parts.map((p) => (typeof p == "string" ? q(p) : strw(p.e))).join(" + ") || '""';
      case "bool":
        return P(n.l, PR[n.op]) + (n.op == "and" ? " AND " : " OR ") + P(n.r, PR[n.op] + 1);
      case "un":
        return n.op == "not" ? "NOT " + P(n.x, 3) : n.op + P(n.x, 7);
      case "cmp":
        return n.es
          .map(
            (x, i) =>
              (i
                ? " " + ({ in: "in", "not in": "not in" }[n.ops[i - 1]] || n.ops[i - 1]) + " "
                : "") + P(x, 5),
          )
          .join("");
      case "bin": {
        if (n.op == "%" && isStrLit(n.l)) return raw(n);
        const op = { "//": "DIV", "%": "MOD", "**": "^" }[n.op] || n.op,
          p = PR[n.op];
        return P(n.l, p) + " " + op + " " + P(n.r, n.op == "**" ? p : p + 1);
      }
      case "list":
        return "[" + n.a.map(E).join(", ") + "]";
      case "tuple":
        return n.a.map(E).join(", ");
      case "index":
        return E(n.o) + "[" + E(n.i) + "]";
      case "slice":
        if (!n.st) {
          const o = E(n.o);
          if (!n.lo && n.hi) return o + ".left(" + E(n.hi) + ")";
          if (n.lo && !n.hi && n.lo.k == "un" && n.lo.op == "-")
            return o + ".right(" + E(n.lo.x) + ")";
          if (n.lo && n.hi)
            return (
              o +
              ".substring(" +
              E(n.lo) +
              ", " +
              (n.lo.k == "num" && n.hi.k == "num"
                ? n.hi.v - n.lo.v
                : P(n.hi, 5) + " - " + P(n.lo, 6)) +
              ")"
            );
        }
        return raw(n);
      case "attr":
        return E(n.o) + "." + n.a;
      case "call":
        return call(n);
      default:
        return raw(n);
    }
  }
  function call(n) {
    const f = n.f,
      a = n.args;
    if (f.k == "name") {
      const nm = f.id;
      if (nm == "randint" && a.length == 2) return "random(" + a.map(E).join(", ") + ")";
      if (nm == "choice" && a.length == 1)
        return E(a[0]) + "[random(0, " + E(a[0]) + ".length - 1)]";
      if (nm == "len" && a.length == 1) return E(a[0]) + ".length";
      if (nm == "ord") return "ASC(" + a.map(E).join(", ") + ")";
      if (nm == "chr") return "CHR(" + a.map(E).join(", ") + ")";
      if (nm == "float") return "float(" + a.map(E).join(", ") + ")";
      if (nm == "print") {
        if (!a.length) return 'print("")';
        return (
          "print(" +
          a.map((x, i) => (a.length > 1 && !isStrLit(x) ? strw(x) : E(x))).join(' + " " + ') +
          ")"
        );
      }
      return nm + "(" + a.map(E).join(", ") + ")";
    }
    if (f.k == "attr") {
      const o = E(f.o);
      if (f.o.k == "name" && f.o.id == "random" && f.a == "randint")
        return "random(" + a.map(E).join(", ") + ")";
      if (f.o.k == "name" && f.o.id == "random" && f.a == "choice" && a.length == 1)
        return E(a[0]) + "[random(0, " + E(a[0]) + ".length - 1)]";
      if (["upper", "lower"].includes(f.a) && !a.length) return o + "." + f.a;
      if (f.o.k == "name" && fileVars.has(f.o.id)) {
        if (f.a == "readline") return o + ".readLine()";
        if (f.a == "write" && a.length == 1) {
          const x = a[0];
          let w = E(x);
          if (x.k == "str" && x.v.endsWith("\n")) w = q(x.v.slice(0, -1));
          else if (x.k == "bin" && x.op == "+" && x.r.k == "str" && x.r.v == "\n") w = E(x.l);
          return o + ".writeLine(" + w + ")";
        }
      }
      return o + "." + f.a + "(" + a.map(E).join(", ") + ")";
    }
    return raw(n);
  }
  const hasRet = (b) =>
    b.some(
      (s) =>
        (s.k == "return" && s.value) ||
        (s.body && hasRet(s.body)) ||
        (s.orelse && hasRet(s.orelse)),
    );
  function B(body, ind) {
    body.forEach((s) => S1(s, ind));
  }
  function L(ind, t) {
    out.push("    ".repeat(ind) + t);
  }
  function S1(s, ind) {
    switch (s.k) {
      case "import":
      case "global":
      case "pass":
        return;
      case "expr":
        return s.value.k == "str" ? L(ind, "// " + s.value.v.split("\n")[0]) : L(ind, E(s.value));
      case "assign": {
        const v = s.value;
        if (
          s.targets.length == 1 &&
          s.targets[0].k == "name" &&
          v.k == "call" &&
          v.f.k == "name" &&
          v.f.id == "open"
        ) {
          const fv = s.targets[0].id;
          fileVars.add(fv);
          const md = v.args[1] && v.args[1].k == "str" ? v.args[1].v : "r";
          if (md[0] == "w") L(ind, "newFile(" + E(v.args[0]) + ")");
          return L(ind, fv + " = open(" + E(v.args[0]) + ")");
        }
        s.targets.forEach((t) => {
          if (t.k == "name" && v.k == "list" && !arrays.has(t.id)) {
            arrays.add(t.id);
            L(ind, "array " + t.id + "[" + v.a.length + "]");
          }
        });
        if (
          s.targets.length == 1 &&
          s.targets[0].k == "tuple" &&
          v.k == "tuple" &&
          s.targets[0].a.length == v.a.length
        ) {
          const ts = s.targets[0].a,
            used = JSON.stringify(v);
          if (ts.some((t) => t.k == "name" && used.includes('"id":"' + t.id + '"'))) {
            v.a.forEach((x, i) => L(ind, "temp" + (v.a.length > 1 ? i + 1 : "") + " = " + E(x)));
            ts.forEach((t, i) => L(ind, E(t) + " = temp" + (v.a.length > 1 ? i + 1 : "")));
          } else ts.forEach((t, i) => L(ind, E(t) + " = " + E(v.a[i])));
          return;
        }
        return L(ind, s.targets.map(E).join(" = ") + " = " + E(v));
      }
      case "aug":
        return L(
          ind,
          E(s.target) +
            " = " +
            E(s.target) +
            " " +
            ({ "//": "DIV", "%": "MOD", "**": "^" }[s.op] || s.op) +
            " " +
            P(s.value, PR[s.op] + 1),
        );
      case "if": {
        let c = s,
          first = true;
        for (;;) {
          L(ind, (first ? "if " : "elseif ") + E(c.test) + " then");
          B(c.body, ind + 1);
          first = false;
          if (c.orelse.length == 1 && c.orelse[0].k == "if") {
            c = c.orelse[0];
            continue;
          }
          if (c.orelse.length) {
            L(ind, "else");
            B(c.orelse, ind + 1);
          }
          break;
        }
        return L(ind, "endif");
      }
      case "while":
        L(ind, "while " + E(s.test));
        B(s.body, ind + 1);
        return L(ind, "endwhile");
      case "for": {
        const v = Array.isArray(s.target) ? s.target.join(", ") : s.target,
          it = s.iter;
        if (
          it.k == "call" &&
          it.f.k == "name" &&
          it.f.id == "range" &&
          typeof s.target == "string"
        ) {
          const a = it.args;
          let lo = "0",
            hi,
            st = null;
          const minus1 = (x) => (x.k == "num" ? String(x.v - 1) : P(x, 5) + " - 1"),
            plus1 = (x) => (x.k == "num" ? String(x.v + 1) : P(x, 5) + " + 1");
          if (a.length == 1) hi = minus1(a[0]);
          else {
            lo = E(a[0]);
            if (a.length == 3) {
              st = a[2];
              const neg = (st.k == "un" && st.op == "-") || (st.k == "num" && st.v < 0);
              hi = neg ? plus1(a[1]) : minus1(a[1]);
            } else hi = minus1(a[1]);
          }
          L(ind, "for " + v + " = " + lo + " to " + hi + (st ? " step " + E(st) : ""));
          B(s.body, ind + 1);
          return L(ind, "next " + v);
        }
        if (it.k == "name" && fileVars.has(it.id) && typeof s.target == "string") {
          L(ind, "while NOT " + it.id + ".endOfFile()");
          L(ind + 1, s.target + " = " + it.id + ".readLine()");
          B(s.body, ind + 1);
          return L(ind, "endwhile");
        }
        const ix = "i_" + (typeof s.target == "string" ? s.target : "x");
        L(ind, "for " + ix + " = 0 to " + P(it, 9) + ".length - 1");
        L(ind + 1, v + " = " + P(it, 9) + "[" + ix + "]");
        B(s.body, ind + 1);
        return L(ind, "next " + ix);
      }
      case "def": {
        const fn = hasRet(s.body);
        L(
          ind,
          (fn ? "function " : "procedure ") +
            s.name +
            "(" +
            s.params.map((p) => p.n).join(", ") +
            ")" +
            (s.params.some((p) => p.d)
              ? "   // default values: " +
                s.params
                  .filter((p) => p.d)
                  .map((p) => p.n + " = " + E(p.d))
                  .join(", ")
              : ""),
        );
        B(s.body, ind + 1);
        L(ind, fn ? "endfunction" : "endprocedure");
        return out.push("");
      }
      case "return":
        return L(ind, "return" + (s.value ? " " + E(s.value) : ""));
      case "break":
        return L(ind, "break");
      case "continue":
        return L(ind, "continue");
      case "del":
        return L(ind, "// delete " + s.ts.map(E).join(", "));
      default:
        return L(ind, raw(s));
    }
  }
  B(ast.body, 0);
  while (out.length && out[out.length - 1] === "") out.pop();
  return out.join("\n");
}
function erlHi(t) {
  const KW =
    /^(if|then|elseif|else|endif|while|endwhile|for|to|step|next|do|until|function|endfunction|procedure|endprocedure|return|array|global|const|AND|OR|NOT|MOD|DIV|switch|case|default|endswitch|break|continue)$/;
  return t
    .split("\n")
    .map((l) => {
      const ci = l.indexOf("//");
      let code = l,
        cm = "";
      if (ci >= 0 && !/"[^"]*\/\/[^"]*"/.test(l)) {
        code = l.slice(0, ci);
        cm = l.slice(ci);
      }
      return (
        code.replace(
          /("(?:\\.|[^"\\])*")|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|([^"\w]+)/g,
          (m, s, n, w, o) =>
            s
              ? `<span class="hs">${esc(s)}</span>`
              : n
                ? `<span class="hn">${n}</span>`
                : w
                  ? KW.test(w)
                    ? `<span class="hk">${w}</span>`
                    : /^(true|false|null)$/.test(w)
                      ? `<span class="hb">${w}</span>`
                      : /^(print|input|str|int|float|bool|random|ASC|CHR|open|newFile|readLine|writeLine|endOfFile|close|length|upper|lower|substring|left|right)$/.test(
                            w,
                          )
                        ? `<span class="hf">${w}</span>`
                        : w
                  : esc(o),
        ) + (cm ? `<span class="hc">${esc(cm)}</span>` : "")
      );
    })
    .join("\n");
}
let erlOn = false;
function erlShow(on) {
  erlOn = on;
  $("#cbox").classList.toggle("erl", on);
  [
    ["#vpy", !on],
    ["#verl", on],
  ].forEach(([q, a]) => {
    $(q).classList.toggle("on", a);
    $(q).setAttribute("aria-pressed", a);
  });
  if (on) erlUpd();
}
function erlUpd() {
  if (!erlOn) return;
  const src = $("#code").value;
  let t;
  try {
    t = src.trim()
      ? toERL(src)
      : "// Write some Python (or build a flowchart and press Flowchart → Code) to see it in OCR Exam Reference Language.";
  } catch (e) {
    t =
      "// The Python has a problem, so it can’t be shown as pseudocode yet:\n// " +
      (e.message || e) +
      (e.ln ? " (line " + e.ln + ")" : "");
  }
  $("#erlv").innerHTML = erlHi(t);
}

$("#vpy").onclick = () => erlShow(false);
$("#verl").onclick = () => erlShow(true);
/* ---- GCSE exam-style practice ---- */
const PQ = [
  {
    k: "pred",
    v: "chart",
    q: "Look at the flowchart. What will it output?",
    c: "total = 0\nfor i in range(1, 5):\n    total = total + i\nprint(total)\n",
    t: "Count-controlled loops",
  },
  {
    k: "pred",
    v: "code",
    q: "What will this program output? Write each line of output on a new line.",
    c: "x = 7\ny = 2\nprint(x // y)\nprint(x % y)\nprint(x / y)\n",
    t: "Arithmetic: DIV and MOD",
  },
  {
    k: "pred",
    v: "chart",
    q: "Look at the flowchart. What will it output? Write each line of output on a new line.",
    c: "n = 1\nwhile n < 20:\n    n = n * 3\n    print(n)\n",
    t: "Condition-controlled loops",
  },
  {
    k: "pred",
    v: "code",
    q: "What will this program output? Write each line of output on a new line.",
    c: 'word = "Python"\nprint(len(word))\nprint(word[0:3])\nprint(word.upper())\n',
    t: "String handling",
  },
  {
    k: "pred",
    v: "chart",
    q: "The user types 15. What will the flowchart output?",
    c: 'age = int(input("Age? "))\nif age >= 18:\n    print("Adult")\nelif age >= 13:\n    print("Teen")\nelse:\n    print("Child")\n',
    in: ["15"],
    t: "Selection",
  },
  {
    k: "pred",
    v: "chart",
    q: "Look at the flowchart. What will it output? Write each line of output on a new line.",
    c: 'x = 10\nif x > 5 and x < 20:\n    print("In range")\nelse:\n    print("Out of range")\n',
    t: "Boolean operators",
  },
  {
    k: "pred",
    v: "code",
    q: "What will this program output? Write each line of output on a new line.",
    c: 'a = "5"\nb = 3\nprint(a * b)\nprint(int(a) + b)\nprint(a + str(b))\n',
    t: "Data types and casting",
  },
  {
    k: "pred",
    v: "chart",
    q: "Look at the flowchart. What will it output? Write each line of output on a new line.",
    c: "count = 0\nfor i in range(1, 11):\n    if i % 3 == 0:\n        count = count + 1\nprint(count)\n",
    t: "Loops with selection",
  },
  {
    k: "pred",
    v: "code",
    q: "What will this program output? Write each line of output on a new line.",
    c: "scores = [12, 7, 19, 3]\nprint(scores[2])\nprint(len(scores))\nscores.append(10)\nprint(scores[-1])\nprint(max(scores))\n",
    t: "Lists (arrays)",
  },
  {
    k: "pred",
    v: "code",
    q: "What will this program output? Write each line of output on a new line.",
    c: 'def area(w, h):\n    return w * h\n\ndef show(n):\n    print("Area is", n)\n\nshow(area(3, 4))\n',
    t: "Functions and procedures",
  },
  {
    k: "pred",
    v: "chart",
    q: "Look at the flowchart. What will it output? Write each line of output on a new line.",
    c: 'for i in range(1, 4):\n    print("*" * i)\n',
    t: "Count-controlled loops",
  },
  {
    k: "pred",
    v: "code",
    q: "The user types 5, then 7, then 0. What will the program output?",
    c: 'total = 0\nnum = int(input("Number: "))\nwhile num != 0:\n    total = total + num\n    num = int(input("Number: "))\nprint(total)\n',
    in: ["5", "7", "0"],
    t: "Condition-controlled loops",
  },
  {
    k: "pred",
    v: "code",
    q: "What will this program output? Write each line of output on a new line.",
    c: 'word = "level"\nbackwards = ""\nfor letter in word:\n    backwards = letter + backwards\nprint(backwards)\nif backwards == word:\n    print("Palindrome")\n',
    t: "String handling",
  },
  {
    k: "pred",
    v: "code",
    q: "What will this program output? Write each line of output on a new line.",
    c: "grid = [[1, 2, 3], [4, 5, 6]]\nprint(grid[1][0])\nprint(grid[0][2] + grid[1][2])\nprint(len(grid))\n",
    t: "2D lists",
  },
  {
    k: "pred",
    v: "chart",
    q: "Look at the flowchart. What will it output? Write each line of output on a new line.",
    c: 'board = [["X", "O", "X"], ["O", "X", "O"]]\nfor row in board:\n    line = ""\n    for cell in row:\n        line = line + cell\n    print(line)\n',
    t: "2D lists",
  },
  {
    k: "pred",
    v: "code",
    q: "The file scores.txt is shown in the Files box. What will this program output?",
    c: 'f = open("scores.txt", "r")\ncount = 0\nfor line in f:\n    count = count + 1\nf.close()\nprint(count)\n',
    files: { "scores.txt": "Ann,12\nBob,7\nCat,19\n" },
    t: "File handling",
  },
  {
    k: "trace",
    v: "chart",
    q: "Complete the trace table for the flowchart.",
    c: "a = 3\nb = 5\ntemp = a\na = b\nb = temp\nprint(a, b)\n",
    t: "Variables and assignment",
  },
  {
    k: "trace",
    v: "code",
    q: "Complete the trace table for this program.",
    c: "count = 0\ntotal = 0\nwhile count < 3:\n    count = count + 1\n    total = total + count * 2\nprint(total)\n",
    t: "Condition-controlled loops",
  },
  {
    k: "trace",
    v: "chart",
    q: "Complete the trace table for the flowchart.",
    c: "score = 0\nn = 2\nwhile n <= 6:\n    if n > 3:\n        score = score + n\n    else:\n        score = score - 1\n    n = n + 2\nprint(score)\n",
    t: "Loops with selection",
  },
  {
    k: "trace",
    v: "code",
    q: "The user enters 4. Complete the trace table.",
    c: 'num = int(input("Number? "))\nresult = 1\nwhile num > 1:\n    result = result * num\n    num = num - 1\nprint(result)\n',
    in: ["4"],
    t: "Condition-controlled loops",
  },
  {
    k: "trace",
    v: "chart",
    q: "Complete the trace table for the flowchart.",
    c: "x = 1\ny = 10\nwhile x < y:\n    x = x * 2\n    y = y - 1\nprint(x, y)\n",
    t: "Condition-controlled loops",
  },
  {
    k: "trace",
    v: "code",
    q: "Complete the trace table for this program.",
    c: "total = 0\nfor num in [3, 8, 5]:\n    if num > 4:\n        total = total + num\nprint(total)\n",
    t: "Lists (arrays)",
  },
  {
    k: "trace",
    v: "chart",
    q: "Complete the trace table for the flowchart.",
    c: "a = 17\nb = 5\nq = a // b\nr = a % b\nprint(q, r)\n",
    t: "Arithmetic: DIV and MOD",
  },
  {
    k: "trace",
    v: "code",
    q: "Complete the trace table for this program.",
    c: 'name = "Sam"\nlength = len(name)\nupper = name.upper()\nfirst = name[0]\nprint(first + str(length))\n',
    t: "String handling",
  },
  {
    k: "write",
    v: "chart",
    q: "Write a program that asks the user for two whole numbers and prints their total.",
    c: 'a = int(input("First number: "))\nb = int(input("Second number: "))\nprint(a + b)\n',
    tests: [
      ["3", "4"],
      ["10", "-2"],
    ],
    t: "Input and output",
  },
  {
    k: "write",
    v: "chart",
    q: 'Write a program that asks for an age. Print "Adult" if it is 18 or over, otherwise print "Child".',
    c: 'age = int(input("Age: "))\nif age >= 18:\n    print("Adult")\nelse:\n    print("Child")\n',
    tests: [["20"], ["18"], ["9"]],
    t: "Selection",
  },
  {
    k: "write",
    v: "chart",
    q: "Write a program that prints the numbers 1 to 5, one per line.",
    c: "for i in range(1, 6):\n    print(i)\n",
    tests: [[]],
    t: "Count-controlled loops",
    req: ["\\b(for|while)\\b", "Use a loop to do this."],
  },
  {
    k: "write",
    v: "chart",
    q: "Write a program that asks for a word and prints how many letters it has.",
    c: 'word = input("Word: ")\nprint(len(word))\n',
    tests: [["hello"], ["a"], ["computer"]],
    t: "String handling",
  },
  {
    k: "write",
    v: "chart",
    q: 'Write a program that keeps asking for a password until the user types secret, then prints "Welcome".',
    c: 'password = input("Password: ")\nwhile password != "secret":\n    password = input("Password: ")\nprint("Welcome")\n',
    tests: [["abc", "123", "secret"], ["secret"]],
    t: "Condition-controlled loops",
    req: ["\\bwhile\\b", "Use a while loop to keep asking."],
  },
  {
    k: "write",
    v: "chart",
    q: "Write a function called double that returns a number multiplied by 2. Then print double(7).",
    c: "def double(n):\n    return n * 2\n\nprint(double(7))\n",
    tests: [[]],
    t: "Functions and procedures",
    req: ["\\bdef\\s+double\\s*\\(", "Write a function called double using def."],
  },
  {
    k: "write",
    v: "chart",
    q: "Write a program that uses a loop to add up the numbers in the list scores = [4, 9, 2] and prints the total.",
    c: "scores = [4, 9, 2]\ntotal = 0\nfor s in scores:\n    total = total + s\nprint(total)\n",
    tests: [[]],
    t: "Lists (arrays)",
    req: ["\\b(for|while)\\b", "Use a loop to do this."],
  },
  {
    k: "write",
    v: "chart",
    q: "Write a program that asks for a mark out of 100 and prints the grade: 70 or more is A, 50 or more is B, anything else is C.",
    c: 'mark = int(input("Mark: "))\nif mark >= 70:\n    print("A")\nelif mark >= 50:\n    print("B")\nelse:\n    print("C")\n',
    tests: [["85"], ["70"], ["55"], ["10"]],
    t: "Selection",
  },
  {
    k: "write",
    v: "chart",
    q: "Write a program that uses nested loops to add up every number in table = [[3, 5], [2, 8], [1, 4]] and prints the total.",
    c: "table = [[3, 5], [2, 8], [1, 4]]\ntotal = 0\nfor row in table:\n    for n in row:\n        total = total + n\nprint(total)\n",
    tests: [[]],
    req: ["\\bfor\\b[\\s\\S]*\\bfor\\b", "Use two loops, one inside the other."],
    t: "2D lists",
  },
  {
    k: "write",
    v: "chart",
    q: "The file names.txt (in the Files box) holds one name per line. Write a program that reads the file and prints each name in capital letters.",
    c: 'f = open("names.txt", "r")\nfor line in f:\n    print(line.strip().upper())\nf.close()\n',
    files: { "names.txt": "amy\nbo\ncharlie\n" },
    tests: [[]],
    req: ["\\bopen\\s*\\(", "Use open() to read the file."],
    t: "File handling",
  },
  {
    k: "write",
    v: "chart",
    q: "Write a program that asks for a name, adds it as a new line at the end of visitors.txt, then prints everything in the file.",
    c: 'name = input("Name: ")\nf = open("visitors.txt", "a")\nf.write(name + "\\n")\nf.close()\nf = open("visitors.txt", "r")\nprint(f.read())\nf.close()\n',
    files: { "visitors.txt": "Ann\n" },
    tests: [["Zoe"], ["Max"]],
    req: [
      "open\\s*\\([^)]*[\\\"']a[\\\"']",
      'Open the file in append mode ("a") so you add to the end.',
    ],
    t: "File handling",
  },
  {
    k: "fill",
    v: "code",
    q: "Type the missing line so the program works. It should add up the numbers 1 to 5 and print 15.",
    c: "total = 0\nfor i in range(1, 6):\n    total = total + i\nprint(total)\n",
    gap: 3,
    tests: [[]],
    t: "Count-controlled loops",
  },
  {
    k: "fill",
    v: "code",
    q: 'Type the missing line so the program works. People aged 18 or over should see "You can vote".',
    c: 'age = int(input("Age: "))\nif age >= 18:\n    print("You can vote")\nelse:\n    print("Too young")\n',
    gap: 2,
    tests: [["18"], ["17"], ["40"]],
    t: "Selection",
  },
  {
    k: "fill",
    v: "code",
    q: "Type the missing line so the program works. It should add up every number in the 2D list and print 10.",
    c: "grid = [[1, 2], [3, 4]]\ntotal = 0\nfor row in grid:\n    for n in row:\n        total = total + n\nprint(total)\n",
    gap: 4,
    tests: [[]],
    t: "2D lists",
  },
  {
    k: "fill",
    v: "code",
    q: "Type the missing line so the program works. It should print the first line of scores.txt (in the Files box).",
    c: 'f = open("scores.txt", "r")\nline = f.readline()\nf.close()\nprint(line.strip())\n',
    gap: 2,
    files: { "scores.txt": "Ann,12\nBob,7\nCat,19\n" },
    tests: [[]],
    t: "File handling",
  },
  {
    k: "error",
    v: "code",
    q: "This program has one mistake. Give the line number and type the corrected line. It should add up 1 to 5 and print 15, but it prints 10.",
    c: "total = 0\nfor i in range(1, 6):\n    total = total + i\nprint(total)\n",
    b: "total = 0\nfor i in range(1, 5):\n    total = total + i\nprint(total)\n",
    bad: 2,
    tests: [[]],
    t: "Logic errors",
  },
  {
    k: "error",
    v: "code",
    q: "This program has one mistake. Give the line number and type the corrected line. It won’t run at all.",
    c: 'name = input("Name: ")\nif name == "Sam":\n    print("Hello Sam")\n',
    b: 'name = input("Name: ")\nif name == "Sam"\n    print("Hello Sam")\n',
    bad: 2,
    tests: [["Sam"], ["Bo"]],
    t: "Syntax errors",
  },
  {
    k: "error",
    v: "code",
    q: "This program has one mistake. Give the line number and type the corrected line. A score of 50 or more should pass, but 50 fails.",
    c: 'score = int(input("Score: "))\nif score >= 50:\n    print("Pass")\nelse:\n    print("Fail")\n',
    b: 'score = int(input("Score: "))\nif score > 50:\n    print("Pass")\nelse:\n    print("Fail")\n',
    bad: 2,
    tests: [["50"], ["49"], ["80"]],
    t: "Logic errors",
  },
  {
    k: "error",
    v: "code",
    q: "This program has one mistake. Give the line number and type the corrected line. It should print all three names, but it crashes.",
    c: 'names = ["Ann", "Bob", "Cat"]\nfor i in range(0, 3):\n    print(names[i])\n',
    b: 'names = ["Ann", "Bob", "Cat"]\nfor i in range(1, 4):\n    print(names[i])\n',
    bad: 2,
    tests: [[]],
    t: "Runtime errors",
  },
  {
    k: "error",
    v: "code",
    q: "This program has one mistake. Give the line number and type the corrected line. It should print 5.",
    c: "grid = [[1, 2, 3], [4, 5, 6]]\nprint(grid[1][1])\n",
    b: "grid = [[1, 2, 3], [4, 5, 6]]\nprint(grid[2][1])\n",
    bad: 2,
    tests: [[]],
    t: "2D lists",
  },
];
let PI = -1,
  PRES = null,
  PQF = null;
const pGapCode = (Q, line) => {
  const L = Q.c.split("\n");
  L[Q.gap - 1] = L[Q.gap - 1].match(/^\s*/)[0] + line;
  return L.join("\n");
};
function pracRun(src, inputs, mode) {
  const sENV = ENV,
    sTR = TR,
    sG = grun,
    sF = FILES;
  FILES = JSON.parse(JSON.stringify(PQF || sF));
  TR = { cols: [], rows: [] };
  const outs = [];
  try {
    const P = pyParse(src),
      charts = genCharts(P, src).charts;
    gEnv(charts, mode || "code");
    ENV.out = (t) => {
      outs.push(t);
      trAdd("OUTPUT", t.replace(/\n$/, ""));
    };
    grun = { ln: 0 };
    const it = runChart("Main", []),
      ins = [...(inputs || [])];
    let pend,
      steps = 0;
    for (;;) {
      const r = it.next(pend);
      pend = undefined;
      if (r.done) break;
      const v = r.value;
      if (v.input !== undefined) {
        const x = ins.shift();
        if (x === undefined) throw Error("needs more input");
        pend = x;
        continue;
      }
      grun.ln = v.ln || 0;
      if (++steps > 200000) throw Error("ran too long");
    }
    return { lines: outs.join("").replace(/\n$/, "").split("\n"), tr: TR, files: FILES };
  } finally {
    ENV = sENV;
    TR = sTR;
    grun = sG;
    FILES = sF;
  }
}
const pNorm = (s) => {
  s = String(s == null ? "" : s)
    .trim()
    .replace(/^(["'])(.*)\1$/, "$2");
  return /^-?\d+(\.\d+)?$/.test(s) ? String(+s) : s;
};
function pracOpen(i) {
  if (!GC) return;
  gStop();
  PI = (i + PQ.length) % PQ.length;
  const Q = PQ[PI];
  PQF = Q.files || null;
  if (Q.files) {
    FILES = JSON.parse(JSON.stringify(Q.files));
    filesUI();
  }
  PRES = ["write", "fill", "error"].includes(Q.k)
    ? null
    : pracRun(Q.c, Q.in, Q.v == "chart" ? "chart" : "code");
  const show =
    Q.k == "error" ? Q.b : Q.k == "fill" ? pGapCode(Q, "# (the missing line goes here)") : Q.c;
  $("#code").value = show;
  edSync();
  let drew = false;
  if (Q.k != "fill")
    try {
      codeToCanvas(show, pyParse(show));
      drew = true;
    } catch (e) {}
  if (!drew) {
    S.n = [{ id: "s", t: "gT", tx: "Start", x: 30, y: 40 }];
    S.e = [];
    S.cs = {};
    rc.k = "";
    draw();
  }
  if (Q.k == "write") {
    $("#code").value = "";
    edSync();
  }
  erlShow(false);
  $("#con").textContent = "";
  TR = { cols: [], rows: [] };
  trRender();
  document.body.classList.add("prac");
  $("#prb").classList.add("pri");
  document.body.classList.toggle("pflow", Q.v == "chart" && Q.k != "write");
  document.body.classList.toggle("prev", ["write", "fill", "error"].includes(Q.k));
  $("#pbox").hidden = false;
  pracUI();
  st("Practice question " + (PI + 1) + " of " + PQ.length + ".");
}
function pracClose() {
  document.body.classList.remove("prac", "pflow", "prev");
  $("#prb").classList.remove("pri");
  $("#pbox").hidden = true;
  PI = -1;
  st("Practice closed.");
}
function pracUI() {
  const Q = PQ[PI],
    R = PRES;
  let h = `<select id="psel" aria-label="Choose a question">${PQ.map((q, i) => `<option value="${i}"${i == PI ? " selected" : ""}>${i + 1}. ${{ pred: "Predict", trace: "Trace", write: "Write", fill: "Fill the gap", error: "Find the error" }[q.k]}: ${esc(q.t || "")}</option>`).join("")}</select><p class="pq"><b>Q${PI + 1}.</b> ${esc(Q.q)}${Q.k == "write" ? " <span class='mut'>The flowchart shows one way to do it. Write your Python in the Python box, run it to test it, then press Check.</span>" : Q.v == "code" && !["fill", "error"].includes(Q.k) ? " <span class='mut'>(The program is in the Python box.)</span>" : ""}</p>`;
  if (Q.k == "write") {
  } else if (Q.k == "fill") {
    const L = Q.c.replace(/\n$/, "").split("\n");
    h += `<pre class="pcode">${L.map((l, i) => (i == Q.gap - 1 ? `<span class="ln">${i + 1}</span>${esc(l.match(/^\s*/)[0])}<input id="pgap" spellcheck="false" autocomplete="off" aria-label="Missing line ${i + 1}" placeholder="type the missing line">` : `<span class="ln">${i + 1}</span>${pyHi(l).replace(/\n+$/, "")}`)).join("\n")}</pre>`;
  } else if (Q.k == "error") {
    h += `<div class="perr"><label>Line <input id="pline" type="number" min="1" inputmode="numeric" aria-label="Line number with the mistake"></label><label class="grow">Corrected line <input id="pfix" spellcheck="false" autocomplete="off" aria-label="Corrected line"></label></div><p class="mut" style="margin:0;font-size:12.5px">The program is in the Python box. You can run it to see what goes wrong.</p>`;
  } else if (Q.k == "pred")
    h += `<textarea id="pans" rows="4" spellcheck="false" placeholder="Type the output here, one line per line" aria-label="Your predicted output"></textarea>`;
  else {
    const cols = [...R.tr.cols, "OUTPUT"];
    h += `<div class="ptw"><table class="pt"><thead><tr>${cols.map((c) => `<th>${esc(c == "OUTPUT" ? "Output" : c)}</th>`).join("")}</tr></thead><tbody>${Array.from({ length: Math.max(R.tr.rows.length + 2, 4) }, (r, ri) => `<tr>${cols.map((c, ci) => `<td><input data-r="${ri}" data-c="${ci}" aria-label="${esc(c)} row ${ri + 1}" autocomplete="off"></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  h += `<p id="pres" class="pres" hidden></p><div class="pf"><button class="pri" id="pchk">Check</button><button id="pshow">Show answer</button><span class="sp"></span><button id="pprev" aria-label="Previous question">←</button><button id="pnext">Next →</button></div>`;
  $("#pbody").innerHTML = h;
  $("#ptit").textContent =
    "Practice " +
    (PI + 1) +
    " of " +
    PQ.length +
    " · " +
    {
      pred: "Predict the output",
      trace: "Trace table",
      write: "Write the code",
      fill: "Fill the gap",
      error: "Find the error",
    }[Q.k];
  $("#psel").onchange = (e) => pracOpen(+e.target.value);
  $("#pchk").onclick = pracCheck;
  $("#pshow").onclick = pracShow;
  $("#pprev").onclick = () => pracOpen(PI - 1);
  $("#pnext").onclick = () => pracOpen(PI + 1);
}
function pracSay(ok, m) {
  const r = $("#pres");
  r.hidden = false;
  r.className = "pres " + (ok ? "ok" : "no");
  r.textContent = m;
  if (ok) document.body.classList.add("prev");
}
function pTests(Q, src) {
  for (const t of Q.tests) {
    const want = pracRun(Q.c, t, "code").lines;
    let got;
    try {
      got = pracRun(src, t, "code").lines;
    } catch (e) {
      const m = (e && e.message) || String(e);
      return (
        "❌ " +
        (/more input/.test(m)
          ? "The program asked for more input than this test gives."
          : /too long/.test(m)
            ? "The program ran for too long. Is there a loop that never ends?"
            : "That gives an error: " + m + (e.ln ? " (line " + e.ln + ")" : ""))
      );
    }
    if (got.join("\n").trim() !== want.join("\n").trim())
      return (
        "❌ Not quite. " +
        (t.length ? "When the user types " + t.join(", then ") + ", the" : "The") +
        " program prints " +
        (got.filter((x) => x !== "").length ? "“" + got.join(" / ") + "”" : "nothing") +
        ", but it should print “" +
        want.join(" / ") +
        "”."
      );
  }
  return null;
}
function pracCheck() {
  const Q = PQ[PI],
    R = PRES;
  if (Q.k == "fill") {
    const v = $("#pgap").value.trim();
    if (!v) return pracSay(false, "Type the missing line first.");
    const r = pTests(Q, pGapCode(Q, v));
    if (r) return pracSay(false, r);
    $("#code").value = pGapCode(Q, v);
    edSync();
    return pracSay(
      true,
      "✅ Correct! The program now works. It’s in the Python box if you want to run it.",
    );
  }
  if (Q.k == "error") {
    const ln = +$("#pline").value,
      v = $("#pfix").value.trim();
    if (!ln || !v) return pracSay(false, "Give the line number and the corrected line.");
    if (ln != Q.bad)
      return pracSay(
        false,
        "❌ The mistake isn’t on line " +
          ln +
          ". Look again, or run the program to see what happens.",
      );
    const L = Q.b.split("\n");
    L[ln - 1] = L[ln - 1].match(/^\s*/)[0] + v;
    const fixed = L.join("\n"),
      r = pTests(Q, fixed);
    if (r) return pracSay(false, "Right line, but the fix isn’t right yet. " + r);
    $("#code").value = fixed;
    edSync();
    return pracSay(true, "✅ Correct! You found and fixed the mistake.");
  }
  if (Q.k == "write") {
    const src = $("#code").value;
    if (!src.trim()) return pracSay(false, "Write your Python in the Python box first.");
    if (Q.req && !new RegExp(Q.req[0]).test(src)) return pracSay(false, "❌ " + Q.req[1]);
    for (const t of Q.tests) {
      let want, got;
      want = pracRun(Q.c, t, "code").lines;
      try {
        got = pracRun(src, t, "code").lines;
      } catch (e) {
        const m = (e && e.message) || String(e);
        return pracSay(
          false,
          "❌ " +
            (/more input/.test(m)
              ? "Your program asked for more input than this test gives" +
                (t.length ? " (" + t.join(", ") + ")" : "") +
                "."
              : /too long/.test(m)
                ? "Your program ran for too long. Is there a loop that never ends?"
                : "Your program has a problem: " + m + (e.ln ? " (line " + e.ln + ")" : "")),
        );
      }
      if (got.join("\n").trim() !== want.join("\n").trim())
        return pracSay(
          false,
          "❌ Not quite. " +
            (t.length ? "When the user types " + t.join(", then ") + ", your" : "Your") +
            " program prints " +
            (got.filter((x) => x !== "").length ? "“" + got.join(" / ") + "”" : "nothing") +
            ", but it should print “" +
            want.join(" / ") +
            "”.",
        );
    }
    return pracSay(
      true,
      "✅ Correct! Your program passed all " +
        Q.tests.length +
        " test" +
        (Q.tests.length == 1 ? "" : "s") +
        ".",
    );
  }
  if (Q.k == "pred") {
    const got = $("#pans")
        .value.replace(/\s+$/, "")
        .split("\n")
        .map((s) => s.trim()),
      exp = R.lines.map((s) => s.trim());
    if (!got.join("").trim()) return pracSay(false, "Type your answer first.");
    const ok = got.length == exp.length && got.every((g, i) => g == exp[i]);
    if (ok) return pracSay(true, "✅ Correct! Run it to see for yourself.");
    const right = got.filter((g, i) => g == exp[i]).length;
    return pracSay(
      false,
      "❌ Not quite. " +
        (got.length != exp.length
          ? "The program prints " + exp.length + " line" + (exp.length == 1 ? "" : "s") + ". "
          : "") +
        (right ? right + " line" + (right == 1 ? " is" : "s are") + " right. " : "") +
        "Try again, or show the answer.",
    );
  }
  const cols = [...R.tr.cols, "OUTPUT"];
  let bad = 0;
  cols.forEach((c, ci) => {
    const exp = R.tr.rows
        .map((r) => r.cells[c])
        .filter((v) => v !== undefined)
        .map(pNorm),
      ins = [...document.querySelectorAll(`#pbody input[data-c="${ci}"]`)],
      got = ins.map((x) => pNorm(x.value)).filter((v) => v !== "");
    const okc = got.length == exp.length && got.every((g, i) => g == exp[i]);
    ins.forEach((x) => x.classList.toggle("bad", !okc && x.value.trim() !== ""));
    if (!okc) bad++;
    ins.forEach((x) => x.classList.toggle("good", okc && x.value.trim() !== ""));
  });
  if (!bad)
    return pracSay(
      true,
      "✅ Correct! Every column matches. Run it to watch the trace table fill in.",
    );
  pracSay(
    false,
    "❌ " +
      bad +
      " column" +
      (bad == 1 ? " isn’t" : "s aren’t") +
      " right yet (marked in red). Each column should list its values in order, top to bottom.",
  );
}
function pracShow() {
  const Q = PQ[PI],
    R = PRES;
  if (Q.k == "write") {
    $("#code").value = Q.c;
    edSync();
    return pracSay(true, "Here’s one way to do it. Run it to see it work.");
  }
  if (Q.k == "fill") {
    $("#pgap").value = Q.c.split("\n")[Q.gap - 1].trim();
    return pracSay(true, "Here’s the missing line.");
  }
  if (Q.k == "error") {
    $("#pline").value = Q.bad;
    $("#pfix").value = Q.c.split("\n")[Q.bad - 1].trim();
    return pracSay(true, "Here’s the mistake and how to fix it.");
  }
  if (Q.k == "pred") {
    $("#pans").value = R.lines.join("\n");
  } else {
    const cols = [...R.tr.cols, "OUTPUT"];
    R.tr.rows.forEach((r, ri) =>
      cols.forEach((c, ci) => {
        const x = document.querySelector(`#pbody input[data-r="${ri}"][data-c="${ci}"]`);
        if (x) {
          x.value = c in r.cells ? r.cells[c] : "";
          x.classList.remove("bad", "good");
        }
      }),
    );
  }
  document.querySelectorAll("#pbody input[data-r]").forEach((x) => {
    if (+x.dataset.r >= R.tr.rows.length) x.value = "";
  });
  pracSay(true, "Here’s the answer. Run the program to see how it works.");
}

$("#prb").onclick = () => (PI < 0 ? pracOpen(0) : pracClose());
$("#pcl").onclick = pracClose;

/* ---- offline copy ---- */

/* ---- Files box (kept in memory only) ---- */
function filesUI() {
  const el = $("#flist");
  if (!el || !FILES) return;
  const ks = Object.keys(FILES);
  if (
    document.activeElement &&
    el.contains(document.activeElement) &&
    document.activeElement.tagName == "TEXTAREA"
  ) {
    const t = document.activeElement;
    if (FILES[t.dataset.f] !== undefined && t.value !== FILES[t.dataset.f])
      t.value = FILES[t.dataset.f];
    return;
  }
  el.innerHTML = ks.length
    ? ks
        .map(
          (k) =>
            `<div class="fi"><div class="fh"><input class="fn" data-f="${esc(k)}" value="${esc(k)}" aria-label="File name" spellcheck="false"><button class="fx" data-f="${esc(k)}" title="Delete this file" aria-label="Delete ${esc(k)}">✕</button></div><textarea data-f="${esc(k)}" rows="${Math.min(8, Math.max(2, (FILES[k].match(/\n/g) || []).length + 1))}" spellcheck="false" aria-label="Contents of ${esc(k)}">${esc(FILES[k])}</textarea></div>`,
        )
        .join("")
    : `<p class="mut" style="margin:0;padding:8px 10px;font-size:12.5px">No files yet. Programs that use <code>open()</code> read and write files here. Nothing is saved to your device.</p>`;
  el.querySelectorAll("textarea").forEach(
    (t) =>
      (t.oninput = () => {
        FILES[t.dataset.f] = t.value;
      }),
  );
  el.querySelectorAll(".fx").forEach(
    (b) =>
      (b.onclick = () => {
        delete FILES[b.dataset.f];
        filesUI();
      }),
  );
  el.querySelectorAll(".fn").forEach(
    (i) =>
      (i.onchange = () => {
        const o = i.dataset.f,
          n = i.value.trim().replace(/[\\/:*?"<>|]/g, "");
        if (!n || n == o || n in FILES) {
          i.value = o;
          return;
        }
        const t = {};
        for (const k in FILES) t[k == o ? n : k] = FILES[k];
        FILES = t;
        filesUI();
      }),
  );
}
$("#fnew").onclick = () => {
  let k = 1;
  while ("file" + k + ".txt" in FILES) k++;
  FILES["file" + k + ".txt"] = "";
  filesUI();
  const t = $("#flist").querySelector(`textarea[data-f="file${k}.txt"]`);
  if (t) t.focus();
};
filesUI();
/* ---- teacher task links ---- */
let TASK = null;
const taskKey = (m) => "flowbyte-task-" + m;
const TASKS = {};
function taskLoad(m) {
  TASK = TASKS[m] || null;
}
function taskUI() {
  const L = CH[S.m] || [],
    B = CHB[S.m] || [];
  $("#tch").innerHTML =
    `<option value="-1">Any (no challenge)</option>` +
    L.map((c, i) => `<option value="${i}">${i + 1}. ${esc(c.t)}</option>`).join("") +
    B.map((c, i) => `<option value="${L.length + i}">Bonus ${i + 1}. ${esc(c.t)}</option>`).join(
      "",
    );
}
$("#save").addEventListener("click", () => {
  if (!GC) taskUI();
});
$("#tmk").onclick = async () => {
  const gi = +$("#tch").value,
    msg = $("#tmsg").value.trim().slice(0, 200),
    empty = $("#temp").checked;
  const o = {
    m: S.m,
    n: empty ? [{ id: "s", t: "start", x: 60, y: 40 }] : S.n,
    e: empty ? [] : S.e,
    act: S.act,
    cs: empty ? {} : S.cs,
    vars: S.vars,
    task: { gi, msg },
  };
  const c = await zEnc(o);
  $("#lk").value = location.href.split("#")[0] + "#" + c;
  $("#lk").select();
  st("Task link made. Copy it and share it with your class.");
};
function taskApply(t) {
  if (!t || typeof t != "object") return;
  const gi = Math.max(-1, Math.min(40, Math.floor(+t.gi) || 0)),
    msg = String(t.msg || "").slice(0, 200);
  TASK = { gi, msg };
  TASKS[S.m] = TASK;
  const n = (CH[S.m] || []).length;
  chFor = S.m;
  if (gi >= 0) {
    chTab = gi >= n ? 1 : 0;
    chSel = gi >= n ? gi - n : gi;
  }
  chRender();
  st(msg ? "Your teacher set this task: " + msg : "Your teacher set this task.");
}

/* ---- teacher model answers (behind a teacher code) ---- */
const ANS = {
  light: [
    [["s start", "o out Lamp 1", "e end"], "s>o o>e"],
    [["s start", "a out Lamp 1", "w wait 1", "b out Lamp 0", "w2 wait 1"], "s>a a>w w>b b>w2 w2>a"],
    [
      [
        "s start",
        "d dec NightSensor",
        "a out Lamp 1",
        "w wait 1",
        "b out Lamp 0",
        "w2 wait 1",
        "z out Lamp 0",
      ],
      "s>d d.y>a a>w w>b b>w2 w2>d d.n>z z>d",
    ],
    [
      [
        "s start",
        "d dec NightSensor",
        "a1 out Lamp 1",
        "w1 wait 1",
        "b1 out Lamp 0",
        "x1 wait 1",
        "a2 out Lamp 1",
        "w2 wait 1",
        "b2 out Lamp 0",
        "x2 wait 1",
        "a3 out Lamp 1",
        "w3 wait 1",
        "b3 out Lamp 0",
        "x3 wait 1",
        "f out Foghorn 1",
        "fw wait 2",
        "f0 out Foghorn 0",
        "z out Lamp 0",
      ],
      "s>d d.y>a1 a1>w1 w1>b1 b1>x1 x1>a2 a2>w2 w2>b2 b2>x2 x2>a3 a3>w3 w3>b3 b3>x3 x3>f f>fw fw>f0 f0>d d.n>z z>d",
    ],
    [
      [
        "s start",
        "d dec NightSensor",
        "a1 out Lamp 1",
        "w1 wait 0.3",
        "b1 out Lamp 0",
        "x1 wait 0.3",
        "a2 out Lamp 1",
        "w2 wait 0.3",
        "b2 out Lamp 0",
        "g wait 3",
        "f out Foghorn 1",
        "fw wait 2",
        "f0 out Foghorn 0",
        "z out Lamp 0",
      ],
      "s>d d.y>a1 a1>w1 w1>b1 b1>x1 x1>a2 a2>w2 w2>b2 b2>g g>f f>fw fw>f0 f0>d d.n>z z>d",
    ],
    [
      [
        "s start",
        "d dec NightSensor",
        "f1 sub Flash",
        "f2 sub Flash",
        "g wait 3",
        "f out Foghorn 1",
        "fw wait 2",
        "f0 out Foghorn 0",
        "z out Lamp 0",
        "x start Flash",
        "xa out Lamp 1",
        "xw wait 0.3",
        "xb out Lamp 0",
        "xw2 wait 0.3",
        "xe end",
      ],
      "s>d d.y>f1 f1>f2 f2>g g>f f>fw fw>f0 f0>d d.n>z z>d x>xa xa>xw xw>xb xb>xw2 xw2>xe",
    ],
    [
      [
        "s start",
        "d dec NightSensor",
        "f1 sub Flash",
        "f2 sub Flash",
        "f3 sub Flash",
        "h sub SoundFoghorn",
        "z out Lamp 0",
        "x start Flash",
        "xa out Lamp 1",
        "xw wait 1",
        "xb out Lamp 0",
        "xw2 wait 1",
        "xe end",
        "y start SoundFoghorn",
        "ya out Foghorn 1",
        "yw wait 2",
        "yb out Foghorn 0",
        "ye end",
      ],
      "s>d d.y>f1 f1>f2 f2>f3 f3>h h>d d.n>z z>d x>xa xa>xw xw>xb xb>xw2 xw2>xe y>ya ya>yw yw>yb yb>ye",
    ],
  ],
  cross: [
    [["s start", "g out GreenLight 1 RedMan 1", "e end"], "s>g g>e"],
    [
      [
        "s start",
        "g out GreenLight 1 AmberLight 0 RedLight 0 RedMan 1",
        "w1 wait 2",
        "a out GreenLight 0 AmberLight 1",
        "w2 wait 2",
        "r out AmberLight 0 RedLight 1",
        "w3 wait 2",
      ],
      "s>g g>w1 w1>a a>w2 w2>r r>w3 w3>g",
    ],
    [
      [
        "s start",
        "g out GreenLight 1 AmberLight 0 RedLight 0 RedMan 1",
        "d dec CrossButton",
        "a out GreenLight 0 AmberLight 1",
        "w2 wait 2",
        "r out AmberLight 0 RedLight 1",
        "w3 wait 2",
      ],
      "s>g g>d d.n>d d.y>a a>w2 w2>r r>w3 w3>g",
    ],
    [
      [
        "s start",
        "g out GreenLight 1 AmberLight 0 RedLight 0 RedMan 1",
        "d dec CrossButton",
        "a out GreenLight 0 AmberLight 1",
        "w2 wait 2",
        "r out AmberLight 0 RedLight 1",
        "w3 wait 1",
        "m out RedMan 0 GreenMan 1",
        "w4 wait 5",
        "m0 out GreenMan 0 RedMan 1",
        "w5 wait 1",
        "ra out AmberLight 1",
        "w6 wait 2",
      ],
      "s>g g>d d.n>d d.y>a a>w2 w2>r r>w3 w3>m m>w4 w4>m0 m0>w5 w5>ra ra>w6 w6>g",
    ],
    [
      [
        "s start",
        "g out GreenLight 1 AmberLight 0 RedLight 0 RedMan 1",
        "d dec CrossButton",
        "a out GreenLight 0 AmberLight 1",
        "w2 wait 2",
        "r out AmberLight 0 RedLight 1",
        "w3 wait 1",
        "m out RedMan 0 GreenMan 1",
        "w4 wait 4",
        "f1 out GreenMan 0",
        "q1 wait 0.5",
        "n1 out GreenMan 1",
        "p1 wait 0.5",
        "f2 out GreenMan 0",
        "q2 wait 0.5",
        "n2 out GreenMan 1",
        "p2 wait 0.5",
        "f3 out GreenMan 0",
        "q3 wait 0.5",
        "n3 out GreenMan 1",
        "p3 wait 0.5",
        "f4 out GreenMan 0",
        "q4 wait 0.5",
        "n4 out GreenMan 1",
        "p4 wait 0.5",
        "m0 out GreenMan 0 RedMan 1",
        "w5 wait 1",
        "ra out AmberLight 1",
        "w6 wait 2",
      ],
      "s>g g>d d.n>d d.y>a a>w2 w2>r r>w3 w3>m m>w4 w4>f1 f1>q1 q1>n1 n1>p1 p1>f2 f2>q2 q2>n2 n2>p2 p2>f3 f3>q3 q3>n3 n3>p3 p3>f4 f4>q4 q4>n4 n4>p4 p4>m0 m0>w5 w5>ra ra>w6 w6>g",
    ],
    [
      [
        "s start",
        "g out GreenLight 1 AmberLight 0 RedLight 0 RedMan 1",
        "d dec CrossButton",
        "a out GreenLight 0 AmberLight 1",
        "w2 wait 2",
        "r out AmberLight 0 RedLight 1",
        "w3 wait 1",
        "m out RedMan 0 GreenMan 1",
        "w4 wait 4",
        "f1 sub FlashGreenMan",
        "f2 sub FlashGreenMan",
        "f3 sub FlashGreenMan",
        "f4 sub FlashGreenMan",
        "m0 out GreenMan 0 RedMan 1",
        "w5 wait 1",
        "ra out AmberLight 1",
        "w6 wait 2",
        "x start FlashGreenMan",
        "x1 out GreenMan 0",
        "x2 wait 0.5",
        "x3 out GreenMan 1",
        "x4 wait 0.5",
        "xe end",
      ],
      "s>g g>d d.n>d d.y>a a>w2 w2>r r>w3 w3>m m>w4 w4>f1 f1>f2 f2>f3 f3>f4 f4>m0 m0>w5 w5>ra ra>w6 w6>g x>x1 x1>x2 x2>x3 x3>x4 x4>xe",
    ],
    [
      [
        "s start",
        "g out GreenLight 1 RedMan 1",
        "d dec CrossButton",
        "sc sub StopCars",
        "w3 wait 1",
        "m out RedMan 0 GreenMan 1",
        "w4 wait 5",
        "m0 out GreenMan 0 RedMan 1",
        "w5 wait 1",
        "gc sub StartCars",
        "x start StopCars",
        "x1 out GreenLight 0 AmberLight 1",
        "x2 wait 2",
        "x3 out AmberLight 0 RedLight 1",
        "xe end",
        "y start StartCars",
        "y1 out AmberLight 1",
        "y2 wait 2",
        "y3 out RedLight 0 AmberLight 0 GreenLight 1",
        "ye end",
      ],
      "s>g g>d d.n>d d.y>sc sc>w3 w3>m m>w4 w4>m0 m0>w5 w5>gc gc>d x>x1 x1>x2 x2>x3 x3>xe y>y1 y1>y2 y2>y3 y3>ye",
    ],
  ],
  green: [
    [
      ["s start", "d cond Temperature<18", "h out Heater 1", "h0 out Heater 0"],
      "s>d d.y>h h>d d.n>h0 h0>d",
    ],
    [
      [
        "s start",
        "d1 cond Temperature<18",
        "h out Heater 1 Fan 0",
        "d2 cond Temperature>26",
        "f out Fan 1 Heater 0",
        "o out Heater 0 Fan 0",
      ],
      "s>d1 d1.y>h h>d1 d1.n>d2 d2.y>f f>d1 d2.n>o o>d1",
    ],
    "EX",
    [
      [
        "s start",
        "d1 cond Temperature<18",
        "h out Heater 1 Fan 0",
        "d2 cond Temperature>26",
        "f out Fan 1 Heater 0",
        "o out Heater 0 Fan 0",
        "d3 cond SoilMoisture<40",
        "sp out Sprinkler 1",
        "w3 wait 3",
        "s0 out Sprinkler 0",
        "w5 wait 5",
      ],
      "s>d1 d1.y>h d1.n>d2 d2.y>f d2.n>o h>d3 f>d3 o>d3 d3.y>sp sp>w3 w3>s0 s0>w5 w5>d1 d3.n>d1",
    ],
    [
      [
        "s start",
        "d0 cond Temperature>30",
        "hw out Fan 1 Heater 0 Sprinkler 1",
        "hw2 wait 2",
        "hw3 out Sprinkler 0",
        "d1 cond Temperature<18",
        "h out Heater 1 Fan 0",
        "d2 cond Temperature>26",
        "f out Fan 1 Heater 0",
        "o out Heater 0 Fan 0",
        "d3 cond SoilMoisture<40",
        "sp out Sprinkler 1",
        "w3 wait 3",
        "s0 out Sprinkler 0",
        "w5 wait 5",
      ],
      "s>d0 d0.y>hw hw>hw2 hw2>hw3 hw3>d0 d0.n>d1 d1.y>h d1.n>d2 d2.y>f d2.n>o h>d3 f>d3 o>d3 d3.y>sp sp>w3 w3>s0 s0>w5 w5>d0 d3.n>d0",
    ],
    [
      [
        "s start",
        "h sub Heating",
        "x start Heating",
        "d1 cond Temperature<18",
        "a out Heater 1 Fan 0",
        "d2 cond Temperature>26",
        "b out Fan 1 Heater 0",
        "c out Heater 0 Fan 0",
        "xe end",
      ],
      "s>h h>h x>d1 d1.y>a d1.n>d2 d2.y>b d2.n>c a>xe b>xe c>xe",
    ],
    [
      [
        "s start",
        "h sub Heating",
        "wt sub Watering",
        "x start Heating",
        "d1 cond Temperature<18",
        "a out Heater 1 Fan 0",
        "d2 cond Temperature>26",
        "b out Fan 1 Heater 0",
        "c out Heater 0 Fan 0",
        "xe end",
        "y start Watering",
        "d3 cond SoilMoisture<40",
        "sp out Sprinkler 1",
        "s0 out Sprinkler 0",
        "yw wait 1",
        "ye end",
      ],
      "s>h h>wt wt>h x>d1 d1.y>a d1.n>d2 d2.y>b d2.n>c a>xe b>xe c>xe y>d3 d3.y>sp d3.n>s0 sp>yw s0>yw yw>ye",
    ],
  ],
  carpark: [
    [["s start", "r out RedLight 1 GreenLight 0 BarrierUp 0 FullSign 0", "e end"], "s>r r>e"],
    "EX",
    "EX",
    [
      [
        "s start",
        "r out RedLight 1 GreenLight 0 BarrierUp 0",
        "d dec CarSensor",
        "t dec TicketButton",
        "g out RedLight 0 GreenLight 1 BarrierUp 1",
        "k dec CarSensor",
        "w wait 1",
      ],
      "s>r r>d d.n>d d.y>t t.n>d t.y>g g>k k.y>k k.n>w w>r",
    ],
    [
      [
        "s start",
        "r out RedLight 1 GreenLight 0 BarrierUp 0",
        "f dec FullSensor",
        "fs out FullSign 1",
        "fo out FullSign 0",
        "d dec CarSensor",
        "t dec TicketButton",
        "g out RedLight 0 GreenLight 1 BarrierUp 1",
        "k dec CarSensor",
        "w wait 1",
      ],
      "s>r r>f f.y>fs fs>f f.n>fo fo>d d.n>f d.y>t t.n>f t.y>g g>k k.y>k k.n>w w>r",
    ],
    [
      [
        "s start",
        "r out RedLight 1 GreenLight 0 BarrierUp 0",
        "d dec CarSensor",
        "t dec TicketButton",
        "li sub LetCarIn",
        "x start LetCarIn",
        "g out RedLight 0 GreenLight 1 BarrierUp 1",
        "k dec CarSensor",
        "w wait 1",
        "xe end",
      ],
      "s>r r>d d.n>d d.y>t t.n>d t.y>li li>r x>g g>k k.y>k k.n>w w>xe",
    ],
    [
      [
        "s start",
        "r out RedLight 1 GreenLight 0 BarrierUp 0",
        "d dec CarSensor",
        "t dec TicketButton",
        "li sub LetCarIn",
        "x start LetCarIn",
        "g out RedLight 0 GreenLight 1 BarrierUp 1",
        "fg sub FlashGreen",
        "k dec CarSensor",
        "w wait 1",
        "xe end",
        "y start FlashGreen",
        "y1 out GreenLight 0",
        "y2 wait 0.3",
        "y3 out GreenLight 1",
        "y4 wait 0.3",
        "y5 out GreenLight 0",
        "y6 wait 0.3",
        "y7 out GreenLight 1",
        "y8 wait 0.3",
        "y9 out GreenLight 0",
        "ya wait 0.3",
        "yb out GreenLight 1",
        "ye end",
      ],
      "s>r r>d d.n>d d.y>t t.n>d t.y>li li>r x>g g>fg fg>k k.y>k k.n>w w>xe y>y1 y1>y2 y2>y3 y3>y4 y4>y5 y5>y6 y6>y7 y7>y8 y8>y9 y9>ya ya>yb yb>ye",
    ],
  ],
  doors: [
    [
      [
        "s start",
        "c out DoorMotor 0 WarningLight 0",
        "d dec OutsideSensor",
        "o out DoorMotor 1",
        "w wait 3",
      ],
      "s>c c>d d.y>o o>w w>c d.n>d",
    ],
    "EX",
    "EX",
    [
      [
        "s start",
        "c out DoorMotor 0 WarningLight 0",
        "d1 dec OutsideSensor",
        "d2 dec InsideSensor",
        "o out DoorMotor 1 WarningLight 1",
        "k1 dec OutsideSensor",
        "k2 dec InsideSensor",
        "w wait 2",
      ],
      "s>c c>d1 d1.y>o d1.n>d2 d2.y>o d2.n>d1 o>k1 k1.y>k1 k1.n>k2 k2.y>k1 k2.n>w w>c",
    ],
    [
      [
        "s start",
        "c out DoorMotor 0 WarningLight 0",
        "d1 dec OutsideSensor",
        "d2 dec InsideSensor",
        "o out DoorMotor 1",
        "k1 dec OutsideSensor",
        "k2 dec InsideSensor",
        "f0 out WarningLight 0",
        "q wait 0.5",
        "f1 out WarningLight 1",
        "q2 wait 0.5",
        "w wait 2",
      ],
      "s>c c>d1 d1.y>o d1.n>d2 d2.y>o d2.n>d1 o>f1 f1>q2 q2>k1 k1.y>f0 k1.n>k2 k2.y>f0 k2.n>w f0>q q>f1 w>c",
    ],
    [
      [
        "s start",
        "c out DoorMotor 0 WarningLight 0",
        "d1 dec OutsideSensor",
        "d2 dec InsideSensor",
        "od sub OpenDoors",
        "x start OpenDoors",
        "o out DoorMotor 1 WarningLight 1",
        "k1 dec OutsideSensor",
        "k2 dec InsideSensor",
        "w wait 2",
        "xe end",
      ],
      "s>c c>d1 d1.y>od d1.n>d2 d2.y>od d2.n>d1 od>c x>o o>k1 k1.y>k1 k1.n>k2 k2.y>k1 k2.n>w w>xe",
    ],
  ],
  alarm: [
    [
      ["s start", "d dec AlarmSet", "a out ArmedLight 1", "b out ArmedLight 0"],
      "s>d d.y>a a>d d.n>b b>d",
    ],
    "EX",
    "EX",
    "EX",
    [
      [
        "s start",
        "o out Siren 0 Lights 0 ArmedLight 0",
        "d1 dec AlarmSet",
        "sl out ArmedLight 1",
        "d2 dec DoorSensor",
        "d3 dec MotionSensor",
        "ed wait 10",
        "c dec AlarmSet",
        "al out Siren 1 Lights 1",
        "w1 wait 1",
        "a0 out Siren 0",
        "w2 wait 1",
        "d4 dec AlarmSet",
      ],
      "s>o o>d1 d1.y>sl d1.n>o sl>d2 d2.y>ed d2.n>d3 d3.y>ed d3.n>d1 ed>c c.y>al c.n>o al>w1 w1>a0 a0>w2 w2>d4 d4.y>al d4.n>o",
    ],
    [
      [
        "s start",
        "o out Siren 0 Lights 0 ArmedLight 0",
        "d1 dec AlarmSet",
        "sl out ArmedLight 1",
        "d2 dec DoorSensor",
        "d3 dec MotionSensor",
        "sa sub SoundAlarm",
        "x start SoundAlarm",
        "al out Siren 1 Lights 1",
        "w1 wait 1",
        "a0 out Siren 0",
        "w2 wait 1",
        "d4 dec AlarmSet",
        "xe end",
      ],
      "s>o o>d1 d1.y>sl d1.n>o sl>d2 d2.y>sa d2.n>d3 d3.y>sa d3.n>d1 sa>o x>al al>w1 w1>a0 a0>w2 w2>d4 d4.y>al d4.n>xe",
    ],
    [
      [
        "s start",
        "o out Siren 0 Lights 0 ArmedLight 0",
        "d1 dec AlarmSet",
        "sl out ArmedLight 1",
        "d2 dec DoorSensor",
        "d3 dec MotionSensor",
        "ed sub EntryDelay",
        "c dec AlarmSet",
        "sa sub SoundAlarm",
        "x start SoundAlarm",
        "al out Siren 1 Lights 1",
        "w1 wait 1",
        "a0 out Siren 0",
        "w2 wait 1",
        "d4 dec AlarmSet",
        "xe end",
        "y start EntryDelay",
        "y1 wait 10",
        "ye end",
      ],
      "s>o o>d1 d1.y>sl d1.n>o sl>d2 d2.y>ed d2.n>d3 d3.y>ed d3.n>d1 ed>c c.y>sa c.n>o sa>o x>al al>w1 w1>a0 a0>w2 w2>d4 d4.y>al d4.n>xe y>y1 y1>ye",
    ],
  ],
  wash: [
    [
      ["s start", "d1 dec DoorClosed", "d2 dec StartButton", "l out DoorLock 1", "e end"],
      "s>d1 d1.n>d1 d1.y>d2 d2.n>d1 d2.y>l l>e",
    ],
    "EX",
    "EX",
    "EX",
    [
      [
        "s start",
        "d1 dec DoorClosed",
        "d2 dec StartButton",
        "l out DoorLock 1 WaterValve 1",
        "c1 cond WaterLevel>=80",
        "h out WaterValve 0 Heater 1",
        "c2 cond Temperature>=40",
        "m out Heater 0 DrumMotor 1",
        "w wait 5",
        "p out DrumMotor 0 DrainPump 1",
        "c3 cond WaterLevel<=5",
        "r out DrainPump 0 WaterValve 1",
        "c4 cond WaterLevel>=80",
        "m2 out WaterValve 0 DrumMotor 1",
        "w2 wait 5",
        "p2 out DrumMotor 0 DrainPump 1",
        "c5 cond WaterLevel<=5",
        "e out DrainPump 0 DoorLock 0",
      ],
      "s>d1 d1.y>d2 d1.n>d1 d2.y>l d2.n>d1 l>c1 c1.y>h c1.n>c1 h>c2 c2.y>m c2.n>c2 m>w w>p p>c3 c3.y>r c3.n>c3 r>c4 c4.y>m2 c4.n>c4 m2>w2 w2>p2 p2>c5 c5.y>e c5.n>c5 e>d1",
    ],
    [
      [
        "s start",
        "d1 dec DoorClosed",
        "d2 dec StartButton",
        "l out DoorLock 1",
        "f sub Fill",
        "sp sub Spin",
        "dr sub Drain",
        "u out DoorLock 0",
        "x start Fill",
        "x1 out WaterValve 1",
        "x2 cond WaterLevel>=80",
        "x3 out WaterValve 0",
        "xe end",
        "y start Spin",
        "y1 out DrumMotor 1",
        "y2 wait 5",
        "y3 out DrumMotor 0",
        "ye end",
        "z start Drain",
        "z1 out DrainPump 1",
        "z2 cond WaterLevel<=5",
        "z3 out DrainPump 0",
        "ze end",
      ],
      "s>d1 d1.n>d1 d1.y>d2 d2.n>d1 d2.y>l l>f f>sp sp>dr dr>u u>d1 x>x1 x1>x2 x2.n>x2 x2.y>x3 x3>xe y>y1 y1>y2 y2>y3 y3>ye z>z1 z1>z2 z2.n>z2 z2.y>z3 z3>ze",
    ],
    [
      [
        "s start",
        "d1 dec DoorClosed",
        "d2 dec StartButton",
        "l out DoorLock 1",
        "f sub Fill",
        "h out Heater 1",
        "c2 cond Temperature>=40",
        "h0 out Heater 0",
        "sp sub Spin",
        "dr sub Drain",
        "f2 sub Fill",
        "sp2 sub Spin",
        "dr2 sub Drain",
        "u out DoorLock 0",
        "x start Fill",
        "x1 out WaterValve 1",
        "x2 cond WaterLevel>=80",
        "x3 out WaterValve 0",
        "xe end",
        "y start Spin",
        "y1 out DrumMotor 1",
        "y2 wait 5",
        "y3 out DrumMotor 0",
        "ye end",
        "z start Drain",
        "z1 out DrainPump 1",
        "z2 cond WaterLevel<=5",
        "z3 out DrainPump 0",
        "ze end",
      ],
      "s>d1 d1.n>d1 d1.y>d2 d2.n>d1 d2.y>l l>f f>h h>c2 c2.n>c2 c2.y>h0 h0>sp sp>dr dr>f2 f2>sp2 sp2>dr2 dr2>u u>d1 x>x1 x1>x2 x2.n>x2 x2.y>x3 x3>xe y>y1 y1>y2 y2>y3 y3>ye z>z1 z1>z2 z2.n>z2 z2.y>z3 z3>ze",
    ],
  ],
  lift: [
    [["s start", "c out Doors 1", "w wait 2", "c0 out Doors 0", "e end"], "s>c c>w w>c0 c0>e"],
    "EX",
    "EX",
    [
      [
        "s start",
        "c out Doors 1",
        "w wait 2",
        "c0 out Doors 0",
        "d2 dec Call2",
        "u out MotorUp 1",
        "a2 dec LiftAt2",
        "us out MotorUp 0",
        "d0 dec CallG",
        "dn out MotorDown 1",
        "a0 dec LiftAtG",
        "ds out MotorDown 0",
        "d1 dec Call1",
        "g0 dec LiftAtG",
        "u1 out MotorUp 1",
        "b1 dec LiftAt1",
        "u1s out MotorUp 0",
        "m1 out MotorDown 1",
        "b2 dec LiftAt1",
        "m1s out MotorDown 0",
      ],
      "s>c c>w w>c0 c0>d2 d2.y>u u>a2 a2.n>a2 a2.y>us us>c d2.n>d0 d0.y>dn dn>a0 a0.n>a0 a0.y>ds ds>c d0.n>d1 d1.n>d2 d1.y>g0 g0.y>u1 u1>b1 b1.n>b1 b1.y>u1s u1s>c g0.n>m1 m1>b2 b2.n>b2 b2.y>m1s m1s>c",
    ],
    [
      [
        "s start",
        "c out Doors 1",
        "w wait 2",
        "c0 out Doors 0",
        "d2 dec Call2",
        "u out MotorUp 1",
        "a2 dec LiftAt2",
        "us out MotorUp 0",
        "d0 dec CallG",
        "dn out MotorDown 1",
        "a0 dec LiftAtG",
        "ds out MotorDown 0",
        "d1 dec Call1",
        "g0 dec LiftAtG",
        "u1 out MotorUp 1",
        "b1 dec LiftAt1",
        "u1s out MotorUp 0",
        "m1 out MotorDown 1",
        "b2 dec LiftAt1",
        "m1s out MotorDown 0",
      ],
      "s>c c>w w>c0 c0>d2 d2.y>u u>a2 a2.n>a2 a2.y>us us>c d2.n>d0 d0.y>dn dn>a0 a0.n>a0 a0.y>ds ds>c d0.n>d1 d1.n>d2 d1.y>g0 g0.y>u1 u1>b1 b1.n>b1 b1.y>u1s u1s>c g0.n>m1 m1>b2 b2.n>b2 b2.y>m1s m1s>c",
    ],
    [
      [
        "s start",
        "c out Doors 1",
        "w wait 2",
        "c0 out Doors 0",
        "d2 dec Call2",
        "g2 sub GoTo2",
        "d0 dec CallG",
        "g0 sub GoToG",
        "x start GoTo2",
        "x1 out MotorUp 1",
        "x2 dec LiftAt2",
        "x3 out MotorUp 0",
        "xe end",
        "y start GoToG",
        "y1 out MotorDown 1",
        "y2 dec LiftAtG",
        "y3 out MotorDown 0",
        "ye end",
      ],
      "s>c c>w w>c0 c0>d2 d2.y>g2 g2>c d2.n>d0 d0.y>g0 g0>c d0.n>d2 x>x1 x1>x2 x2.n>x2 x2.y>x3 x3>xe y>y1 y1>y2 y2.n>y2 y2.y>y3 y3>ye",
    ],
    [
      [
        "s start",
        "c out Doors 1",
        "w wait 2",
        "c0 out Doors 0",
        "d2 dec Call2",
        "g2 sub GoTo2",
        "d0 dec CallG",
        "g0 sub GoToG",
        "d1 dec Call1",
        "g1 sub GoTo1",
        "x start GoTo2",
        "x1 out MotorUp 1",
        "x2 dec LiftAt2",
        "x3 out MotorUp 0",
        "xe end",
        "y start GoToG",
        "y1 out MotorDown 1",
        "y2 dec LiftAtG",
        "y3 out MotorDown 0",
        "ye end",
        "z start GoTo1",
        "z0 dec LiftAtG",
        "z1 out MotorUp 1",
        "z2 dec LiftAt1",
        "z3 out MotorUp 0 MotorDown 0",
        "z4 out MotorDown 1",
        "ze end",
      ],
      "s>c c>w w>c0 c0>d2 d2.y>g2 g2>c d2.n>d0 d0.y>g0 g0>c d0.n>d1 d1.y>g1 g1>c d1.n>d2 x>x1 x1>x2 x2.n>x2 x2.y>x3 x3>xe y>y1 y1>y2 y2.n>y2 y2.y>y3 y3>ye z>z0 z0.y>z1 z0.n>z4 z1>z2 z4>z2 z2.n>z2 z2.y>z3 z3>ze",
    ],
  ],
  rail: [
    [["s start", "o out Amber 0 RedLeft 0 RedRight 0 BarrierDown 0", "e end"], "s>o o>e"],
    [
      [
        "s start",
        "o out Amber 0 RedLeft 0 RedRight 0 BarrierDown 0",
        "d dec TrainSensor",
        "b out BarrierDown 1",
        "c dec TrainSensor",
      ],
      "s>o o>d d.n>d d.y>b b>c c.y>c c.n>o",
    ],
    [
      [
        "s start",
        "o out Amber 0 RedLeft 0 RedRight 0 BarrierDown 0",
        "d dec TrainSensor",
        "a out Amber 1",
        "w wait 3",
        "b out Amber 0 BarrierDown 1",
        "c dec TrainSensor",
      ],
      "s>o o>d d.n>d d.y>a a>w w>b b>c c.y>c c.n>o",
    ],
    "EX",
    "EX",
    [
      [
        "s start",
        "o out Amber 0 RedLeft 0 RedRight 0 BarrierDown 0",
        "d dec TrainSensor",
        "a out Amber 1",
        "w wait 3",
        "b out Amber 0 BarrierDown 1",
        "f sub FlashReds",
        "c dec TrainSensor",
        "x start FlashReds",
        "x1 out RedLeft 1 RedRight 0",
        "x2 wait 0.5",
        "x3 out RedLeft 0 RedRight 1",
        "x4 wait 0.5",
        "xe end",
      ],
      "s>o o>d d.n>d d.y>a a>w w>b b>f f>c c.y>f c.n>o x>x1 x1>x2 x2>x3 x3>x4 x4>xe",
    ],
    [
      [
        "s start",
        "o sub OpenCrossing",
        "d dec TrainSensor",
        "cc sub CloseCrossing",
        "f1 out RedLeft 1 RedRight 0",
        "w1 wait 0.5",
        "f2 out RedLeft 0 RedRight 1",
        "w2 wait 0.5",
        "c dec TrainSensor",
        "x start CloseCrossing",
        "x1 out Amber 1",
        "x2 wait 3",
        "x3 out Amber 0 BarrierDown 1",
        "xe end",
        "y start OpenCrossing",
        "y1 out Amber 0 RedLeft 0 RedRight 0 BarrierDown 0",
        "ye end",
      ],
      "s>o o>d d.n>d d.y>cc cc>f1 f1>w1 w1>f2 f2>w2 w2>c c.y>f1 c.n>o x>x1 x1>x2 x2>x3 x3>xe y>y1 y1>ye",
    ],
  ],
};
let teachOK = false;
const TCODE = 4224957376;
const tHash = (t) => {
  let h = 7;
  for (const c of String(t).trim().toUpperCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
};
const BUGS = {
  light: [
    {
      t: "Stuck on",
      d: "The lamp should flash on and off, but it comes on and never goes off.",
      h: "Look at each Output block. Does one of them switch the lamp the wrong way?",
      b: [
        ["s start", "a out Lamp 1", "w wait 1", "b out Lamp 1", "w2 wait 1"],
        "s>a a>w w>b b>w2 w2>a",
      ],
      f: [
        ["s start", "a out Lamp 1", "w wait 1", "b out Lamp 0", "w2 wait 1"],
        "s>a a>w w>b b>w2 w2>a",
      ],
      chk: 1,
    },
    {
      t: "Daytime lighthouse",
      d: "The lamp flashes during the day and stays dark at night.",
      h: "Check which way the Yes and No arrows go from the NightSensor decision.",
      b: [
        [
          "s start",
          "d dec NightSensor",
          "a out Lamp 1",
          "w wait 1",
          "b out Lamp 0",
          "w2 wait 1",
          "z out Lamp 0",
        ],
        "s>d d.n>a a>w w>b b>w2 w2>d d.y>z z>d",
      ],
      f: [
        [
          "s start",
          "d dec NightSensor",
          "a out Lamp 1",
          "w wait 1",
          "b out Lamp 0",
          "w2 wait 1",
          "z out Lamp 0",
        ],
        "s>d d.y>a a>w w>b b>w2 w2>d d.n>z z>d",
      ],
      chk: 2,
    },
  ],
  cross: [
    {
      t: "Dangerous crossing",
      d: "The green man appears while the cars still have a green light!",
      h: "When the lights change to amber, is anything left switched on that should be off?",
      b: [
        [
          "s start",
          "g out GreenLight 1 AmberLight 0 RedLight 0 RedMan 1",
          "d dec CrossButton",
          "a out AmberLight 1",
          "w2 wait 2",
          "r out AmberLight 0 RedLight 1",
          "w3 wait 1",
          "m out RedMan 0 GreenMan 1",
          "w4 wait 5",
          "m0 out GreenMan 0 RedMan 1",
          "w5 wait 1",
          "ra out AmberLight 1",
          "w6 wait 2",
        ],
        "s>g g>d d.n>d d.y>a a>w2 w2>r r>w3 w3>m m>w4 w4>m0 m0>w5 w5>ra ra>w6 w6>g",
      ],
      f: [
        [
          "s start",
          "g out GreenLight 1 AmberLight 0 RedLight 0 RedMan 1",
          "d dec CrossButton",
          "a out GreenLight 0 AmberLight 1",
          "w2 wait 2",
          "r out AmberLight 0 RedLight 1",
          "w3 wait 1",
          "m out RedMan 0 GreenMan 1",
          "w4 wait 5",
          "m0 out GreenMan 0 RedMan 1",
          "w5 wait 1",
          "ra out AmberLight 1",
          "w6 wait 2",
        ],
        "s>g g>d d.n>d d.y>a a>w2 w2>r r>w3 w3>m m>w4 w4>m0 m0>w5 w5>ra ra>w6 w6>g",
      ],
      chk: 3,
    },
    {
      t: "Impatient lights",
      d: "The lights change even when nobody has pressed the button.",
      h: "Follow the No arrow from the CrossButton decision. Where should it go?",
      b: [
        [
          "s start",
          "g out GreenLight 1 AmberLight 0 RedLight 0 RedMan 1",
          "d dec CrossButton",
          "a out GreenLight 0 AmberLight 1",
          "w2 wait 2",
          "r out AmberLight 0 RedLight 1",
          "w3 wait 2",
        ],
        "s>g g>d d.n>a d.y>a a>w2 w2>r r>w3 w3>g",
      ],
      f: [
        [
          "s start",
          "g out GreenLight 1 AmberLight 0 RedLight 0 RedMan 1",
          "d dec CrossButton",
          "a out GreenLight 0 AmberLight 1",
          "w2 wait 2",
          "r out AmberLight 0 RedLight 1",
          "w3 wait 2",
        ],
        "s>g g>d d.n>d d.y>a a>w2 w2>r r>w3 w3>g",
      ],
      chk: 2,
    },
  ],
  green: [
    {
      t: "Too hot to handle",
      d: "The heater comes on when it’s warm and goes off when it’s cold.",
      h: "Read the decision out loud. Is the comparison the right way round?",
      b: [
        ["s start", "d cond Temperature>18", "h out Heater 1", "h0 out Heater 0"],
        "s>d d.y>h h>d d.n>h0 h0>d",
      ],
      f: [
        ["s start", "d cond Temperature<18", "h out Heater 1", "h0 out Heater 0"],
        "s>d d.y>h h>d d.n>h0 h0>d",
      ],
      chk: 0,
    },
    {
      t: "Swamp",
      d: "Once the sprinkler starts, it never stops.",
      h: "Look at the block after the 3 second wait.",
      b: [
        [
          "s start",
          "d1 cond Temperature<18",
          "h out Heater 1 Fan 0",
          "d2 cond Temperature>26",
          "f out Fan 1 Heater 0",
          "o out Heater 0 Fan 0",
          "d3 cond SoilMoisture<40",
          "sp out Sprinkler 1",
          "w3 wait 3",
          "s0 out Sprinkler 1",
          "w5 wait 5",
        ],
        "s>d1 d1.y>h d1.n>d2 d2.y>f d2.n>o h>d3 f>d3 o>d3 d3.y>sp sp>w3 w3>s0 s0>w5 w5>d1 d3.n>d1",
      ],
      f: [
        [
          "s start",
          "d1 cond Temperature<18",
          "h out Heater 1 Fan 0",
          "d2 cond Temperature>26",
          "f out Fan 1 Heater 0",
          "o out Heater 0 Fan 0",
          "d3 cond SoilMoisture<40",
          "sp out Sprinkler 1",
          "w3 wait 3",
          "s0 out Sprinkler 0",
          "w5 wait 5",
        ],
        "s>d1 d1.y>h d1.n>d2 d2.y>f d2.n>o h>d3 f>d3 o>d3 d3.y>sp sp>w3 w3>s0 s0>w5 w5>d1 d3.n>d1",
      ],
      chk: 3,
    },
  ],
  carpark: [
    {
      t: "Free parking",
      d: "The barrier lifts even when the driver hasn’t pressed the ticket button.",
      h: "Follow the No arrow from the TicketButton decision.",
      b: [
        [
          "s start",
          "r out RedLight 1 GreenLight 0 BarrierUp 0",
          "d dec CarSensor",
          "t dec TicketButton",
          "g out RedLight 0 GreenLight 1 BarrierUp 1",
          "w wait 4",
        ],
        "s>r r>d d.n>d d.y>t t.n>g t.y>g g>w w>r",
      ],
      f: [
        [
          "s start",
          "r out RedLight 1 GreenLight 0 BarrierUp 0",
          "d dec CarSensor",
          "t dec TicketButton",
          "g out RedLight 0 GreenLight 1 BarrierUp 1",
          "w wait 4",
        ],
        "s>r r>d d.n>d d.y>t t.n>d t.y>g g>w w>r",
      ],
      chk: 2,
    },
    {
      t: "Crunch!",
      d: "The barrier comes down on top of the car if it is slow to drive through.",
      h: "The flowchart lowers the barrier after a fixed time. It should wait until the CarSensor is OFF. You may need to add a Decision.",
      b: [
        [
          "s start",
          "r out RedLight 1 GreenLight 0 BarrierUp 0",
          "d dec CarSensor",
          "t dec TicketButton",
          "g out RedLight 0 GreenLight 1 BarrierUp 1",
          "w wait 1",
        ],
        "s>r r>d d.n>d d.y>t t.n>d t.y>g g>w w>r",
      ],
      f: [
        [
          "s start",
          "r out RedLight 1 GreenLight 0 BarrierUp 0",
          "d dec CarSensor",
          "t dec TicketButton",
          "g out RedLight 0 GreenLight 1 BarrierUp 1",
          "w wait 1",
          "k dec CarSensor",
        ],
        "s>r r>d d.n>d d.y>t t.n>d t.y>g g>k k.y>k k.n>w w>r",
      ],
      chk: 3,
    },
  ],
  doors: [
    {
      t: "Slam!",
      d: "The doors open but shut again straight away.",
      h: "How long does the Process block wait?",
      b: [
        [
          "s start",
          "c out DoorMotor 0 WarningLight 0",
          "d dec OutsideSensor",
          "o out DoorMotor 1",
          "w wait 0",
        ],
        "s>c c>d d.y>o o>w w>c d.n>d",
      ],
      f: [
        [
          "s start",
          "c out DoorMotor 0 WarningLight 0",
          "d dec OutsideSensor",
          "o out DoorMotor 1",
          "w wait 3",
        ],
        "s>c c>d d.y>o o>w w>c d.n>d",
      ],
      chk: 0,
    },
    {
      t: "Trapped",
      d: "Customers inside the shop can’t get the doors to open.",
      h: "Follow the Yes arrow from the InsideSensor decision.",
      b: [
        [
          "s start",
          "c out DoorMotor 0 WarningLight 0",
          "d1 dec OutsideSensor",
          "d2 dec InsideSensor",
          "o out WarningLight 1 DoorMotor 1",
          "w wait 3",
        ],
        "s>c c>d1 d1.y>o d1.n>d2 d2.y>d1 d2.n>d1 o>w w>c",
      ],
      f: [
        [
          "s start",
          "c out DoorMotor 0 WarningLight 0",
          "d1 dec OutsideSensor",
          "d2 dec InsideSensor",
          "o out WarningLight 1 DoorMotor 1",
          "w wait 3",
        ],
        "s>c c>d1 d1.y>o d1.n>d2 d2.y>o d2.n>d1 o>w w>c",
      ],
      chk: 1,
    },
  ],
  alarm: [
    {
      t: "False alarm",
      d: "The siren goes off when someone opens the door, even when the alarm isn’t set.",
      h: "Check the Yes and No arrows from the first AlarmSet decision.",
      b: [
        [
          "s start",
          "o out Siren 0 Lights 0 ArmedLight 0",
          "d1 dec AlarmSet",
          "sl out ArmedLight 1",
          "d2 dec DoorSensor",
          "d3 dec MotionSensor",
          "al out Siren 1 Lights 1",
          "w1 wait 1",
          "a0 out Siren 0",
          "w2 wait 1",
          "d4 dec AlarmSet",
        ],
        "s>o o>d1 d1.n>sl d1.y>o sl>d2 d2.y>al d2.n>d3 d3.y>al d3.n>d1 al>w1 w1>a0 a0>w2 w2>d4 d4.y>al d4.n>o",
      ],
      f: [
        [
          "s start",
          "o out Siren 0 Lights 0 ArmedLight 0",
          "d1 dec AlarmSet",
          "sl out ArmedLight 1",
          "d2 dec DoorSensor",
          "d3 dec MotionSensor",
          "al out Siren 1 Lights 1",
          "w1 wait 1",
          "a0 out Siren 0",
          "w2 wait 1",
          "d4 dec AlarmSet",
        ],
        "s>o o>d1 d1.y>sl d1.n>o sl>d2 d2.y>al d2.n>d3 d3.y>al d3.n>d1 al>w1 w1>a0 a0>w2 w2>d4 d4.y>al d4.n>o",
      ],
      chk: 1,
    },
    {
      t: "Never-ending siren",
      d: "Once the alarm goes off, unsetting it doesn’t stop the siren.",
      h: "Follow the No arrow from the last AlarmSet decision.",
      b: [
        [
          "s start",
          "o out Siren 0 Lights 0 ArmedLight 0",
          "d1 dec AlarmSet",
          "sl out ArmedLight 1",
          "d2 dec DoorSensor",
          "d3 dec MotionSensor",
          "al out Siren 1 Lights 1",
          "w1 wait 1",
          "a0 out Siren 0",
          "w2 wait 1",
          "d4 dec AlarmSet",
        ],
        "s>o o>d1 d1.y>sl d1.n>o sl>d2 d2.y>al d2.n>d3 d3.y>al d3.n>d1 al>w1 w1>a0 a0>w2 w2>d4 d4.y>al d4.n>al",
      ],
      f: [
        [
          "s start",
          "o out Siren 0 Lights 0 ArmedLight 0",
          "d1 dec AlarmSet",
          "sl out ArmedLight 1",
          "d2 dec DoorSensor",
          "d3 dec MotionSensor",
          "al out Siren 1 Lights 1",
          "w1 wait 1",
          "a0 out Siren 0",
          "w2 wait 1",
          "d4 dec AlarmSet",
        ],
        "s>o o>d1 d1.y>sl d1.n>o sl>d2 d2.y>al d2.n>d3 d3.y>al d3.n>d1 al>w1 w1>a0 a0>w2 w2>d4 d4.y>al d4.n>o",
      ],
      chk: 3,
    },
  ],
  wash: [
    {
      t: "Empty kettle",
      d: "The heater comes on before the drum has filled with water.",
      h: "Look at the first Output block after the door locks.",
      b: [
        [
          "s start",
          "d1 dec DoorClosed",
          "d2 dec StartButton",
          "l out DoorLock 1 WaterValve 1 Heater 1",
          "c1 cond WaterLevel>=80",
          "h out WaterValve 0 Heater 1",
          "c2 cond Temperature>=40",
          "m out Heater 0 DrumMotor 1",
          "w wait 5",
          "p out DrumMotor 0 DrainPump 1",
          "c3 cond WaterLevel<=5",
          "e out DrainPump 0 DoorLock 0",
        ],
        "s>d1 d1.y>d2 d1.n>d1 d2.y>l d2.n>d1 l>c1 c1.y>h c1.n>c1 h>c2 c2.y>m c2.n>c2 m>w w>p p>c3 c3.y>e c3.n>c3 e>d1",
      ],
      f: [
        [
          "s start",
          "d1 dec DoorClosed",
          "d2 dec StartButton",
          "l out DoorLock 1 WaterValve 1",
          "c1 cond WaterLevel>=80",
          "h out WaterValve 0 Heater 1",
          "c2 cond Temperature>=40",
          "m out Heater 0 DrumMotor 1",
          "w wait 5",
          "p out DrumMotor 0 DrainPump 1",
          "c3 cond WaterLevel<=5",
          "e out DrainPump 0 DoorLock 0",
        ],
        "s>d1 d1.y>d2 d1.n>d1 d2.y>l d2.n>d1 l>c1 c1.y>h c1.n>c1 h>c2 c2.y>m c2.n>c2 m>w w>p p>c3 c3.y>e c3.n>c3 e>d1",
      ],
      chk: 2,
    },
    {
      t: "Flood!",
      d: "The water keeps filling until the drum is completely full.",
      h: "Check the number in the WaterLevel decision.",
      b: [
        [
          "s start",
          "d1 dec DoorClosed",
          "d2 dec StartButton",
          "l out DoorLock 1 WaterValve 1",
          "c1 cond WaterLevel>=100",
          "h out WaterValve 0 Heater 1",
          "c2 cond Temperature>=40",
          "m out Heater 0 DrumMotor 1",
          "w wait 5",
          "p out DrumMotor 0 DrainPump 1",
          "c3 cond WaterLevel<=5",
          "e out DrainPump 0 DoorLock 0",
        ],
        "s>d1 d1.y>d2 d1.n>d1 d2.y>l d2.n>d1 l>c1 c1.y>h c1.n>c1 h>c2 c2.y>m c2.n>c2 m>w w>p p>c3 c3.y>e c3.n>c3 e>d1",
      ],
      f: [
        [
          "s start",
          "d1 dec DoorClosed",
          "d2 dec StartButton",
          "l out DoorLock 1 WaterValve 1",
          "c1 cond WaterLevel>=80",
          "h out WaterValve 0 Heater 1",
          "c2 cond Temperature>=40",
          "m out Heater 0 DrumMotor 1",
          "w wait 5",
          "p out DrumMotor 0 DrainPump 1",
          "c3 cond WaterLevel<=5",
          "e out DrainPump 0 DoorLock 0",
        ],
        "s>d1 d1.y>d2 d1.n>d1 d2.y>l d2.n>d1 l>c1 c1.y>h c1.n>c1 h>c2 c2.y>m c2.n>c2 m>w w>p p>c3 c3.y>e c3.n>c3 e>d1",
      ],
      chk: 1,
    },
  ],
  lift: [
    {
      t: "Wrong floor",
      d: "When someone calls from floor 2, the lift stops at floor 1 instead.",
      h: "Which sensor does the lift check while it is going up?",
      b: [
        [
          "s start",
          "c out Doors 1",
          "w wait 2",
          "c0 out Doors 0",
          "d2 dec Call2",
          "u out MotorUp 1",
          "a2 dec LiftAt1",
          "us out MotorUp 0",
          "d0 dec CallG",
          "dn out MotorDown 1",
          "a0 dec LiftAtG",
          "ds out MotorDown 0",
        ],
        "s>c c>w w>c0 c0>d2 d2.y>u u>a2 a2.n>a2 a2.y>us us>c d2.n>d0 d0.y>dn dn>a0 a0.n>a0 a0.y>ds ds>c d0.n>d2",
      ],
      f: [
        [
          "s start",
          "c out Doors 1",
          "w wait 2",
          "c0 out Doors 0",
          "d2 dec Call2",
          "u out MotorUp 1",
          "a2 dec LiftAt2",
          "us out MotorUp 0",
          "d0 dec CallG",
          "dn out MotorDown 1",
          "a0 dec LiftAtG",
          "ds out MotorDown 0",
        ],
        "s>c c>w w>c0 c0>d2 d2.y>u u>a2 a2.n>a2 a2.y>us us>c d2.n>d0 d0.y>dn dn>a0 a0.n>a0 a0.y>ds ds>c d0.n>d2",
      ],
      chk: 1,
    },
    {
      t: "Open doors",
      d: "The lift moves with its doors still open. That’s dangerous!",
      h: "Look at the Output block just before the lift checks the call buttons.",
      b: [
        [
          "s start",
          "c out Doors 1",
          "w wait 2",
          "c0 out Doors 1",
          "d2 dec Call2",
          "u out MotorUp 1",
          "a2 dec LiftAt2",
          "us out MotorUp 0",
          "d0 dec CallG",
          "dn out MotorDown 1",
          "a0 dec LiftAtG",
          "ds out MotorDown 0",
        ],
        "s>c c>w w>c0 c0>d2 d2.y>u u>a2 a2.n>a2 a2.y>us us>c d2.n>d0 d0.y>dn dn>a0 a0.n>a0 a0.y>ds ds>c d0.n>d2",
      ],
      f: [
        [
          "s start",
          "c out Doors 1",
          "w wait 2",
          "c0 out Doors 0",
          "d2 dec Call2",
          "u out MotorUp 1",
          "a2 dec LiftAt2",
          "us out MotorUp 0",
          "d0 dec CallG",
          "dn out MotorDown 1",
          "a0 dec LiftAtG",
          "ds out MotorDown 0",
        ],
        "s>c c>w w>c0 c0>d2 d2.y>u u>a2 a2.n>a2 a2.y>us us>c d2.n>d0 d0.y>dn dn>a0 a0.n>a0 a0.y>ds ds>c d0.n>d2",
      ],
      chk: "liftSafe",
    },
  ],
  rail: [
    {
      t: "Too late!",
      d: "The barrier comes down after the train has already reached the road!",
      h: "How long does the Amber light stay on before the barrier comes down?",
      b: [
        [
          "s start",
          "o out Amber 0 RedLeft 0 RedRight 0 BarrierDown 0",
          "d dec TrainSensor",
          "a out Amber 1",
          "w wait 8",
          "b out Amber 0 BarrierDown 1",
          "f1 out RedLeft 1 RedRight 0",
          "w1 wait 0.5",
          "f2 out RedLeft 0 RedRight 1",
          "w2 wait 0.5",
          "c dec TrainSensor",
        ],
        "s>o o>d d.n>d d.y>a a>w w>b b>f1 f1>w1 w1>f2 f2>w2 w2>c c.y>f1 c.n>o",
      ],
      f: [
        [
          "s start",
          "o out Amber 0 RedLeft 0 RedRight 0 BarrierDown 0",
          "d dec TrainSensor",
          "a out Amber 1",
          "w wait 3",
          "b out Amber 0 BarrierDown 1",
          "f1 out RedLeft 1 RedRight 0",
          "w1 wait 0.5",
          "f2 out RedLeft 0 RedRight 1",
          "w2 wait 0.5",
          "c dec TrainSensor",
        ],
        "s>o o>d d.n>d d.y>a a>w w>b b>f1 f1>w1 w1>f2 f2>w2 w2>c c.y>f1 c.n>o",
      ],
      chk: 2,
    },
    {
      t: "Stuck down",
      d: "After the train has gone, the barrier never goes back up and the lights keep flashing.",
      h: "Follow the No arrow from the last TrainSensor decision. Where should it go?",
      b: [
        [
          "s start",
          "o out Amber 0 RedLeft 0 RedRight 0 BarrierDown 0",
          "d dec TrainSensor",
          "a out Amber 1",
          "w wait 3",
          "b out Amber 0 BarrierDown 1",
          "f1 out RedLeft 1 RedRight 0",
          "w1 wait 0.5",
          "f2 out RedLeft 0 RedRight 1",
          "w2 wait 0.5",
          "c dec TrainSensor",
        ],
        "s>o o>d d.n>d d.y>a a>w w>b b>f1 f1>w1 w1>f2 f2>w2 w2>c c.y>f1 c.n>f1",
      ],
      f: [
        [
          "s start",
          "o out Amber 0 RedLeft 0 RedRight 0 BarrierDown 0",
          "d dec TrainSensor",
          "a out Amber 1",
          "w wait 3",
          "b out Amber 0 BarrierDown 1",
          "f1 out RedLeft 1 RedRight 0",
          "w1 wait 0.5",
          "f2 out RedLeft 0 RedRight 1",
          "w2 wait 0.5",
          "c dec TrainSensor",
        ],
        "s>o o>d d.n>d d.y>a a>w w>b b>f1 f1>w1 w1>f2 f2>w2 w2>c c.y>f1 c.n>o",
      ],
      chk: 1,
    },
  ],
};
function loadAnswer(gi) {
  const nn = (CH[S.m] || []).length + (CHB[S.m] || []).length,
    g = (BUGS[S.m] || [])[gi - nn];
  if (gi >= nn && g) {
    loadSol(g.f);
    return st("Fixed flowchart loaded. Press Undo to get the previous flowchart back.");
  }
  const a = (ANS[S.m] || [])[gi];
  if (!a) return st("There’s no model answer for this one.");
  loadSol(a);
  st("Model answer loaded. Press Undo to get the previous flowchart back.");
}
function loadSol(a) {
  halt();
  out = {};
  paint();
  if (a == "EX") {
    const B = build(S.m, true);
    S.n = B.n;
    S.e = B.e;
  } else {
    S.n = a[0].map((x, r) => {
      const p = x.trim().split(/\s+/),
        [id, t, ...q] = p,
        o = { id, t, x: 60, y: 40 + r * 90 };
      if (t == "start" && q[0]) o.nm = q[0];
      if (t == "out") {
        o.o = [];
        for (let i = 0; i < q.length; i += 2) o.o.push({ a: q[i], v: q[i + 1] == "1" });
      }
      if (t == "wait") o.s = +q[0];
      if (t == "dec") o.i = q[0];
      if (t == "sub") o.c = q[0];
      if (t == "cond") {
        o.t = "dec";
        const m = q[0].match(/^(\w+)(<=|>=|!=|<|>|=)(-?[\d.]+)$/);
        o.m = "k";
        o.cv = m[1];
        o.co = m[2];
        o.cx = +m[3];
      }
      return o;
    });
    S.e = a[1]
      .trim()
      .split(/\s+/)
      .map((x) => {
        const [l, t] = x.split(">"),
          [f, p] = l.split(".");
        return { f, p: { y: "yes", n: "no" }[p] || "next", t };
      });
  }
  S.cs = {};
  sel = null;
  ms = new Set();
  pend = null;
  rc.k = "";
  tidy();
  if (S.n.some((n) => n.t == "sub" || n.nm)) advOpen(true);
  draw();
  insp();
}
/* ---- Check my flowchart ---- */
/* ---- Check: a quick test run that presses every button, to find logic mistakes ---- */
const SAFE = {
  cross: [
    [
      (s) => s.o.GreenMan && (s.o.GreenLight || s.o.AmberLight),
      "Danger: the green man shows while the cars have a green or amber light.",
      "warn",
    ],
    [
      (s) => s.o.GreenMan && s.o.RedMan,
      "The green man and red man are on at the same time.",
      "tip",
    ],
    [(s) => s.o.GreenLight && s.o.RedLight, "The cars see green and red at the same time.", "tip"],
  ],
  lift: [
    [
      (s) => s.o.Doors && (s.o.MotorUp || s.o.MotorDown),
      "Danger: the lift moves while its doors are open.",
      "warn",
    ],
    [(s) => s.o.MotorUp && s.o.MotorDown, "MotorUp and MotorDown are on at the same time.", "warn"],
  ],
  wash: [
    [
      (s) => s.i.WaterLevel >= 95,
      "The drum is overfilling. Turn the WaterValve OFF sooner.",
      "warn",
    ],
    [
      (s) => s.o.Heater && s.i.WaterLevel < 20,
      "The Heater is on with almost no water in the drum.",
      "warn",
    ],
    [
      (s) => !s.o.DoorLock && (s.o.DrumMotor || s.o.WaterValve),
      "The drum fills or spins while the door is unlocked.",
      "warn",
    ],
  ],
  rail: [
    [(s) => s.u, "Danger: a train reached the road before the barrier was down.", "warn"],
    [
      (s) => s.o.RedLeft && s.o.RedRight,
      "Both red lights are on together. They should flash one after the other.",
      "tip",
    ],
  ],
  green: [
    [
      (s) => s.o.Heater && s.o.Fan,
      "The Heater and Fan are on at the same time, working against each other.",
      "tip",
    ],
  ],
  carpark: [
    [(s) => s.o.BarrierUp && s.o.RedLight, "The barrier is up while the light is red.", "tip"],
    [(s) => s.o.GreenLight && s.o.RedLight, "The green and red lights are on together.", "tip"],
  ],
  alarm: [
    [
      (s) => s.o.Siren && !s.i.AlarmSet,
      "The siren keeps going after the alarm is unset.",
      "warn",
      2,
    ],
  ],
  light: [],
};
function testRunIssues(add, q, skip) {
  if (GC || !S.mm || !S.n.some((n) => n.t != "start")) return;
  const ins = S.mm.inps.filter((i) => !i.auto),
    ev_ = [];
  let t = 2;
  const pokes = [];
  ins.forEach((i) => {
    if (i.an) {
      ev_.push(
        [t, { [i.k]: i.min + (i.max - i.min) * 0.1 }],
        [t + 9, { [i.k]: i.min + (i.max - i.min) * 0.9 }],
      );
    } else if (i.mom) {
      ev_.push([t, { [i.k]: true }], [t + 30, { [i.k]: true }]);
      pokes.push([t, i]);
    } else {
      ev_.push([t, { [i.k]: true }], [t + 12, { [i.k]: false }]);
      pokes.push([t, i]);
    }
    t += 8;
  });
  const dur = Math.max((D[S.m] && D[S.m].testDur) || 40, t + 24),
    R = vrun(ev_, dur),
    TT = `a ${dur}-second test run`;
  if (R.err) {
    add("err", null, "In " + TT + ", your flowchart stopped: " + R.err);
    return;
  }
  const used = new Set();
  S.n.forEach((n) => {
    if (n.t == "dec") {
      if (n.m == "k") used.add(n.cv);
      else if (n.m == "c") (String(n.q || "").match(/\w+/g) || []).forEach((w) => used.add(w));
      else used.add(n.i);
    }
  });
  const end = R.tr.length ? R.tr[R.tr.length - 1].t : 0;
  const outs = new Set(R.tr.flatMap((s) => Object.keys(s.o)));
  outs.forEach((k) => {
    if (skip.has(k)) return;
    const f = R.tr.findIndex((s) => s.o[k]);
    if (f < 0) return;
    if (R.tr.slice(f).every((s) => s.o[k]) && end - R.tr[f].t > 12) {
      const nd = S.n.find((n) => n.t == "out" && (n.o || []).some((x) => x.a == k && !x.v));
      add(
        "warn",
        nd && nd.id,
        `In ${TT}, ${k} came ON after ${Math.round(R.tr[f].t)} s and never went OFF again.` +
          (nd ? " The block that switches it OFF is never reached." : ""),
      );
    }
  });
  (SAFE[S.m] || []).forEach(([f, m, lvl, minDur]) => {
    if (!m) return;
    let d = 0;
    for (let j = 0; j < R.tr.length - 1; j++) if (f(R.tr[j])) d += R.tr[j + 1].t - R.tr[j].t;
    const hit = R.tr.find(f);
    if (hit && d >= (minDur || 0.01))
      add(lvl, null, `In ${TT}: ${m} (first at ${Math.round(hit.t)} s)`);
  });
  const same = (a, b) => Object.keys({ ...a.o, ...b.o }).every((k) => !!a.o[k] == !!b.o[k]);
  ins.forEach((i) => {
    if ((D[S.m].noCheck || []).includes(i.k)) return;
    if (!used.has(i.k) && S.n.some((n) => n.t == "dec"))
      add(
        "tip",
        null,
        `Your flowchart never checks ${i.k}. If the mimic should react to “${i.l}”, add a Decision for it.`,
      );
  });
  if (R.ended && S.mm.inps.length && !S.n.some((n) => n.t == "dec") && R.tr.length)
    add(
      "tip",
      null,
      "Your flowchart doesn’t react to any inputs. Control systems usually keep checking their sensors in a loop.",
    );
}

var chkBad = new Set(),
  chkK = "";
function checkIssues() {
  const I = [],
    add = (l, id, m) => I.push({ l, id, m }),
    charts = chartList(),
    q = (n) =>
      "“" +
      ((GC ? gLines(n).join(" ") : label(n)) || "this block").replace(/\s+/g, " ").slice(0, 40) +
      "”";
  const isEnd = (n) => n.t == "end" || (n.t == "gT" && n.e),
    isDec = (n) => n.t == "dec" || n.t == "gD",
    has = (id, p) => S.e.some((e) => e.f == id && e.p == p && byId(e.t));
  if (!charts.some((c) => c.name == "Main"))
    add(
      "err",
      null,
      GC
        ? "There’s no Start block for the main program."
        : "Add a Start block so the flowchart knows where to begin.",
    );
  const reach = new Set();
  charts.forEach((c) => compOf(c.st.id).forEach((n) => reach.add(n.id)));
  S.n.forEach((n) => {
    if (!reach.has(n.id) && !GC)
      add("warn", n.id, q(n) + " isn’t joined to a Start block, so it will never run.");
    if (isEnd(n)) return;
    if (isDec(n)) {
      if (!has(n.id, "yes")) add("err", n.id, "The decision " + q(n) + " has no Yes arrow.");
      if (!has(n.id, "no")) add("err", n.id, "The decision " + q(n) + " has no No arrow.");
    } else if (!has(n.id, "next"))
      add(
        "err",
        n.id,
        "No arrow comes out of " +
          q(n) +
          ", so the flowchart stops there. Join it to the next block or to an End block.",
      );
    if (n.t == "dec") {
      const m = n.m || "i";
      if ((m == "i" && !n.i) || (m == "k" && !n.cv) || (m == "c" && !String(n.q || "").trim()))
        add(
          "err",
          n.id,
          "This decision doesn’t say what to check yet. Click it and choose an input.",
        );
      else if (m == "c")
        try {
          tok(n.q);
        } catch (e) {
          add("err", n.id, "The condition in " + q(n) + " can’t be read: " + e.message);
        }
    }
    if (n.t == "out" && !(n.o || []).length)
      add("warn", n.id, "This Output block doesn’t switch anything.");
    if (n.t == "sub" && !charts.some((c) => c.name == n.c))
      add("err", n.id, "There’s no subprogram called “" + (n.c || "?") + "”.");
    if (GC && /^g(P|IO|D)$/.test(n.t) && !String(n.tx || "").trim())
      add("err", n.id, "This block is empty.");
  });
  if (!GC) {
    /* loops that switch outputs but never wait */
    const ids = S.n.map((n) => n.id),
      adj = new Map(ids.map((i) => [i, S.e.filter((e) => e.f == i && byId(e.t)).map((e) => e.t)]));
    let idx = 0;
    const ix = new Map(),
      low = new Map(),
      on = new Set(),
      stk = [],
      sccs = [];
    const sc = (v) => {
      ix.set(v, idx);
      low.set(v, idx);
      idx++;
      stk.push(v);
      on.add(v);
      for (const w of adj.get(v)) {
        if (!ix.has(w)) {
          sc(w);
          low.set(v, Math.min(low.get(v), low.get(w)));
        } else if (on.has(w)) low.set(v, Math.min(low.get(v), ix.get(w)));
      }
      if (low.get(v) == ix.get(v)) {
        const c = [];
        let w;
        do {
          w = stk.pop();
          on.delete(w);
          c.push(w);
        } while (w !== v);
        sccs.push(c);
      }
    };
    try {
      ids.forEach((v) => {
        if (!ix.has(v)) sc(v);
      });
    } catch (e) {}
    sccs.forEach((c) => {
      const ns = c.map(byId);
      if (c.length < 2 && !adj.get(c[0]).includes(c[0])) return;
      if (ns.some((n) => n.t == "wait" || n.t == "sub" || n.t == "dec")) return;
      const so = ns.filter((n) => n.t == "out"),
        fl = so
          .flatMap((n) => n.o || [])
          .map((x) => x.a)
          .find(
            (a) =>
              so.some((n) => n.o.some((x) => x.a == a && x.v)) &&
              so.some((n) => n.o.some((x) => x.a == a && !x.v)),
          ),
        o = fl && so.find((n) => n.o.some((x) => x.a == fl));
      if (o)
        add(
          "warn",
          o.id,
          "The loop with " +
            q(o) +
            " switches " +
            fl +
            " ON and OFF without waiting, so it will flash too fast to see. Add a Process block to wait.",
        );
    });
    const onS = new Set(),
      offS = new Set();
    S.n.forEach((n) => {
      if (n.t == "out") (n.o || []).forEach((x) => (x.v ? onS : offS).add(x.a));
    });
    [...onS]
      .filter((k) => !offS.has(k))
      .forEach((k) =>
        add(
          "tip",
          (S.n.find((n) => n.t == "out" && n.o.some((x) => x.a == k && x.v)) || {}).id,
          "You switch " + k + " ON but never switch it OFF. Is that what you meant?",
        ),
      );
    try {
      testRunIssues(add, q, new Set([...onS].filter((k) => !offS.has(k))));
    } catch (e) {}
  } else if (!I.length && charts.some((c) => c.name == "Main"))
    try {
      gTestRun(add);
    } catch (e) {}
  const rank = { err: 0, warn: 1, tip: 2 };
  return I.sort((a, b) => rank[a.l] - rank[b.l]);
}
/* GCSE: run the flowchart quietly (every input answered "5") and report a runtime error */
function gTestRun(add) {
  const sENV = ENV,
    sTR = TR,
    sG = grun,
    sF = FILES;
  FILES = JSON.parse(JSON.stringify(sF || {}));
  TR = { cols: [], rows: [] };
  try {
    gEnv(allCharts(), "chart");
    ENV.out = () => {};
    grun = { ln: 0 };
    const it = runChart("Main", []);
    let pend,
      steps = 0,
      asks = 0;
    try {
      for (;;) {
        const r = it.next(pend);
        pend = undefined;
        if (r.done) return;
        if (r.value.input !== undefined) {
          if (++asks > 40) return;
          pend = "5";
          continue;
        }
        if (++steps > 100000) {
          const w = ENV.where;
          add(
            "err",
            w && w.n.id,
            "In a test run the flowchart never finished" +
              (asks ? " (every input was answered 5)" : "") +
              ". Is there a loop that never ends?",
          );
          return;
        }
      }
    } catch (e) {
      const w = ENV.where,
        t = e instanceof PyErr ? e.t : "Error",
        nm = ERRN[t] || t;
      add(
        "err",
        w && w.n && w.n.id,
        "In a test run" +
          (asks ? " (every input was answered 5)" : "") +
          ", the flowchart stopped with " +
          (/^[AEIOU]/.test(nm) ? "an " : "a ") +
          nm +
          (w && w.n
            ? " in the block “" +
              gLines(w.n).join(" ").slice(0, 50) +
              "”" +
              (w.ch != "Main" ? " of " + w.ch : "")
            : "") +
          ": " +
          e.message,
      );
    }
  } finally {
    ENV = sENV;
    TR = sTR;
    grun = sG;
    FILES = sF;
  }
}
function showCheck() {
  $("#chksk").textContent = GC
    ? "Finds anything that would stop your flowchart running, then does a quick test run."
    : "Looks at your blocks, then does a quick test run that presses every button.";
  const I = checkIssues(),
    ic = { err: "⛔", warn: "⚠️", tip: "💡" };
  chkBad = new Set(I.filter((i) => i.id && i.l != "tip").map((i) => i.id));
  $("#chkl").innerHTML = I.length
    ? I.map(
        (i) =>
          `<li class="${i.l}"${i.id ? ` data-id="${esc(i.id)}"` : ""}><i aria-hidden="true">${ic[i.l]}</i><span>${esc(i.m)}${i.id ? "<small>Show me</small>" : ""}</span></li>`,
      ).join("")
    : `<li class="ok"><i aria-hidden="true">✅</i><span>${GC ? "No errors found. Logic is up to you: run it and check the output." : "No problems found. Press Run to test it with the mimic."}</span></li>`;
  $("#chk").hidden = false;
  draw();
  $("#chkl")
    .querySelectorAll("[data-id]")
    .forEach(
      (li) =>
        (li.onclick = () => {
          const n = byId(li.dataset.id);
          if (!n) return;
          sel = n.id;
          ms = new Set([n.id]);
          draw();
          insp();
          const cv = $("#cv");
          cv.scrollTo({
            left: Math.max(0, n.x * Z - 120),
            top: Math.max(0, n.y * Z - 120),
            behavior: "smooth",
          });
        }),
    );
  st(
    I.length
      ? I.filter((i) => i.l != "tip").length +
          " thing" +
          (I.filter((i) => i.l != "tip").length == 1 ? "" : "s") +
          " to look at."
      : "Looks good!",
  );
}
function hideCheck() {
  if ($("#chk").hidden) return;
  $("#chk").hidden = true;
  chkBad = new Set();
  draw();
}
$("#chkb").onclick = () => ($("#chk").hidden ? showCheck() : hideCheck());
$("#chkx").onclick = hideCheck;
/* ---- export the flowchart as a PNG picture ---- */
async function makePng() {
  const sv = $("#svg"),
    bb = sv.getBBox();
  if (!bb.width) throw Error("empty");
  const P = 24,
    x = bb.x - P,
    y = bb.y - P,
    w = bb.width + 2 * P,
    h = bb.height + 2 * P,
    sc = 2,
    cl = sv.cloneNode(true),
    A = [...sv.querySelectorAll("*")],
    B = [...cl.querySelectorAll("*")];
  const props = [
    "fill",
    "fill-opacity",
    "stroke",
    "stroke-width",
    "stroke-dasharray",
    "stroke-linecap",
    "stroke-linejoin",
    "stroke-opacity",
    "opacity",
    "font-family",
    "font-size",
    "font-weight",
    "font-style",
    "letter-spacing",
    "text-anchor",
    "dominant-baseline",
    "display",
    "visibility",
    "paint-order",
  ];
  A.forEach((e, i) => {
    const c = B[i];
    if (!c) return;
    const cs = getComputedStyle(e);
    c.setAttribute("style", props.map((q) => q + ":" + cs.getPropertyValue(q)).join(";"));
  });
  cl.querySelectorAll("title,.pt").forEach((e) => e.remove());
  cl.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  cl.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
  cl.setAttribute("width", w * sc);
  cl.setAttribute("height", h * sc);
  cl.removeAttribute("style");
  const bg = getComputedStyle(document.body).getPropertyValue("--panel").trim() || "#fff",
    url = URL.createObjectURL(
      new Blob([new XMLSerializer().serializeToString(cl)], { type: "image/svg+xml" }),
    );
  const img = new Image();
  await new Promise((ok, no) => {
    img.onload = ok;
    img.onerror = no;
    img.src = url;
  });
  const cv = document.createElement("canvas");
  cv.width = w * sc;
  cv.height = h * sc;
  const g = cv.getContext("2d");
  g.fillStyle = bg;
  g.fillRect(0, 0, cv.width, cv.height);
  g.drawImage(img, 0, 0);
  URL.revokeObjectURL(url);
  const blob = await new Promise((r) => cv.toBlob(r, "image/png"));
  if (!blob) throw Error("no image");
  return blob;
}
async function exportPng() {
  halt();
  if (GC) gStop();
  const keep = [sel, ms, pend];
  sel = null;
  ms = new Set();
  pend = null;
  draw();
  if (!$("#svg").getBBox().width) {
    [sel, ms, pend] = keep;
    draw();
    st("There’s nothing to copy yet.");
    return;
  }
  const pr = makePng();
  let copied = false;
  try {
    if (navigator.clipboard && window.ClipboardItem) {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": pr })]);
      copied = true;
    }
  } catch (e) {}
  try {
    if (copied) st("Picture copied. Paste it into your document (Ctrl+V).");
    else imgShow(await pr);
  } catch (e) {
    st("The picture couldn’t be made.");
  } finally {
    [sel, ms, pend] = keep;
    draw();
  }
}
$("#img").onclick = exportPng;
function imgShow(blob) {
  const d = $("#imgd"),
    u = URL.createObjectURL(blob);
  $("#imgi").src = u;
  d.showModal();
  st("Right-click the picture and choose Copy image.");
  d.onclose = () => URL.revokeObjectURL(u);
}
$("#imgx").onclick = () => $("#imgd").close();

/* ================= GCSE Python mode ================= */
class PyF {
  constructor(v) {
    this.v = v;
  }
}
class PyErr extends Error {
  constructor(t, m, ln) {
    super(m);
    this.t = t;
    this.ln = ln;
  }
}
const mkT = (a) => ((a.tup = true), a);
class PyD {
  constructor() {
    this.m = new Map();
  }
  static key(k) {
    if ((Array.isArray(k) && !k.tup) || k instanceof PyD)
      throw new PyErr("TypeError", `unhashable type: '${tn(k)}'`);
    return k instanceof PyF
      ? Number.isInteger(k.v)
        ? "n:" + k.v
        : "f:" + k.v
      : typeof k == "number"
        ? "n:" + k
        : typeof k == "boolean"
          ? "n:" + +k
          : typeof k + ":" + prep(k);
  }
  get(k) {
    const e = this.m.get(PyD.key(k));
    if (!e) throw new PyErr("KeyError", prep(k));
    return e[1];
  }
  has(k) {
    return this.m.has(PyD.key(k));
  }
  set(k, v) {
    const kk = PyD.key(k),
      e = this.m.get(kk);
    if (e) e[1] = v;
    else this.m.set(kk, [k, v]);
  }
  del(k) {
    if (!this.m.delete(PyD.key(k))) throw new PyErr("KeyError", prep(k));
  }
  keys() {
    return [...this.m.values()].map((e) => e[0]);
  }
  vals() {
    return [...this.m.values()].map((e) => e[1]);
  }
  items() {
    return [...this.m.values()].map((e) => mkT([e[0], e[1]]));
  }
  get size() {
    return this.m.size;
  }
}
const PKW = new Set([
  "if",
  "elif",
  "else",
  "while",
  "for",
  "in",
  "def",
  "return",
  "and",
  "or",
  "not",
  "True",
  "False",
  "None",
  "pass",
  "break",
  "continue",
  "global",
  "import",
  "from",
  "is",
]);
const UNS = {
  class: "classes aren't supported yet",
  try: "try/except isn't supported yet",
  except: "try/except isn't supported yet",
  finally: "try/except isn't supported yet",
  lambda: "lambda functions aren't supported yet",
  raise: "'raise' isn't supported yet",
  assert: "'assert' isn't supported yet",
  yield: "'yield' isn't supported yet",
  async: "async code isn't supported yet",
  await: "async code isn't supported yet",
  nonlocal: "'nonlocal' isn't supported yet",
};
function pyTok(src) {
  src = src
    .replace(/\r\n?/g, "\n")
    .replace(/[\u00a0\u2007\u202f]/g, " ")
    .replace(/[\u200b\ufeff]/g, "");
  const T = [],
    ind = [0],
    n = src.length;
  let i = 0,
    line = 1,
    depth = 0,
    bol = true;
  const push = (t, v, s, e, ln) => T.push({ t, v, s, e, ln: ln || line });
  function readStr(raw) {
    const q = src[i],
      s = i,
      tri = src.startsWith(q + q + q, i);
    i += tri ? 3 : 1;
    let v = "";
    for (;;) {
      if (i >= n) throw new PyErr("SyntaxError", "this string is missing its closing quote", line);
      if (tri ? src.startsWith(q + q + q, i) : src[i] == q) {
        i += tri ? 3 : 1;
        break;
      }
      const c = src[i];
      if (c == "\n") {
        if (!tri) throw new PyErr("SyntaxError", "this string is missing its closing quote", line);
        line++;
        v += c;
        i++;
        continue;
      }
      if (c == "\\") {
        const e = src[i + 1];
        if (raw) {
          v += c + (e ?? "");
          i += 2;
          if (e == "\n") line++;
          continue;
        }
        if (e == "\n") {
          i += 2;
          line++;
          continue;
        }
        v += { n: "\n", t: "\t", "\\": "\\", "'": "'", '"': '"', r: "\r", 0: "\0" }[e] ?? "\\" + e;
        i += 2;
        continue;
      }
      v += c;
      i++;
    }
    return { v, s };
  }
  while (i < n) {
    if (bol && depth == 0) {
      let j = i,
        c = 0;
      while (j < n && (src[j] == " " || src[j] == "\t" || src[j] == "\f")) {
        c += src[j] == "\t" ? 4 : src[j] == " " ? 1 : 0;
        j++;
      }
      if (j >= n) {
        i = j;
        break;
      }
      if (src[j] == "\n") {
        i = j + 1;
        line++;
        continue;
      }
      if (src[j] == "#") {
        while (j < n && src[j] != "\n") j++;
        i = j;
        continue;
      }
      if (src[j] == "\\" && src[j + 1] == "\n") {
        i = j + 2;
        line++;
        continue;
      }
      if (c > ind[ind.length - 1]) {
        ind.push(c);
        push("INDENT", "", j, j);
      } else {
        while (c < ind[ind.length - 1]) {
          ind.pop();
          push("DEDENT", "", j, j);
        }
        if (c != ind[ind.length - 1])
          throw new PyErr(
            "IndentationError",
            "this line's indentation doesn't match any line above it",
            line,
          );
      }
      i = j;
      bol = false;
      continue;
    }
    const ch = src[i];
    if (ch == "\n") {
      if (depth == 0) {
        push("NL", "", i, i);
        bol = true;
      }
      i++;
      line++;
      continue;
    }
    if (ch == " " || ch == "\t" || ch == "\f") {
      i++;
      continue;
    }
    if (ch == "#") {
      while (i < n && src[i] != "\n") i++;
      continue;
    }
    if (ch == "\\" && src[i + 1] == "\n") {
      i += 2;
      line++;
      continue;
    }
    if (/[0-9]/.test(ch) || (ch == "." && /[0-9]/.test(src[i + 1] || ""))) {
      const m = /^(\d[\d_]*\.[\d_]*|\.\d[\d_]*|\d[\d_]*)([eE][-+]?\d+)?/.exec(src.slice(i))[0];
      push("num", { v: +m.replace(/_/g, ""), f: /[.eE]/.test(m) }, i, i + m.length);
      i += m.length;
      continue;
    }
    if (/[A-Za-z_\u00c0-\uffff]/.test(ch)) {
      const m = /^[A-Za-z_\u00c0-\uffff][\w\u00c0-\uffff]*/.exec(src.slice(i))[0];
      if (/^[rRbBfFuU]{1,2}$/.test(m) && (src[i + m.length] == '"' || src[i + m.length] == "'")) {
        const fl = m.toLowerCase(),
          s0 = i,
          l0 = line;
        i += m.length;
        const r = readStr(fl.includes("r"));
        push(fl.includes("f") ? "fstr" : "str", r.v, s0, i, l0);
        continue;
      }
      push(PKW.has(m) ? "kw" : "name", m, i, i + m.length);
      i += m.length;
      continue;
    }
    if (ch == '"' || ch == "'") {
      const l0 = line;
      const r = readStr(false);
      push("str", r.v, r.s, i, l0);
      continue;
    }
    const op =
      ["**=", "//=", "->", "**", "//", "==", "!=", "<=", ">=", "+=", "-=", "*=", "/=", "%="].find(
        (o) => src.startsWith(o, i),
      ) || ch;
    if (op.length == 1 && "&|^~@".includes(op))
      throw new PyErr("NotSupported", `the '${op}' operator isn't supported yet`, line);
    if (op.length == 1 && !"+-*/%<>=()[]{},:.;".includes(op))
      throw new PyErr("SyntaxError", `Python doesn't understand the character '${ch}'`, line);
    if ("([{".includes(op)) depth++;
    if (")]}".includes(op)) depth = Math.max(0, depth - 1);
    push("op", op, i, i + op.length);
    i += op.length;
  }
  if (T.length && T[T.length - 1].t != "NL" && T[T.length - 1].t != "DEDENT") push("NL", "", n, n);
  while (ind.length > 1) {
    ind.pop();
    push("DEDENT", "", n, n);
  }
  push("EOF", "", n, n);
  return T;
}
function pyParse(src, mode, lnOff) {
  const T = pyTok(src);
  if (lnOff) T.forEach((t) => (t.ln += lnOff));
  let p = 0;
  const pk = () => T[p],
    nx = () => T[p++],
    last = () => T[Math.max(0, p - 1)];
  const is = (t, v) => T[p].t == t && (v === undefined || T[p].v === v),
    isOp = (v) => is("op", v),
    isKw = (v) => is("kw", v);
  const err = (m, tk = T[p]) => {
    throw new PyErr("SyntaxError", m, tk.ln);
  };
  const uns = (m, tk = T[p]) => {
    throw new PyErr("NotSupported", m, tk.ln);
  };
  const want = (t, v, m) => {
    if (!is(t, v)) err(m || (v ? `expected '${v}' here` : "something is missing here"));
    return nx();
  };
  const fin = (o, s) => ((o.s = s.s), (o.e = last().e), (o.ln = s.ln), o);
  const endOfStmt = () => is("NL") || is("EOF") || isOp(";");
  function program() {
    const b = [];
    while (!is("EOF")) {
      if (is("NL") || is("DEDENT")) {
        nx();
        continue;
      }
      if (is("INDENT")) err("this line is indented but nothing above it needs indenting");
      b.push(...stmt());
    }
    return { k: "prog", body: b };
  }
  function block() {
    want("op", ":", "expected ':' at the end of this line");
    if (!is("NL")) return simpleLine();
    nx();
    if (!is("INDENT")) err("the next line should be indented");
    nx();
    const b = [];
    while (!is("DEDENT") && !is("EOF")) {
      if (is("NL")) {
        nx();
        continue;
      }
      b.push(...stmt());
    }
    if (is("DEDENT")) nx();
    return b;
  }
  function noElse() {
    if (isKw("else")) uns("'else' after a loop isn't supported yet");
  }
  function stmt() {
    const s = pk();
    if (
      is("name", "with") &&
      !(T[p + 1].t == "op" && ["=", "(", ".", "[", "+=", "-=", ","].includes(T[p + 1].v))
    ) {
      nx();
      const e = expr();
      if (!is("name", "as")) uns("'with' is only supported as: with open(...) as name:");
      nx();
      const v = want("name", undefined, "expected a name after 'as'").v;
      const b = block();
      const nm = { k: "name", id: v, s: e.s, e: e.s, ln: s.ln },
        src0 = T.src || "";
      return [
        {
          k: "assign",
          targets: [nm],
          value: e,
          ln: s.ln,
          s: e.s,
          e: e.e,
          tx: v + " = " + src.slice(e.s, e.e),
        },
        ...b,
        {
          k: "expr",
          value: {
            k: "call",
            f: { k: "attr", o: { k: "name", id: v }, a: "close" },
            args: [],
            kw: {},
          },
          ln: s.ln,
          tx: v + ".close()",
        },
      ];
    }
    if (
      is("name") &&
      UNS[s.v] &&
      !(T[p + 1].t == "op" && ["=", "(", ".", "[", "+=", "-=", ","].includes(T[p + 1].v))
    )
      uns(UNS[s.v]);
    if (isKw("if")) return [ifs()];
    if (isKw("while")) {
      nx();
      const t = expr();
      const b = block();
      noElse();
      return [{ k: "while", test: t, body: b, ln: s.ln, s: s.s }];
    }
    if (isKw("for")) {
      nx();
      const v = forTargets();
      want("kw", "in", "expected 'in'");
      const it = tupleE();
      const b = block();
      noElse();
      return [{ k: "for", target: v, iter: it, body: b, ln: s.ln, s: s.s }];
    }
    if (isKw("def")) {
      nx();
      const nm = want("name", undefined, "expected a function name").v;
      want("op", "(");
      const ps = [];
      while (!isOp(")")) {
        if (isOp("*") || isOp("**")) uns("*args and **kwargs aren't supported yet");
        const pn = want("name", undefined, "expected a parameter name").v;
        let d = null;
        if (isOp(":")) {
          nx();
          expr();
        }
        if (isOp("=")) {
          nx();
          d = expr();
        }
        ps.push({ n: pn, d });
        if (isOp(",")) nx();
        else break;
      }
      want("op", ")", "expected ')' here");
      if (isOp("->")) {
        nx();
        expr();
      }
      const b = block();
      return [{ k: "def", name: nm, params: ps, body: b, ln: s.ln }];
    }
    if (isKw("elif") || isKw("else")) err(`'${s.v}' must come straight after an if block`);
    return simpleLine();
  }
  function simpleLine() {
    const r = simple();
    while (isOp(";")) {
      nx();
      if (is("NL") || is("EOF")) break;
      r.push(...simple());
    }
    if (!is("EOF")) want("NL", undefined, "there's something extra at the end of this line");
    return r;
  }
  function forTargets() {
    if (isOp("(")) {
      nx();
      const a = forTargets();
      want("op", ")");
      return a;
    }
    const a = [want("name", undefined, "expected a variable name after 'for'").v];
    while (isOp(",")) {
      nx();
      a.push(want("name", undefined, "expected a variable name").v);
    }
    return a.length == 1 ? a[0] : a;
  }
  function ifs() {
    const s = nx();
    const t = expr();
    const b = block();
    let o = [];
    if (isKw("elif")) o = [ifs()];
    else if (isKw("else")) {
      nx();
      o = block();
    }
    return { k: "if", test: t, body: b, orelse: o, ln: s.ln, s: s.s };
  }
  function chkT(t) {
    if (t.k == "name" || t.k == "index") return;
    if (t.k == "tuple" || t.k == "list") {
      t.a.forEach(chkT);
      return;
    }
    err("you can only store a value in a variable or a list item");
  }
  function simple() {
    const s = pk();
    if (isKw("pass")) {
      nx();
      return [fin({ k: "pass" }, s)];
    }
    if (isKw("break")) {
      nx();
      return [fin({ k: "break" }, s)];
    }
    if (isKw("continue")) {
      nx();
      return [fin({ k: "continue" }, s)];
    }
    if (isKw("return")) {
      nx();
      const v = endOfStmt() ? null : tupleE();
      return [fin({ k: "return", value: v }, s)];
    }
    if (isKw("global")) {
      nx();
      const ns = [want("name").v];
      while (isOp(",")) {
        nx();
        ns.push(want("name").v);
      }
      return [fin({ k: "global", names: ns }, s)];
    }
    if (isKw("import")) {
      nx();
      const m = [];
      do {
        if (m.length) nx();
        let nm = want("name", undefined, "expected a module name after 'import'").v;
        while (isOp(".")) {
          nx();
          nm += "." + want("name").v;
        }
        let al = nm;
        if (is("name", "as") || isKw("as")) {
          nx();
          al = want("name", undefined, "expected a name after 'as'").v;
        }
        m.push([nm, al]);
      } while (isOp(","));
      return [fin({ k: "import", mods: m }, s)];
    }
    if (isKw("from")) {
      nx();
      let nm = want("name", undefined, "expected a module name after 'from'").v;
      while (isOp(".")) {
        nx();
        nm += "." + want("name").v;
      }
      if (!isKw("import")) err("expected 'import' here, as in: from random import randint");
      nx();
      if (isOp("*")) {
        nx();
        return [fin({ k: "import", from: nm, star: true }, s)];
      }
      const par = isOp("(");
      if (par) nx();
      const ns = [];
      do {
        if (ns.length) nx();
        if (par && isOp(")")) break;
        const a = want("name", undefined, "expected a name to import").v;
        let al = a;
        if (is("name", "as") || isKw("as")) {
          nx();
          al = want("name").v;
        }
        ns.push([a, al]);
      } while (isOp(","));
      if (par) want("op", ")");
      return [fin({ k: "import", from: nm, names: ns }, s)];
    }
    if (is("name", "del") && T[p + 1].t == "name") {
      nx();
      const ts = [expr()];
      while (isOp(",")) {
        nx();
        ts.push(expr());
      }
      ts.forEach((t) => {
        if (t.k != "name" && t.k != "index") err("you can only delete a variable or an item");
      });
      return [fin({ k: "del", ts }, s)];
    }
    const e = tupleE();
    if (isOp(":") && e.k == "name") {
      nx();
      expr();
      if (!isOp("=")) return [fin({ k: "pass" }, s)];
    }
    if (isOp("=")) {
      const ts = [e];
      let v;
      for (;;) {
        nx();
        v = tupleE();
        if (isOp("=")) ts.push(v);
        else break;
      }
      ts.forEach(chkT);
      return [fin({ k: "assign", targets: ts, value: v }, s)];
    }
    const aug = ["+=", "-=", "*=", "/=", "//=", "%=", "**="].find((o) => isOp(o));
    if (aug) {
      if (e.k != "name" && e.k != "index") err("you can only update a variable or a list item");
      nx();
      const v = tupleE();
      return [fin({ k: "aug", target: e, op: aug.slice(0, -1), value: v }, s)];
    }
    return [fin({ k: "expr", value: e }, s)];
  }
  function tupleE() {
    const s = pk();
    const e = expr();
    if (!isOp(",")) return e;
    const a = [e];
    while (isOp(",")) {
      nx();
      if (endOfStmt() || isOp("=") || isOp(")") || isOp(":") || isOp("]")) break;
      a.push(expr());
    }
    return fin({ k: "tuple", a }, s);
  }
  function expr() {
    const s = pk();
    if (is("name", "lambda")) uns(UNS.lambda);
    const e = orE();
    if (isKw("if")) {
      nx();
      const c = orE();
      want("kw", "else", "expected 'else' to finish this one-line if");
      const f = expr();
      return fin({ k: "ifexp", c, a: e, b: f }, s);
    }
    return e;
  }
  function orE() {
    const s = pk();
    let l = andE();
    while (isKw("or")) {
      nx();
      l = fin({ k: "bool", op: "or", l, r: andE() }, s);
    }
    return l;
  }
  function andE() {
    const s = pk();
    let l = notE();
    while (isKw("and")) {
      nx();
      l = fin({ k: "bool", op: "and", l, r: notE() }, s);
    }
    return l;
  }
  function notE() {
    const s = pk();
    if (isKw("not")) {
      nx();
      return fin({ k: "un", op: "not", x: notE() }, s);
    }
    return cmpE();
  }
  function cmpE() {
    const s = pk();
    const f = addE(),
      ops = [],
      es = [f];
    for (;;) {
      let op = null;
      if (["<", ">", "==", "!=", "<=", ">="].some((o) => isOp(o))) op = nx().v;
      else if (isKw("in")) {
        nx();
        op = "in";
      } else if (isKw("not") && T[p + 1].t == "kw" && T[p + 1].v == "in") {
        nx();
        nx();
        op = "not in";
      } else if (isKw("is")) {
        nx();
        if (isKw("not")) {
          nx();
          op = "!=";
        } else op = "==";
      } else break;
      ops.push(op);
      es.push(addE());
    }
    if (isOp("=") && mode == "expr") err("use == to compare two values");
    return ops.length ? fin({ k: "cmp", ops, es }, s) : f;
  }
  function addE() {
    const s = pk();
    let l = mulE();
    while (isOp("+") || isOp("-")) {
      const o = nx().v;
      l = fin({ k: "bin", op: o, l, r: mulE() }, s);
    }
    return l;
  }
  function mulE() {
    const s = pk();
    let l = unE();
    while (["*", "/", "//", "%"].some((o) => isOp(o))) {
      const o = nx().v;
      l = fin({ k: "bin", op: o, l, r: unE() }, s);
    }
    return l;
  }
  function unE() {
    const s = pk();
    if (isOp("-") || isOp("+")) {
      const o = nx().v;
      return fin({ k: "un", op: o, x: unE() }, s);
    }
    return powE();
  }
  function powE() {
    const s = pk();
    const b = post();
    if (isOp("**")) {
      nx();
      return fin({ k: "bin", op: "**", l: b, r: unE() }, s);
    }
    return b;
  }
  function compRest(el, s) {
    nx();
    const v = forTargets();
    want("kw", "in", "expected 'in'");
    const it = orE();
    const conds = [];
    while (isKw("if")) {
      nx();
      conds.push(orE());
    }
    if (isKw("for")) uns("comprehensions with more than one 'for' aren't supported yet");
    return fin({ k: "lcomp", el, v, it, conds }, s);
  }
  function post() {
    const s = pk();
    let e = atom();
    for (;;) {
      if (isOp("(")) {
        nx();
        const a = [],
          kw = {};
        while (!isOp(")")) {
          if (isOp("*") || isOp("**")) uns("* and ** in function calls aren't supported yet");
          if (is("name") && T[p + 1].t == "op" && T[p + 1].v == "=") {
            const k = nx().v;
            nx();
            kw[k] = expr();
          } else {
            const s2 = pk(),
              x = expr();
            a.push(isKw("for") ? compRest(x, s2) : x);
          }
          if (isOp(",")) nx();
          else break;
        }
        want("op", ")", "expected ')' here");
        e = fin({ k: "call", f: e, args: a, kw }, s);
      } else if (isOp("[")) {
        nx();
        let lo = null,
          hi = null,
          st = null,
          sl = false;
        if (!isOp(":")) lo = tupleE();
        if (isOp(":")) {
          sl = true;
          nx();
          if (!isOp("]") && !isOp(":")) hi = expr();
          if (isOp(":")) {
            nx();
            if (!isOp("]")) st = expr();
          }
        }
        if (!sl && !lo) err("something is missing inside [ ]");
        want("op", "]", "expected ']' here");
        e = sl ? fin({ k: "slice", o: e, lo, hi, st }, s) : fin({ k: "index", o: e, i: lo }, s);
      } else if (isOp(".")) {
        nx();
        const a = want("name", undefined, "expected a name after '.'").v;
        e = fin({ k: "attr", o: e, a }, s);
      } else break;
    }
    return e;
  }
  function atom() {
    const s = pk();
    if (is("num")) {
      nx();
      return fin({ k: "num", v: s.v.v, f: s.v.f }, s);
    }
    if (is("str") || is("fstr")) {
      const parts = [];
      let plain = true;
      while (is("str") || is("fstr")) {
        const t = nx();
        if (t.t == "fstr") {
          plain = false;
          parts.push(...fparts(t.v, t.ln));
        } else parts.push(t.v);
      }
      return plain ? fin({ k: "str", v: parts.join("") }, s) : fin({ k: "fstr", parts }, s);
    }
    if (is("name")) {
      if (s.v == "lambda") uns(UNS.lambda);
      nx();
      return fin({ k: "name", id: s.v }, s);
    }
    if (isKw("True") || isKw("False")) {
      nx();
      return fin({ k: "const", v: s.v == "True" }, s);
    }
    if (isKw("None")) {
      nx();
      return fin({ k: "const", v: null }, s);
    }
    if (isOp("(")) {
      nx();
      if (isOp(")")) {
        nx();
        return fin({ k: "tuple", a: [] }, s);
      }
      const s2 = pk(),
        e = expr();
      if (isKw("for")) {
        const c = compRest(e, s2);
        want("op", ")", "expected ')' here");
        return fin(c, s);
      }
      if (isOp(",")) {
        const a = [e];
        while (isOp(",")) {
          nx();
          if (isOp(")")) break;
          a.push(expr());
        }
        want("op", ")", "expected ')' here");
        return fin({ k: "tuple", a }, s);
      }
      want("op", ")", "expected ')' here");
      return fin(e, s);
    }
    if (isOp("[")) {
      nx();
      if (isOp("]")) {
        nx();
        return fin({ k: "list", a: [] }, s);
      }
      const s2 = pk(),
        e = expr();
      if (isKw("for")) {
        const c = compRest(e, s2);
        want("op", "]", "expected ']' here");
        return fin(c, s);
      }
      const a = [e];
      while (isOp(",")) {
        nx();
        if (isOp("]")) break;
        a.push(expr());
      }
      want("op", "]", "expected ']' here");
      return fin({ k: "list", a }, s);
    }
    if (isOp("{")) {
      nx();
      const ks = [],
        vs = [];
      if (isOp("}")) {
        nx();
        return fin({ k: "dict", ks, vs }, s);
      }
      for (;;) {
        const k = expr();
        if (!isOp(":")) uns("sets aren't supported yet - use a list");
        nx();
        const v = expr();
        ks.push(k);
        vs.push(v);
        if (isKw("for")) uns("dictionary comprehensions aren't supported yet");
        if (isOp(",")) {
          nx();
          if (isOp("}")) break;
          continue;
        }
        break;
      }
      want("op", "}", "expected '}' here");
      return fin({ k: "dict", ks, vs }, s);
    }
    if (is("NL") || is("EOF")) err("this line ends too soon");
    err(`didn't expect '${s.v || s.t}' here`);
  }
  function fparts(raw, ln) {
    const out = [];
    let i = 0,
      lit = "";
    while (i < raw.length) {
      const c = raw[i];
      if (c == "{" && raw[i + 1] == "{") {
        lit += "{";
        i += 2;
        continue;
      }
      if (c == "}" && raw[i + 1] == "}") {
        lit += "}";
        i += 2;
        continue;
      }
      if (c == "{") {
        if (lit) out.push(lit);
        lit = "";
        let j = i + 1,
          d = 0,
          q = null;
        for (; j < raw.length; j++) {
          const x = raw[j];
          if (q) {
            if (x == q) q = null;
            continue;
          }
          if (x == '"' || x == "'") q = x;
          else if ("([{".includes(x)) d++;
          else if (")]}".includes(x)) {
            if (x == "}" && d == 0) break;
            d--;
          }
        }
        if (j >= raw.length) throw new PyErr("SyntaxError", "this f-string is missing a '}'", ln);
        let inner = raw.slice(i + 1, j),
          spec = "",
          dd = 0,
          qq = null;
        for (let k = 0; k < inner.length; k++) {
          const x = inner[k];
          if (qq) {
            if (x == qq) qq = null;
            continue;
          }
          if (x == '"' || x == "'") qq = x;
          else if ("([{".includes(x)) dd++;
          else if (")]}".includes(x)) dd--;
          else if (x == ":" && dd == 0 && inner[k + 1] != "=") {
            spec = inner.slice(k + 1);
            inner = inner.slice(0, k);
            break;
          }
        }
        inner = inner.replace(/![rsa]\s*$/, "");
        out.push({ e: pyParse(inner, "expr", ln - 1), spec });
        i = j + 1;
        continue;
      }
      lit += c;
      i++;
    }
    if (lit) out.push(lit);
    return out;
  }
  if (mode == "expr") {
    while (is("NL")) nx();
    if (is("EOF")) err("this is empty");
    const e = tupleE();
    while (is("NL")) nx();
    if (!is("EOF")) err("there's something extra at the end");
    return e;
  }
  return program();
}

/* ---- values ---- */
const tn = (v) =>
  v instanceof PyFile
    ? "file"
    : v === null
      ? "NoneType"
      : typeof v == "boolean"
        ? "bool"
        : typeof v == "number"
          ? "int"
          : v instanceof PyF
            ? "float"
            : typeof v == "string"
              ? "str"
              : Array.isArray(v)
                ? v.tup
                  ? "tuple"
                  : "list"
                : v instanceof PyD
                  ? "dict"
                  : v && v.fnRef
                    ? "function"
                    : "object";
const isN = (v) => typeof v == "number" || typeof v == "boolean" || v instanceof PyF,
  nvl = (v) => (v instanceof PyF ? v.v : +v),
  mkN = (x, f) => (f ? new PyF(x) : x);
const fmtF = (x) =>
  !isFinite(x)
    ? x > 0
      ? "inf"
      : x < 0
        ? "-inf"
        : "nan"
    : Number.isInteger(x) && Math.abs(x) < 1e16
      ? x.toFixed(1)
      : Math.abs(x) >= 1e16
        ? String(x).replace(/e\+?/, "e+").replace(/e\+-/, "e-")
        : String(x);
function pstr(v) {
  return v instanceof PyMod
    ? `<module '${v.m}'>`
    : v && v.mfn
      ? `<function ${v.mfn[1]}>`
      : v instanceof PyFile
        ? `<file '${v.n}'>`
        : v === null
          ? "None"
          : v === true
            ? "True"
            : v === false
              ? "False"
              : v instanceof PyF
                ? fmtF(v.v)
                : Array.isArray(v)
                  ? v.tup
                    ? "(" + v.map(prep).join(", ") + (v.length == 1 ? "," : "") + ")"
                    : "[" + v.map(prep).join(", ") + "]"
                  : v instanceof PyD
                    ? "{" +
                      v
                        .items()
                        .map(([k, x]) => prep(k) + ": " + prep(x))
                        .join(", ") +
                      "}"
                    : v && v.fnRef
                      ? `<function ${v.fnRef}>`
                      : String(v);
}
function prep(v) {
  return typeof v == "string"
    ? v.includes("'") && !v.includes('"')
      ? '"' + v.replace(/\\/g, "\\\\").replace(/\n/g, "\\n") + '"'
      : "'" + v.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\n/g, "\\n") + "'"
    : pstr(v);
}
const truthy = (v) =>
  v === null
    ? false
    : Array.isArray(v)
      ? v.length > 0
      : v instanceof PyD
        ? v.size > 0
        : v instanceof PyF
          ? v.v !== 0
          : !!v;
function peq(a, b) {
  if (isN(a) && isN(b)) return nvl(a) == nvl(b);
  if (Array.isArray(a) && Array.isArray(b))
    return !!a.tup == !!b.tup && a.length == b.length && a.every((x, i) => peq(x, b[i]));
  if (a instanceof PyD && b instanceof PyD)
    return a.size == b.size && a.items().every(([k, v]) => b.has(k) && peq(v, b.get(k)));
  return a === b;
}
function prpt(a, k) {
  if (typeof a == "string") return k > 0 ? a.repeat(k) : "";
  let r = [];
  for (let i = 0; i < k; i++) r = r.concat(a);
  return a.tup ? mkT(r) : r;
}
function toSeq(v) {
  if (v instanceof PyFile) return fileLines(v);
  if (typeof v == "string") return [...v];
  if (Array.isArray(v)) return v;
  if (v instanceof PyD) return v.keys();
  throw new PyErr("TypeError", `'${tn(v)}' object is not iterable`);
}
function arith(op, a, b) {
  if (isN(a) && isN(b)) {
    const f = a instanceof PyF || b instanceof PyF,
      x = nvl(a),
      y = nvl(b);
    switch (op) {
      case "+":
        return mkN(x + y, f);
      case "-":
        return mkN(x - y, f);
      case "*":
        return mkN(x * y, f);
      case "/":
        if (y == 0) throw new PyErr("ZeroDivisionError", "division by zero");
        return new PyF(x / y);
      case "//":
        if (y == 0) throw new PyErr("ZeroDivisionError", "integer division by zero");
        return mkN(Math.floor(x / y), f);
      case "%":
        if (y == 0) throw new PyErr("ZeroDivisionError", "modulo by zero");
        return mkN(x - y * Math.floor(x / y), f);
      case "**":
        return mkN(x ** y, f || y < 0);
    }
  }
  if (op == "+" && typeof a == "string" && typeof b == "string") return a + b;
  if (op == "+" && Array.isArray(a) && Array.isArray(b) && !!a.tup == !!b.tup) {
    const r = a.concat(b);
    return a.tup ? mkT(r) : r;
  }
  if (op == "*") {
    if ((typeof a == "string" || Array.isArray(a)) && typeof b == "number") return prpt(a, b);
    if ((typeof b == "string" || Array.isArray(b)) && typeof a == "number") return prpt(b, a);
  }
  if (op == "%" && typeof a == "string") {
    const args = Array.isArray(b) && b.tup ? b : [b];
    let k = 0;
    return a.replace(/%([-0-9.]*)([sdfr%])/g, (m, spec, t) => {
      if (t == "%") return "%";
      const v = args[k++];
      if (v === undefined) throw new PyErr("TypeError", "not enough arguments for format string");
      if (t == "s") return pstr(v);
      if (t == "r") return prep(v);
      if (t == "d") return String(Math.trunc(nvl(v)));
      const pm = /\.(\d+)/.exec(spec);
      return nvl(v).toFixed(pm ? +pm[1] : 6);
    });
  }
  if (op == "+" && typeof a == "string")
    throw new PyErr("TypeError", `can only concatenate str (not "${tn(b)}") to str`);
  if (op == "+" && Array.isArray(a))
    throw new PyErr("TypeError", `can only concatenate ${tn(a)} (not "${tn(b)}") to ${tn(a)}`);
  throw new PyErr("TypeError", `unsupported operand type(s) for ${op}: '${tn(a)}' and '${tn(b)}'`);
}
function pcmp(op, a, b) {
  if (op == "==") return peq(a, b);
  if (op == "!=") return !peq(a, b);
  if (op == "in" || op == "not in") {
    let r;
    if (typeof b == "string") {
      if (typeof a != "string")
        throw new PyErr("TypeError", `'in <string>' requires string as left operand, not ${tn(a)}`);
      r = b.includes(a);
    } else if (Array.isArray(b)) r = b.some((x) => peq(x, a));
    else if (b instanceof PyD) r = b.has(a);
    else throw new PyErr("TypeError", `argument of type '${tn(b)}' is not iterable`);
    return op == "in" ? r : !r;
  }
  let x, y;
  if (isN(a) && isN(b)) {
    x = nvl(a);
    y = nvl(b);
  } else if (typeof a == "string" && typeof b == "string") {
    x = a;
    y = b;
  } else if (Array.isArray(a) && Array.isArray(b)) {
    for (let i = 0; i < Math.min(a.length, b.length); i++)
      if (!peq(a[i], b[i])) return pcmp(op, a[i], b[i]);
    x = a.length;
    y = b.length;
  } else
    throw new PyErr(
      "TypeError",
      `'${op}' not supported between instances of '${tn(a)}' and '${tn(b)}'`,
    );
  return op == "<" ? x < y : op == ">" ? x > y : op == "<=" ? x <= y : x >= y;
}
function pidx(o, i) {
  if (o instanceof PyD) return o.get(i);
  const nm = typeof o == "string" ? "string" : tn(o);
  if (typeof o != "string" && !Array.isArray(o))
    throw new PyErr("TypeError", `'${tn(o)}' object is not subscriptable`);
  if (typeof i != "number" && typeof i != "boolean")
    throw new PyErr("TypeError", `${nm} indices must be integers, not ${tn(i)}`);
  let k = +i;
  if (k < 0) k += o.length;
  if (k < 0 || k >= o.length) throw new PyErr("IndexError", `${nm} index out of range`);
  return o[k];
}
const needN = (f, x) => {
  if (!isN(x)) throw new PyErr("TypeError", `${f}() needs a number, not '${tn(x)}'`);
  return x;
};
const sortKey = (x, y) => (pcmp("<", x, y) ? -1 : pcmp(">", x, y) ? 1 : 0);
var FILES = {};
setTimeout(() => filesUI());
class PyFile {
  constructor(n, m) {
    this.n = n;
    this.m = m;
    this.pos = 0;
    this.closed = false;
  }
}
function fileOpen(n, m) {
  if (typeof n != "string") throw new PyErr("TypeError", "the file name must be a string");
  m = m === undefined || m === null ? "r" : String(m).replace("t", "");
  if (!/^[rwa]\+?$/.test(m)) throw new PyErr("ValueError", `invalid mode: '${m}'`);
  if (m[0] == "r" && !(n in FILES))
    throw new PyErr("FileNotFoundError", `No such file: '${n}' (add it in the Files box)`);
  if (m[0] == "w") FILES[n] = "";
  if (m[0] == "a" && !(n in FILES)) FILES[n] = "";
  filesUI();
  return new PyFile(n, m);
}
function fileMeth(f, m, a) {
  if (f.closed) throw new PyErr("ValueError", "I/O operation on closed file");
  const txt = FILES[f.n] || "";
  switch (m) {
    case "read": {
      if (f.m[0] != "r") throw new PyErr("UnsupportedOperation", "not readable");
      const r = txt.slice(f.pos);
      f.pos = txt.length;
      return r;
    }
    case "readline": {
      if (f.m[0] != "r") throw new PyErr("UnsupportedOperation", "not readable");
      if (f.pos >= txt.length) return "";
      const i = txt.indexOf("\n", f.pos),
        e = i < 0 ? txt.length : i + 1,
        r = txt.slice(f.pos, e);
      f.pos = e;
      return r;
    }
    case "readlines": {
      const r = [];
      let l;
      while ((l = fileMeth(f, "readline", [])) !== "") r.push(l);
      return r;
    }
    case "write": {
      if (f.m[0] == "r") throw new PyErr("UnsupportedOperation", "not writable");
      if (typeof a[0] != "string")
        throw new PyErr("TypeError", `write() argument must be str, not ${tn(a[0])}`);
      FILES[f.n] = txt + a[0];
      filesUI();
      return a[0].length;
    }
    case "close":
      f.closed = true;
      filesUI();
      return null;
  }
  throw new PyErr("AttributeError", `file object has no attribute '${m}'`);
}
const fileLines = (f) => {
  if (f.closed) throw new PyErr("ValueError", "I/O operation on closed file");
  const t = (FILES[f.n] || "").slice(f.pos);
  return t ? t.split(/(?<=\n)/) : [];
};
const BI = {
  open: (n, m) => fileOpen(n, m),
  int(x) {
    if (x === undefined) return 0;
    if (typeof x == "string") {
      const t = x.trim().replace(/_/g, "");
      if (!/^[-+]?\d+$/.test(t))
        throw new PyErr("ValueError", `invalid literal for int() with base 10: ${prep(x)}`);
      return parseInt(t, 10);
    }
    if (isN(x)) return Math.trunc(nvl(x));
    throw new PyErr("TypeError", `int() can't convert a ${tn(x)}`);
  },
  float(x) {
    if (x === undefined) return new PyF(0);
    if (typeof x == "string") {
      const t = x.trim();
      if (/^[-+]?(inf|infinity)$/i.test(t)) return new PyF(t[0] == "-" ? -Infinity : Infinity);
      if (!/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(t))
        throw new PyErr("ValueError", `could not convert string to float: ${prep(x)}`);
      return new PyF(+t);
    }
    if (isN(x)) return new PyF(nvl(x));
    throw new PyErr("TypeError", `float() can't convert a ${tn(x)}`);
  },
  str(x) {
    return x === undefined ? "" : pstr(x);
  },
  bool(x) {
    return x === undefined ? false : truthy(x);
  },
  len(x) {
    if (typeof x == "string" || Array.isArray(x)) return x.length;
    if (x instanceof PyD) return x.size;
    throw new PyErr("TypeError", `object of type '${tn(x)}' has no len()`);
  },
  abs(x) {
    needN("abs", x);
    return mkN(Math.abs(nvl(x)), x instanceof PyF);
  },
  round(x, d) {
    needN("round", x);
    const v = nvl(x);
    if (d === undefined || d === null) {
      const r = Math.round(v);
      return Math.abs(v % 1) === 0.5 ? 2 * Math.round(v / 2) : r;
    }
    const dd = nvl(d);
    let r;
    if (dd < 0) {
      const q = 10 ** -dd;
      r = Math.round(v / q) * q;
    } else {
      const av = Math.abs(v),
        ex = av.toFixed(Math.min(100, dd + 30)),
        [ip, fp = ""] = ex.split("."),
        rest = fp.slice(dd);
      if (/^50*$/.test(rest)) {
        const tr = +(ip + (dd > 0 ? "." + fp.slice(0, dd) : "")),
          ld = +(dd > 0 ? fp[dd - 1] : ip[ip.length - 1]);
        r = ld % 2 == 0 ? tr : +(tr + 10 ** -dd).toFixed(dd);
      } else r = +av.toFixed(dd);
      if (v < 0) r = -r;
    }
    return x instanceof PyF || nvl(d) > 0 ? new PyF(r) : r;
  },
  range(a, b, c) {
    [a, b, c].forEach((v) => {
      if (v !== undefined && typeof v != "number")
        throw new PyErr("TypeError", `range() needs whole numbers, not '${tn(v)}'`);
    });
    if (b === undefined) {
      b = a;
      a = 0;
    }
    c = c ?? 1;
    if (c == 0) throw new PyErr("ValueError", "range() step must not be zero");
    const r = [];
    if (c > 0) for (let i = a; i < b; i += c) r.push(i);
    else for (let i = a; i > b; i += c) r.push(i);
    if (r.length > 1e6) throw new PyErr("MemoryError", "that range is too big");
    return r;
  },
  min(...a) {
    const l = a.length == 1 ? toSeq(a[0]) : a;
    if (!l.length) throw new PyErr("ValueError", "min() arg is an empty sequence");
    return l.reduce((m, x) => (pcmp("<", x, m) ? x : m));
  },
  max(...a) {
    const l = a.length == 1 ? toSeq(a[0]) : a;
    if (!l.length) throw new PyErr("ValueError", "max() arg is an empty sequence");
    return l.reduce((m, x) => (pcmp(">", x, m) ? x : m));
  },
  sum(l, st) {
    return toSeq(l).reduce((s, x) => arith("+", s, x), st ?? 0);
  },
  list(x) {
    return x === undefined ? [] : toSeq(x).slice();
  },
  tuple(x) {
    return mkT(x === undefined ? [] : toSeq(x).slice());
  },
  dict() {
    return new PyD();
  },
  enumerate(x, s) {
    return toSeq(x).map((v, i) => mkT([i + (s ? nvl(s) : 0), v]));
  },
  zip(...as) {
    const ss = as.map(toSeq),
      n = ss.length ? Math.min(...ss.map((s) => s.length)) : 0;
    return Array.from({ length: n }, (_, i) => mkT(ss.map((s) => s[i])));
  },
  reversed(x) {
    return toSeq(x).slice().reverse();
  },
  ord(c) {
    if (typeof c != "string" || [...c].length != 1)
      throw new PyErr("TypeError", "ord() expected a single character");
    return c.codePointAt(0);
  },
  chr(n) {
    if (typeof n != "number") throw new PyErr("TypeError", "chr() needs a whole number");
    return String.fromCodePoint(n);
  },
  pow(a, b) {
    return arith("**", a, b);
  },
  divmod(a, b) {
    return mkT([arith("//", a, b), arith("%", a, b)]);
  },
  type(x) {
    return `<class '${tn(x)}'>`;
  },
};
function rnd(f, a) {
  if (f == "randint") {
    const [x, y] = a.map(nvl);
    return x + Math.floor(Math.random() * (y - x + 1));
  }
  if (f == "random") return new PyF(Math.random());
  if (f == "choice") {
    const s = toSeq(a[0]);
    if (!s.length) throw new PyErr("IndexError", "cannot choose from an empty sequence");
    return s[Math.floor(Math.random() * s.length)];
  }
  if (f == "randrange") {
    const r = BI.range(...a);
    if (!r.length) throw new PyErr("ValueError", "empty range for randrange()");
    return r[Math.floor(Math.random() * r.length)];
  }
  if (f == "shuffle") {
    const l = a[0];
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return null;
  }
  if (f == "uniform") {
    const [x, y] = a.map(nvl);
    return new PyF(x + Math.random() * (y - x));
  }
  throw new PyErr("AttributeError", `module 'random' has no attribute '${f}'`);
}
function mathF(f, a) {
  const M = {
    sqrt: Math.sqrt,
    floor: (x) => Math.floor(x),
    ceil: (x) => Math.ceil(x),
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,
    log: Math.log,
    fabs: Math.abs,
  };
  if (!M[f]) throw new PyErr("AttributeError", `module 'math' has no attribute '${f}'`);
  const x = nvl(needN(f, a[0]));
  if (f == "sqrt" && x < 0) throw new PyErr("ValueError", "math domain error");
  const r = M[f](x);
  return f == "floor" || f == "ceil" ? r : new PyF(r);
}
const MUT = new Set([
  "append",
  "pop",
  "insert",
  "remove",
  "sort",
  "reverse",
  "clear",
  "update",
  "extend",
]);
function pyFormat(s, args, kw) {
  let auto = 0;
  return s.replace(/\{\{|\}\}|\{([^{}:!]*)(?:![rs])?(?::([^{}]*))?\}/g, (m, i, spec) => {
    if (m == "{{") return "{";
    if (m == "}}") return "}";
    const v = i === "" ? args[auto++] : /^\d+$/.test(i) ? args[+i] : kw[i];
    if (v === undefined) throw new PyErr("IndexError", "format() is missing a value");
    return fmtSpec(v, spec);
  });
}
function meth(o, m, a, kw) {
  if (o instanceof PyFile) return fileMeth(o, m, a);
  const s1 = () => {
    const v = a[0];
    if (typeof v != "string") throw new PyErr("TypeError", `${m}() needs a string, not '${tn(v)}'`);
    return v;
  };
  if (typeof o == "string")
    switch (m) {
      case "upper":
        return o.toUpperCase();
      case "lower":
        return o.toLowerCase();
      case "strip":
      case "lstrip":
      case "rstrip": {
        const cs = a.length && a[0] !== null ? s1() : null,
          re = cs ? "[" + cs.replace(/[\\\]^-]/g, "\\$&") + "]" : "\\s";
        return m == "lstrip"
          ? o.replace(new RegExp("^" + re + "+"), "")
          : m == "rstrip"
            ? o.replace(new RegExp(re + "+$"), "")
            : o.replace(new RegExp("^" + re + "+|" + re + "+$", "g"), "");
      }
      case "isdigit":
      case "isnumeric":
      case "isdecimal":
        return /^\d+$/.test(o);
      case "isalpha":
        return /^[A-Za-z\u00c0-\uffff]+$/.test(o);
      case "isalnum":
        return /^[A-Za-z0-9\u00c0-\uffff]+$/.test(o);
      case "isupper":
        return /[A-Z]/.test(o) && o == o.toUpperCase();
      case "islower":
        return /[a-z]/.test(o) && o == o.toLowerCase();
      case "isspace":
        return /^\s+$/.test(o);
      case "replace":
        return o.split(s1()).join(pstr(a[1]));
      case "split":
        return a.length && a[0] !== null ? o.split(s1()) : o.trim().split(/\s+/).filter(Boolean);
      case "count":
        return o.split(s1()).length - 1;
      case "find":
        return o.indexOf(s1());
      case "index": {
        const k = o.indexOf(s1());
        if (k < 0) throw new PyErr("ValueError", "substring not found");
        return k;
      }
      case "startswith":
        return o.startsWith(s1());
      case "endswith":
        return o.endsWith(s1());
      case "title":
        return o.toLowerCase().replace(/(^|[^A-Za-z])([a-z])/g, (x, p, c) => p + c.toUpperCase());
      case "capitalize":
        return o.charAt(0).toUpperCase() + o.slice(1).toLowerCase();
      case "swapcase":
        return [...o]
          .map((c) => (c == c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()))
          .join("");
      case "center": {
        const w = nvl(a[0]),
          f = a[1] ?? " ";
        if (o.length >= w) return o;
        const l = Math.floor((w - o.length) / 2);
        return f.repeat(l) + o + f.repeat(w - o.length - l);
      }
      case "zfill":
        return o.padStart(nvl(a[0]), "0");
      case "ljust":
        return o.padEnd(nvl(a[0]), a[1] ?? " ");
      case "rjust":
        return o.padStart(nvl(a[0]), a[1] ?? " ");
      case "format":
        return pyFormat(o, a, kw);
      case "join":
        return toSeq(a[0])
          .map((x) => {
            if (typeof x != "string")
              throw new PyErr("TypeError", `sequence item: expected str instance, ${tn(x)} found`);
            return x;
          })
          .join(o);
    }
  if (o instanceof PyD)
    switch (m) {
      case "keys":
        return o.keys();
      case "values":
        return o.vals();
      case "items":
        return o.items();
      case "get":
        return o.has(a[0]) ? o.get(a[0]) : a.length > 1 ? a[1] : null;
      case "pop":
        if (o.has(a[0])) {
          const v = o.get(a[0]);
          o.del(a[0]);
          return v;
        }
        if (a.length > 1) return a[1];
        throw new PyErr("KeyError", prep(a[0]));
      case "clear":
        o.m.clear();
        return null;
      case "update": {
        if (!(a[0] instanceof PyD)) throw new PyErr("TypeError", "update() needs a dictionary");
        a[0].items().forEach(([k, v]) => o.set(k, v));
        return null;
      }
      case "copy": {
        const d = new PyD();
        o.items().forEach(([k, v]) => d.set(k, v));
        return d;
      }
    }
  if (Array.isArray(o)) {
    if (m == "count") return o.filter((x) => peq(x, a[0])).length;
    if (m == "index") {
      const k = o.findIndex((x) => peq(x, a[0]));
      if (k < 0) throw new PyErr("ValueError", `${prep(a[0])} is not in ${tn(o)}`);
      return k;
    }
    if (!o.tup)
      switch (m) {
        case "append":
          o.push(a[0]);
          return null;
        case "extend":
          o.push(...toSeq(a[0]));
          return null;
        case "pop": {
          if (!o.length) throw new PyErr("IndexError", "pop from empty list");
          if (a.length) {
            let k = nvl(a[0]);
            if (k < 0) k += o.length;
            if (k < 0 || k >= o.length) throw new PyErr("IndexError", "pop index out of range");
            return o.splice(k, 1)[0];
          }
          return o.pop();
        }
        case "insert": {
          let k = nvl(a[0]);
          if (k < 0) k = Math.max(0, o.length + k);
          o.splice(Math.min(k, o.length), 0, a[1]);
          return null;
        }
        case "remove": {
          const k = o.findIndex((x) => peq(x, a[0]));
          if (k < 0) throw new PyErr("ValueError", "list.remove(x): x not in list");
          o.splice(k, 1);
          return null;
        }
        case "sort":
          o.sort(sortKey);
          if (kw.reverse && truthy(kw.reverse)) o.reverse();
          return null;
        case "reverse":
          o.reverse();
          return null;
        case "clear":
          o.length = 0;
          return null;
        case "copy":
          return o.slice();
      }
  }
  throw new PyErr("AttributeError", `'${tn(o)}' object has no attribute '${m}'`);
}
function fmtSpec(v, spec) {
  if (!spec) return pstr(v);
  const m = /^(.?[<>^=])?([+ -]?)(0?)(\d*)(,?)(?:\.(\d+))?([fdeEs%gn]?)$/.exec(spec);
  if (!m) return pstr(v);
  let [, al, sg, z, wd, cm, pr, ty] = m;
  let fillC = " ",
    a2 = "";
  if (al) {
    if (al.length == 2) {
      fillC = al[0];
      a2 = al[1];
    } else a2 = al;
  }
  let s;
  if (
    isN(v) &&
    (ty == "f" || ty == "%" || ((ty == "" || ty == "g" || ty == "n") && pr && v instanceof PyF))
  ) {
    let x = nvl(v);
    if (ty == "%") x *= 100;
    s = x.toFixed(pr ? +pr : 6);
  } else if (isN(v) && (ty == "f" || ty == "%")) s = nvl(v).toFixed(pr ? +pr : 6);
  else if (isN(v) && (ty == "e" || ty == "E")) {
    s = nvl(v)
      .toExponential(pr ? +pr : 6)
      .replace(/e([+-])(\d)$/, "e$10$2");
    if (ty == "E") s = s.toUpperCase();
  } else if (isN(v) && ty == "d") s = String(Math.trunc(nvl(v)));
  else s = pstr(v);
  if (cm && isN(v)) {
    const [i0, d0] = s.split(".");
    s = i0.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (d0 !== undefined ? "." + d0 : "");
  }
  if (ty == "%") s += "%";
  if (sg == "+" && isN(v) && nvl(v) >= 0) s = "+" + s;
  if (wd) {
    const w = +wd;
    if (z && !al) {
      fillC = "0";
      a2 = "=";
    }
    a2 = a2 || (isN(v) ? ">" : "<");
    if (s.length < w) {
      const pad = w - s.length;
      s =
        a2 == "<"
          ? s + fillC.repeat(pad)
          : a2 == ">"
            ? fillC.repeat(pad) + s
            : a2 == "="
              ? s[0] == "-" || s[0] == "+"
                ? s[0] + fillC.repeat(pad) + s.slice(1)
                : fillC.repeat(pad) + s
              : fillC.repeat(Math.floor(pad / 2)) + s + fillC.repeat(Math.ceil(pad / 2));
    }
  }
  return s;
}

/* ---- engine ---- */
let ENV = null;
class PyMod {
  constructor(m) {
    this.m = m;
  }
}
const MODS = {
    random: ["randint", "random", "choice", "randrange", "shuffle", "uniform"],
    math: ["sqrt", "floor", "ceil", "sin", "cos", "tan", "log", "fabs", "pi", "e"],
    time: ["sleep"],
  },
  BARE = {
    randint: "random",
    choice: "random",
    randrange: "random",
    shuffle: "random",
    uniform: "random",
    sqrt: "math",
    floor: "math",
    ceil: "math",
    pi: "math",
  };
function chkMod(m) {
  if (!MODS[m])
    throw new PyErr(
      "ModuleNotFoundError",
      `No module named '${m}'. You can use random, math and time here.`,
    );
}
function modAttr(m, a) {
  if (m == "math" && a == "pi") return new PyF(Math.PI);
  if (m == "math" && a == "e") return new PyF(Math.E);
  if (MODS[m].includes(a)) return { mfn: [m, a] };
  throw new PyErr("AttributeError", `module '${m}' has no attribute '${a}'`);
}
function callMod(m, f, a) {
  if (m == "random") return rnd(f, a);
  if (m == "math") return mathF(f, a);
  if (m == "time" && f == "sleep") return null;
  throw new PyErr("AttributeError", `module '${m}' has no attribute '${f}'`);
}
function bindQ(F, k, v) {
  (F.fn && !F.glob.has(k) ? F.vars : ENV.G)[k] = v;
}
function lookup(F, k) {
  if (F.comp) {
    if (k in F.vars) return F.vars[k];
    return lookup(F.parent, k);
  }
  if (F.fn && !F.glob.has(k) && k in F.vars) return F.vars[k];
  if (k in ENV.G) return ENV.G[k];
  return undefined;
}
function getVar(F, k) {
  const v = lookup(F, k);
  if (v !== undefined) return v;
  if (ENV.mode != "code") {
    if (BARE[k]) return modAttr(BARE[k], k);
    if (MODS[k]) return new PyMod(k);
  }
  if (BI[k] || k == "print" || k == "input" || k == "sorted" || (ENV.charts[k] && k != "Main"))
    return { fnRef: k };
  throw new PyErr("NameError", `name '${k}' is not defined`);
}
function setVar(F, k, v) {
  (F.fn && !F.glob.has(k) ? F.vars : ENV.G)[k] = v;
  ENV.set(F, k, v);
}
function* evE(e, F) {
  switch (e.k) {
    case "num":
      return e.f ? new PyF(e.v) : e.v;
    case "str":
      return e.v;
    case "const":
      return e.v;
    case "fstr": {
      let s = "";
      for (const q of e.parts) {
        if (typeof q == "string") s += q;
        else {
          const v = yield* evE(q.e, F);
          s += fmtSpec(v, q.spec);
        }
      }
      return s;
    }
    case "name":
      return getVar(F, e.id);
    case "list": {
      const a = [];
      for (const x of e.a) a.push(yield* evE(x, F));
      return a;
    }
    case "tuple": {
      const a = [];
      for (const x of e.a) a.push(yield* evE(x, F));
      return mkT(a);
    }
    case "dict": {
      const d = new PyD();
      for (let i = 0; i < e.ks.length; i++) {
        const k = yield* evE(e.ks[i], F);
        const v = yield* evE(e.vs[i], F);
        d.set(k, v);
      }
      return d;
    }
    case "index": {
      const o = yield* evE(e.o, F);
      const i = yield* evE(e.i, F);
      return pidx(o, i);
    }
    case "slice": {
      const o = yield* evE(e.o, F);
      let lo = null,
        hi = null,
        st = 1;
      if (e.lo) lo = nvl(yield* evE(e.lo, F));
      if (e.hi) hi = nvl(yield* evE(e.hi, F));
      if (e.st) st = nvl(yield* evE(e.st, F));
      if (typeof o != "string" && !Array.isArray(o))
        throw new PyErr("TypeError", `'${tn(o)}' object is not subscriptable`);
      if (st == 0) throw new PyErr("ValueError", "slice step cannot be zero");
      const L = o.length,
        ix = [];
      if (st > 0) {
        const a = lo === null ? 0 : lo < 0 ? Math.max(0, L + lo) : Math.min(L, lo),
          b = hi === null ? L : hi < 0 ? Math.max(0, L + hi) : Math.min(L, hi);
        for (let i = a; i < b; i += st) ix.push(i);
      } else {
        const a = lo === null ? L - 1 : lo < 0 ? L + lo : Math.min(L - 1, lo),
          b = hi === null ? -1 : hi < 0 ? Math.max(-1, L + hi) : Math.min(L - 1, hi);
        for (let i = a; i > b; i += st) ix.push(i);
      }
      const r = ix.map((i) => o[i]);
      return typeof o == "string" ? r.join("") : o.tup ? mkT(r) : r;
    }
    case "un": {
      const v = yield* evE(e.x, F);
      if (e.op == "not") return !truthy(v);
      if (!isN(v)) throw new PyErr("TypeError", `bad operand type for unary ${e.op}: '${tn(v)}'`);
      return e.op == "-" ? mkN(-nvl(v), v instanceof PyF) : v;
    }
    case "bin": {
      const a = yield* evE(e.l, F);
      const b = yield* evE(e.r, F);
      return arith(e.op, a, b);
    }
    case "bool": {
      const a = yield* evE(e.l, F);
      if (e.op == "and" ? !truthy(a) : truthy(a)) return a;
      return yield* evE(e.r, F);
    }
    case "cmp": {
      let a = yield* evE(e.es[0], F);
      for (let i = 0; i < e.ops.length; i++) {
        const b = yield* evE(e.es[i + 1], F);
        if (!pcmp(e.ops[i], a, b)) return false;
        a = b;
      }
      return true;
    }
    case "ifexp": {
      const c = yield* evE(e.c, F);
      return yield* evE(truthy(c) ? e.a : e.b, F);
    }
    case "lcomp": {
      const seq = toSeq(yield* evE(e.it, F)).slice(),
        F2 = { vars: {}, glob: new Set(), fn: F.fn, comp: true, parent: F },
        out = [];
      for (const x of seq) {
        bindLocal(F2, e.v, x);
        let ok = true;
        for (const c of e.conds) {
          if (!truthy(yield* evE(c, F2))) {
            ok = false;
            break;
          }
        }
        if (ok) out.push(yield* evE(e.el, F2));
      }
      return out;
    }
    case "attr": {
      if (e.o.k == "name") {
        const o =
          e.o.id in MODS && lookup(F, e.o.id) === undefined && ENV.mode != "code"
            ? new PyMod(e.o.id)
            : yield* evE(e.o, F);
        if (o instanceof PyMod) return modAttr(o.m, e.a);
      }
      throw new PyErr("AttributeError", `'${e.a}' needs brackets after it, like ${e.a}()`);
    }
    case "call":
      return yield* evCall(e, F);
  }
  throw new PyErr("SyntaxError", "this isn't supported here");
}
function bindLocal(F2, v, x) {
  if (typeof v == "string") {
    F2.vars[v] = x;
    return;
  }
  const s = toSeq(x);
  if (s.length != v.length)
    throw new PyErr("ValueError", `expected ${v.length} values to unpack, got ${s.length}`);
  v.forEach((n, i) => (F2.vars[n] = s[i]));
}
function* evCall(e, F) {
  const args = [];
  for (const a of e.args) args.push(yield* evE(a, F));
  const kw = {};
  for (const k in e.kw) kw[k] = yield* evE(e.kw[k], F);
  if (e.f.k == "attr") {
    if (e.f.o.k == "name" && MODS[e.f.o.id] && lookup(F, e.f.o.id) === undefined) {
      if (ENV.mode == "code")
        throw new PyErr(
          "NameError",
          `name '${e.f.o.id}' is not defined. Add  import ${e.f.o.id}  at the top of your program.`,
        );
      modAttr(e.f.o.id, e.f.a);
      return callMod(e.f.o.id, e.f.a, args);
    }
    {
      const mo = e.f.o.k == "name" ? lookup(F, e.f.o.id) : undefined;
      if (mo instanceof PyMod) {
        modAttr(mo.m, e.f.a);
        return callMod(mo.m, e.f.a, args);
      }
    }
    const o = yield* evE(e.f.o, F);
    const r = meth(o, e.f.a, args, kw);
    if ((Array.isArray(o) || o instanceof PyD) && MUT.has(e.f.a) && e.f.o.k == "name")
      ENV.set(F, e.f.o.id, o);
    return r;
  }
  if (e.f.k != "name") throw new PyErr("TypeError", "this can't be called");
  let nm = e.f.id;
  let own = lookup(F, nm);
  if (own === undefined && ENV.mode != "code" && BARE[nm]) own = modAttr(BARE[nm], nm);
  if (own === undefined && ENV.mode != "code" && nm == "random" && !ENV.charts.random)
    own = { mfn: ["random", "random"] };
  if (own && own.mfn) return callMod(own.mfn[0], own.mfn[1], args);
  if (own === undefined && ENV.mode == "code" && BARE[nm] && !ENV.charts[nm])
    throw new PyErr(
      "NameError",
      `name '${nm}' is not defined. Add  from ${BARE[nm]} import ${nm}  at the top of your program.`,
    );
  if (own !== undefined) {
    if (own && own.fnRef) nm = own.fnRef;
    else throw new PyErr("TypeError", `'${tn(own)}' object is not callable`);
  }
  if (ENV.charts[nm] && nm != "Main") return yield* runChart(nm, args, kw);
  if (nm == "input") {
    const pr = args.length ? pstr(args[0]) : "";
    const ans = yield { input: pr };
    return ans;
  }
  if (nm == "print") {
    const sep = kw.sep !== undefined && kw.sep !== null ? pstr(kw.sep) : " ",
      end = kw.end !== undefined && kw.end !== null ? pstr(kw.end) : "\n";
    ENV.out(args.map(pstr).join(sep) + end);
    return null;
  }
  if (nm == "sorted") {
    const r = toSeq(args[0]).slice().sort(sortKey);
    if (kw.reverse && truthy(kw.reverse)) r.reverse();
    return r;
  }
  if (nm == "enumerate" && kw.start !== undefined) args[1] = kw.start;
  if (nm == "round" && kw.ndigits !== undefined) args[1] = kw.ndigits;
  if (nm == "open" && kw.mode !== undefined) args[1] = kw.mode;
  if (BI[nm]) return BI[nm](...args);
  throw new PyErr("NameError", `name '${nm}' is not defined`);
}
function* assignT(t, v, F) {
  if (t.k == "name") {
    setVar(F, t.id, v);
    return;
  }
  if (t.k == "tuple" || t.k == "list") {
    const s = toSeq(v);
    if (s.length < t.a.length)
      throw new PyErr(
        "ValueError",
        `not enough values to unpack (expected ${t.a.length}, got ${s.length})`,
      );
    if (s.length > t.a.length)
      throw new PyErr("ValueError", `too many values to unpack (expected ${t.a.length})`);
    for (let i = 0; i < t.a.length; i++) yield* assignT(t.a[i], s[i], F);
    return;
  }
  const o = yield* evE(t.o, F);
  const i = yield* evE(t.i, F);
  if (o instanceof PyD) {
    o.set(i, v);
  } else {
    if (!Array.isArray(o) || o.tup)
      throw new PyErr("TypeError", `'${tn(o)}' object does not support item assignment`);
    if (typeof i != "number")
      throw new PyErr("TypeError", `list indices must be integers, not ${tn(i)}`);
    let k = i;
    if (k < 0) k += o.length;
    if (k < 0 || k >= o.length) throw new PyErr("IndexError", "list assignment index out of range");
    o[k] = v;
  }
  if (t.o.k == "name") ENV.set(F, t.o.id, o);
}
function* exS(s, F) {
  switch (s.k) {
    case "assign": {
      const v = yield* evE(s.value, F);
      for (const t of s.targets) yield* assignT(t, v, F);
      return;
    }
    case "aug": {
      const c = yield* evE(s.target, F);
      const r = yield* evE(s.value, F);
      if (s.op == "+" && Array.isArray(c) && !c.tup && s.target.k == "name") {
        c.push(...toSeq(r));
        ENV.set(F, s.target.id, c);
        return;
      }
      yield* assignT(s.target, arith(s.op, c, r), F);
      return;
    }
    case "expr":
      yield* evE(s.value, F);
      return;
    case "pass":
      return;
    case "import": {
      if (s.from) {
        chkMod(s.from);
        const ns = s.star ? MODS[s.from].map((a) => [a, a]) : s.names || [];
        for (const [a, al] of ns) bindQ(F, al, modAttr(s.from, a));
      } else
        for (const [m, al] of s.mods || []) {
          chkMod(m);
          bindQ(F, al, new PyMod(m));
        }
      return;
    }
    case "global":
      s.names.forEach((n) => F.glob.add(n));
      return;
    case "del":
      for (const t of s.ts) {
        if (t.k == "name") {
          const sc = F.fn && !F.glob.has(t.id) && t.id in F.vars ? F.vars : ENV.G;
          if (!(t.id in sc)) throw new PyErr("NameError", `name '${t.id}' is not defined`);
          delete sc[t.id];
        } else {
          const o = yield* evE(t.o, F);
          const i = yield* evE(t.i, F);
          if (o instanceof PyD) o.del(i);
          else if (Array.isArray(o) && !o.tup) {
            let k = nvl(i);
            if (k < 0) k += o.length;
            if (k < 0 || k >= o.length)
              throw new PyErr("IndexError", "list assignment index out of range");
            o.splice(k, 1);
          } else throw new PyErr("TypeError", `'${tn(o)}' object doesn't support item deletion`);
          if (t.o.k == "name") ENV.set(F, t.o.id, o);
        }
      }
      return;
    case "return": {
      const v = s.value ? yield* evE(s.value, F) : null;
      return { ret: v };
    }
    case "break":
    case "continue":
      throw new PyErr(
        "SyntaxError",
        `'${s.k}' can't go inside a flowchart block - draw the arrow to where the loop goes next instead`,
      );
    default:
      throw new PyErr(
        "SyntaxError",
        `'${s.k}' can't go inside a block - draw it with arrows instead`,
      );
  }
}
const PCACHE = new Map();
function pcached(key, fn) {
  if (!PCACHE.has(key)) {
    try {
      PCACHE.set(key, { v: fn() });
    } catch (e) {
      PCACHE.set(key, { e });
    }
    if (PCACHE.size > 3000) PCACHE.clear();
  }
  const r = PCACHE.get(key);
  if (r.e) throw r.e;
  return r.v;
}
const normIO = (l) => {
  let m;
  l = l.trim();
  if ((m = /^INPUT\s+(\w+)$/i.exec(l))) return `${m[1]} = input()`;
  if (!/^print\s*\(/.test(l) && (m = /^(?:OUTPUT|PRINT)\s+(.+)$/i.exec(l))) return `print(${m[1]})`;
  return l;
};
const normCond = (t) => {
  t = (t || "")
    .trim()
    .replace(/\?\s*$/, "")
    .trim();
  let o = "",
    d = 0,
    q = null;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      o += c;
      if (c == "\\") {
        o += t[++i] || "";
        continue;
      }
      if (c == q) q = null;
      continue;
    }
    if (c == '"' || c == "'") {
      q = c;
      o += c;
      continue;
    }
    if ("([{".includes(c)) d++;
    if (")]}".includes(c)) d--;
    if (c == "=" && d == 0 && !"<>=!".includes(t[i - 1] || "") && t[i + 1] != "=") {
      o += "==";
      continue;
    }
    o += c;
  }
  return o;
};
const KN = {
  gT: "Terminator",
  gP: "Process",
  gIO: "Input / Output",
  gD: "Decision",
  gS: "Subroutine",
  gF: "File",
};
function blockStmts(n) {
  const txt = (n.tx || "")
    .split("\n")
    .map((l) => (n.t == "gIO" ? normIO(l) : l.trim()))
    .filter(Boolean)
    .join("\n");
  return pcached("b:" + txt, () => {
    const P = pyParse(txt);
    P.body.forEach((s) => {
      if (["if", "while", "for", "def"].includes(s.k))
        throw new PyErr(
          "SyntaxError",
          `an '${s.k}' can't go inside a ${KN[n.t]} block - use a Decision block and arrows`,
        );
    });
    return P.body;
  });
}
function splitTop(s) {
  const r = [];
  let d = 0,
    q = null,
    cur = "";
  for (const c of s) {
    if (q) {
      cur += c;
      if (c == q) q = null;
      continue;
    }
    if (c == '"' || c == "'") {
      q = c;
      cur += c;
      continue;
    }
    if ("([{".includes(c)) d++;
    if (")]}".includes(c)) d--;
    if (c == "," && d == 0) {
      r.push(cur);
      cur = "";
      continue;
    }
    cur += c;
  }
  if (cur.trim()) r.push(cur);
  return r.map((x) => x.trim()).filter(Boolean);
}
const fnParams = (tx) => {
  const m = /^\s*(?:def\s+)?\w+\s*\(([\s\S]*)\)\s*(?:->[^:]*)?:?\s*$/.exec(tx || "");
  return m ? splitTop(m[1]) : [];
};
const startName = (tx) => {
  const m = /^\s*(?:def\s+)?(\w+)\s*\(/.exec(tx || "");
  return m ? m[1] : null;
};
function* runChart(name, args, kw) {
  kw = kw || {};
  const FP = {};
  const C = ENV.charts[name];
  const st = C && (C.st || C.n.find((n) => n.t == "gT" && !n.e));
  if (!st)
    throw new PyErr(
      "FlowchartError",
      name == "Main"
        ? "the main program needs a Start block"
        : `the ${name} subroutine needs a Start block`,
    );
  const F = { vars: {}, glob: new Set(), fn: name == "Main" ? null : name };
  if (F.fn) {
    const ps = fnParams(st.tx).map((r) => {
      const m = /^(\w+)\s*(?::[^=]*)?(?:=\s*([\s\S]+))?$/.exec(r);
      return m ? { n: m[1], d: m[2] ? m[2].trim() : null } : { n: r, d: null };
    });
    if (args.length > ps.length)
      throw new PyErr(
        "TypeError",
        `${name}() takes ${ps.length} argument${ps.length == 1 ? "" : "s"} but ${args.length} ${args.length == 1 ? "was" : "were"} given`,
      );
    for (const k in kw)
      if (!ps.some((q) => q.n == k))
        throw new PyErr("TypeError", `${name}() got an unexpected keyword argument '${k}'`);
    if (++ENV.depth > 150) throw new PyErr("RecursionError", "maximum recursion depth exceeded");
    for (let i = 0; i < ps.length; i++) {
      const q = ps[i];
      let v;
      if (i < args.length) v = args[i];
      else if (q.n in kw) v = kw[q.n];
      else if (q.d !== null) {
        const ex = pcached("r:" + q.d, () => pyParse(q.d, "expr"));
        v = yield* evE(ex, { vars: {}, glob: new Set(), fn: null });
      } else throw new PyErr("TypeError", `${name}() is missing the argument '${q.n}'`);
      F.vars[q.n] = v;
      ENV.set(F, q.n, v);
    }
  }
  let cur = st;
  try {
    for (;;) {
      yield { step: 1, ch: name, id: cur.id, ln: cur.ln };
      ENV.where = { ch: name, n: cur };
      let port = "next";
      if (cur.t == "gT") {
        if (cur.e) {
          const m = /^return\b\s*([\s\S]*)$/i.exec((cur.tx || "").trim());
          if (m && m[1] && F.fn) {
            const ex = pcached("r:" + m[1], () => pyParse(m[1], "expr"));
            return yield* evE(ex, F);
          }
          return null;
        }
      } else if (cur.t == "gD") {
        const c = normCond(cur.tx);
        const ex = pcached("c:" + c, () => pyParse(c, "expr"));
        port = truthy(yield* evE(ex, F)) ? "yes" : "no";
        if (cur.fr && ENV.mode == "code" && FP[cur.fv]) {
          const pd = FP[cur.fv];
          delete FP[cur.fv];
          const sc = F.fn && !F.glob.has(cur.fv) ? F.vars : ENV.G;
          if (port == "yes") {
            if (cur.fr == "c") ENV.set(F, cur.fv, sc[cur.fv]);
          } else {
            if (pd.had) sc[cur.fv] = pd.old;
            else delete sc[cur.fv];
          }
        }
      } else if (cur.fr && ENV.mode == "code") {
        const sc = F.fn && !F.glob.has(cur.fv) ? F.vars : ENV.G,
          had = cur.fv in sc;
        FP[cur.fv] = { had, old: sc[cur.fv] };
        const s0 = ENV.set;
        ENV.set = () => {};
        try {
          for (const s of blockStmts(cur)) {
            const r = yield* exS(s, F);
            if (r && "ret" in r) return r.ret;
          }
        } finally {
          ENV.set = s0;
        }
      } else
        for (const s of blockStmts(cur)) {
          const r = yield* exS(s, F);
          if (r && "ret" in r) return r.ret;
        }
      const e = C.e.find((e) => e.f == cur.id && e.p == port);
      if (!e)
        throw new PyErr(
          "FlowchartError",
          `no ${port == "next" ? "" : port == "yes" ? "Yes " : "No "}arrow leaves this block`,
        );
      cur = C.n.find((n) => n.id == e.t);
      if (!cur) throw new PyErr("FlowchartError", "an arrow points to a block that isn't there");
    }
  } finally {
    if (F.fn) ENV.depth--;
  }
}

/* ---- charts on one canvas ---- */
function chartList() {
  const r = [];
  S.n.forEach((n) => {
    if (n.t == "start") r.push({ name: n.nm || "Main", st: n });
    else if (n.t == "gT" && !n.e) r.push({ name: startName(n.tx) || "Main", st: n });
  });
  return r;
}
function compOf(id) {
  const seen = new Set([id]),
    q = [id];
  while (q.length) {
    const x = q.shift();
    S.e.forEach((e) => {
      if (e.f == x && !seen.has(e.t) && byId(e.t)) {
        seen.add(e.t);
        q.push(e.t);
      }
    });
  }
  return S.n.filter((n) => seen.has(n.id));
}
function tabs() {}
function mergeCS(T) {
  const cs = T.cs || {};
  if (!Object.keys(cs).length && (T.act || "Main") == "Main") return;
  const all = { ...cs, [T.act || "Main"]: { n: T.n || [], e: T.e || [] } },
    main = all.Main || { n: [], e: [] };
  let n = [...main.n],
    e = [...main.e];
  for (const k of Object.keys(all)) {
    if (k == "Main") continue;
    const c = all[k];
    if (!c || !Array.isArray(c.n)) continue;
    const ox = n.length ? Math.max(...n.map((q) => q.x)) + W + 120 : 30,
      mnx = c.n.length ? Math.min(...c.n.map((q) => q.x)) : 0,
      dx = Math.round((ox - mnx) / 10) * 10,
      id = (x) => k + "~" + x;
    c.n.forEach((q) => {
      const m = { ...q, id: id(q.id), x: q.x + dx };
      if (m.t == "start") m.nm = k;
      if (m.t == "gT" && !m.e && !startName(m.tx)) m.tx = k + "()";
      n.push(m);
    });
    (c.e || []).forEach((x) => e.push({ ...x, f: id(x.f), t: id(x.t) }));
  }
  T.n = n;
  T.e = e;
  T.cs = {};
  T.act = "Main";
}
function placeCharts(charts) {
  const n = [],
    e = [];
  const order = ["Main", ...Object.keys(charts).filter((k) => k != "Main")];
  for (const k of order) {
    const c = charts[k];
    if (!c) continue;
    const ox = n.length ? Math.max(...n.map((q) => q.x)) + W + 140 : 70,
      mnx = c.n.length ? Math.min(...c.n.map((q) => q.x)) : 30,
      dx = Math.round((ox - mnx) / 10) * 10;
    c.n.forEach((q) => n.push({ ...q, x: q.x + dx }));
    e.push(...c.e);
  }
  S.n = n;
  S.e = e;
  S.cs = {};
  S.act = "Main";
}
function framesSvg() {
  const ch = chartList();
  if (ch.length < 2) return "";
  let h = "";
  const used = new Set();
  ch.forEach((c) => {
    const ns = compOf(c.st.id).filter((n) => !used.has(n.id));
    ns.forEach((n) => used.add(n.id));
    if (!ns.length) return;
    const x0 = Math.min(...ns.map((n) => n.x)) - 16,
      y0 = Math.max(2, Math.min(...ns.map((n) => n.y)) - 30),
      x1 = Math.max(...ns.map((n) => n.x + W)) + 16,
      y1 = Math.max(...ns.map((n) => n.y + hh(n))) + 18;
    const title =
      c.name == "Main"
        ? "Main program"
        : (GC ? "Subroutine: " : "Subprogram: ") + (GC ? c.st.tx || c.name : c.name);
    h += `<g class="frm"><rect class="frb" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="12"/><text class="frt" data-fr="${esc(c.st.id)}" x="${x0 + 10}" y="${y0 + 16}"><title>Drag to move this whole flowchart</title>${esc(title)}</text></g>`;
  });
  return h;
}
function newSub() {
  const names = new Set(chartList().map((c) => c.name));
  let k = 1;
  while (names.has("Sub" + k)) k++;
  const nm = "Sub" + k;
  const ox = S.n.length ? Math.round((Math.max(...S.n.map((q) => q.x)) + W + 120) / 10) * 10 : 30,
    y0 = 40,
    a = "n" + Date.now().toString(36),
    b = a + "e";
  if (GC)
    S.n.push(
      { id: a, t: "gT", tx: nm + "()", x: ox, y: y0 },
      { id: b, t: "gT", e: 1, tx: "End", x: ox, y: y0 + R },
    );
  else S.n.push({ id: a, t: "start", nm, x: ox, y: y0 }, { id: b, t: "end", x: ox, y: y0 + R });
  S.e.push({ f: a, p: "next", t: b });
  sel = a;
  ms = new Set([a]);
  draw();
  insp();
  const cv = $("#cv");
  cv.scrollLeft = Math.max(0, ox - 60);
  st(
    GC
      ? `New subroutine added on the right. Change "${nm}()" to its name and parameters.`
      : `New subprogram added on the right. Rename it in the bar above.`,
  );
}

/* ---- code -> flowchart ---- */
function genCharts(P, src) {
  const defs = new Set(P.body.filter((s) => s.k == "def").map((s) => s.name)),
    charts = {},
    notes = new Set(),
    SX = (x) => (x.tx !== undefined ? x.tx : src.slice(x.s, x.e).trim());
  const isCall = (e, ns) => e && e.k == "call" && e.f.k == "name" && ns.includes(e.f.id);
  const isIn = (e) =>
    isCall(e, ["input"]) ||
    (isCall(e, ["int", "float", "str"]) && e.args.length == 1 && isCall(e.args[0], ["input"]));
  const usesFn = (x) => {
    let f = false;
    (function w(o) {
      if (!o || f || typeof o != "object") return;
      if (Array.isArray(o)) {
        o.forEach(w);
        return;
      }
      if (o.k == "call" && o.f.k == "name" && defs.has(o.f.id)) f = true;
      for (const k in o) if (k != "s" && k != "e" && k != "ln") w(o[k]);
    })(x);
    return f;
  };
  const isFileOp = (e) =>
    e &&
    e.k == "call" &&
    (isCall(e, ["open"]) ||
      (e.f.k == "attr" && ["read", "readline", "readlines", "write", "close"].includes(e.f.a)));
  const gType = (st) =>
    (st.k == "expr" && isCall(st.value, ["print"])) ||
    (st.k == "assign" && isIn(st.value)) ||
    (st.k == "expr" && isFileOp(st.value)) ||
    (st.k == "assign" && isFileOp(st.value))
      ? isFileOp(st.value)
        ? "gF"
        : "gIO"
      : usesFn(st)
        ? "gS"
        : "gP";
  function build(name, body, startTx, ln0) {
    const C = { n: [], e: [] };
    let u = 0;
    const pre = (name == "Main" ? "@m" : "@f" + name) + "_";
    const mk = (t, tx, c, r, ln, x) => {
      const id = pre + u++;
      C.n.push({ id, t, tx, x: 30 + c * G, _r: r, ...(ln ? { ln } : {}), ...(x || {}) });
      return id;
    };
    const link = (ends, to) => ends.forEach(([f, p]) => C.e.push({ f, p, t: to }));
    function seq(stmts, col, row, ctx, entry) {
      let cur = entry,
        r = row,
        w = 1;
      for (const st of stmts) {
        if (!cur.length) break;
        switch (st.k) {
          case "pass":
          case "import":
            break;
          case "def":
            notes.add("Functions must be defined at the top level, not inside other code.");
            break;
          case "break":
            if (ctx) ctx.br.push(...cur);
            cur = [];
            break;
          case "continue":
            if (ctx) link(cur, ctx.cont);
            cur = [];
            break;
          case "return": {
            const id = mk("gT", st.value ? "return " + SX(st.value) : "End", col, r, st.ln, {
              e: 1,
            });
            link(cur, id);
            cur = [];
            r++;
            break;
          }
          case "if": {
            const d = mk("gD", SX(st.test), col, r, st.ln);
            link(cur, d);
            const y = seq(st.body, col, r + 1, ctx, [[d, "yes"]]);
            let nE = [[d, "no"]],
              nw = 0,
              nh = 0;
            if (st.orelse.length) {
              const el = st.orelse.length == 1 && st.orelse[0].k == "if";
              const o = seq(st.orelse, col + y.w, el ? r : r + 1, ctx, [[d, "no"]]);
              nE = o.ends;
              nw = o.w;
              nh = el ? o.h - 1 : o.h;
            }
            cur = [...y.ends, ...nE];
            r += 1 + Math.max(y.h, nh);
            w = Math.max(w, y.w + nw);
            break;
          }
          case "while": {
            const d = mk("gD", SX(st.test), col, r, st.ln);
            link(cur, d);
            const c2 = { br: [], cont: d };
            const b = seq(st.body, col, r + 1, c2, [[d, "yes"]]);
            link(b.ends, d);
            cur = [[d, "no"], ...c2.br];
            r += 1 + b.h;
            w = Math.max(w, b.w + 1);
            break;
          }
          case "for": {
            const v = st.target,
              it = st.iter,
              vt = Array.isArray(v) ? v.join(", ") : v,
              v0 = Array.isArray(v) ? v[0] : v;
            let init,
              cnd,
              stp,
              pv = null;
            if (
              !Array.isArray(v) &&
              isCall(it, ["range"]) &&
              it.args.length >= 1 &&
              it.args.length <= 3
            ) {
              const a = it.args.map(SX);
              const [a0, a1, a2] =
                a.length == 1 ? ["0", a[0], "1"] : a.length == 2 ? [a[0], a[1], "1"] : a;
              const ng = /^-/.test(a2);
              init = `${v} = ${a0}`;
              cnd = `${v} ${ng ? ">" : "<"} ${a1}`;
              stp = ng ? `${v} = ${v} - ${a2.slice(1).trim()}` : `${v} = ${v} + ${a2}`;
            } else {
              const ix = v0 + "_index",
                itS = SX(it),
                L = /^\w+$/.test(itS) ? `list(${itS})` : `list(${itS})`;
              init = `${ix} = 0`;
              cnd = `${ix} < len(${L})`;
              pv = `${vt} = ${L}[${ix}]`;
              stp = `${ix} = ${ix} + 1`;
            }
            notes.add("for loops are drawn as counting loops, which is how flowcharts show them.");
            const i0 = mk("gP", init, col, r, st.ln, {
              fr: pv ? "h" : "i",
              fv: pv ? v0 + "_index" : v,
            });
            link(cur, i0);
            const d = mk("gD", cnd, col, r + 1, st.ln, {
              fr: pv ? "hc" : "c",
              fv: pv ? v0 + "_index" : v,
            });
            link([[i0, "next"]], d);
            let en = [[d, "yes"]],
              rr = r + 2;
            if (pv) {
              const q = mk("gP", pv, col, rr, st.ln);
              link(en, q);
              en = [[q, "next"]];
              rr++;
            }
            const inc = mk("gP", stp, col, 0, st.ln, {
                fr: pv ? "h" : "n",
                fv: pv ? v0 + "_index" : v,
              }),
              c2 = { br: [], cont: inc };
            const b = seq(st.body, col, rr, c2, en);
            C.n.find((n) => n.id == inc)._r = rr + b.h;
            link(b.ends, inc);
            link([[inc, "next"]], d);
            cur = [[d, "no"], ...c2.br];
            r = rr + b.h + 1;
            w = Math.max(w, b.w + 1);
            break;
          }
          default: {
            if (st.k == "expr" && (st.value.k == "str" || st.value.k == "fstr")) break;
            const id = mk(gType(st), SX(st), col, r, st.ln);
            link(cur, id);
            cur = [[id, "next"]];
            r++;
          }
        }
      }
      return { ends: cur, w, h: r - row };
    }
    const s0 = mk("gT", startTx, 0, 0, ln0);
    const b = seq(body, 0, 1, null, [[s0, "next"]]);
    if (b.ends.length) {
      const en = mk("gT", "End", 0, 1 + b.h, 0, { e: 1 });
      link(b.ends, en);
    }
    const rows = [];
    C.n.forEach((n) => {
      rows[n._r] = Math.max(rows[n._r] || 0, hh(n));
    });
    let y = 40;
    const ry = [];
    for (let i = 0; i < rows.length; i++) {
      ry[i] = y;
      y += (rows[i] || H) + 50;
    }
    C.n.forEach((n) => {
      n.y = ry[n._r];
      delete n._r;
    });
    C.st = C.n.find((n) => n.id == s0);
    return C;
  }
  P.body
    .filter((s) => s.k == "def")
    .forEach((d) => {
      charts[d.name] = build(
        d.name,
        d.body,
        `${d.name}(${d.params.map((q) => q.n + (q.d ? "=" + SX(q.d) : "")).join(", ")})`,
        d.ln,
      );
    });
  charts.Main = build(
    "Main",
    P.body.filter((s) => s.k != "def"),
    "Start",
    0,
  );
  const imp = [];
  (function w(b) {
    for (const st of b || []) {
      if (st.k == "import") {
        if ((st.mods || []).some(([m, a]) => m != a) || (st.names || []).some(([m, a]) => m != a))
          notes.add(
            "Flowcharts don't show import lines, so names made with 'as' won't work when you run the flowchart. Use plain import random instead.",
          );
        for (const m of st.from ? [st.from] : (st.mods || []).map((x) => x[0]))
          if (!MODS[m])
            throw new PyErr(
              "ModuleNotFoundError",
              `No module named '${m}'. You can use random, math and time here.`,
              st.ln,
            );
        imp.push(st);
      } else if (st.body) w(st.body);
    }
  })(P.body);
  Object.defineProperty(charts, "_imp", { value: imp, enumerable: false });
  return { charts, notes: [...notes] };
}

/* ---- flowchart -> code ---- */
function emitChart(C, isFn, base) {
  const by = (id) => C.n.find((n) => n.id == id),
    nx = (id, p) => {
      const e = C.e.find((e) => e.f == id && e.p == p);
      return e ? e.t : null;
    };
  const st = C.st || C.n.find((n) => n.t == "gT" && !n.e);
  if (!st) return [base + "# This flowchart has no Start block"];
  const col = {},
    HD = new Map();
  (function dfs(u) {
    col[u] = 1;
    for (const e of C.e.filter((e) => e.f == u)) {
      if (col[e.t] == 1) {
        if (!HD.has(e.t)) HD.set(e.t, new Set());
        HD.get(e.t).add(u);
      } else if (!col[e.t]) dfs(e.t);
    }
    col[u] = 2;
  })(st.id);
  const loopSet = (h) => {
    const s = new Set([h]),
      stk = [...HD.get(h)];
    while (stk.length) {
      const x = stk.pop();
      if (s.has(x)) continue;
      s.add(x);
      C.e.filter((e) => e.t == x).forEach((e) => stk.push(e.f));
    }
    return s;
  };
  const reach = (a, stop) => {
    const d = new Map();
    if (!a) return d;
    const q = [a];
    d.set(a, 0);
    while (q.length) {
      const x = q.shift();
      if (stop.has(x)) continue;
      for (const e of C.e.filter((e) => e.f == x))
        if (!d.has(e.t)) {
          d.set(e.t, d.get(x) + 1);
          q.push(e.t);
        }
    }
    return d;
  };
  const merge = (a, b, stop) => {
    const A = reach(a, stop),
      B = reach(b, stop);
    let best = null,
      bs = 1e9;
    for (const [k, v] of A)
      if (B.has(k)) {
        const s = Math.max(v, B.get(k));
        if (s < bs) {
          bs = s;
          best = k;
        }
      }
    return best;
  };
  const cond = (n) => normCond(n.tx) || "True";
  const neg = (c) => {
    const m = /^([^<>=!]+?)\s*(==|!=|<=|>=|<|>)\s*([^<>=!]+)$/.exec(c);
    if (m && !/\b(and|or|not|in|if)\b/.test(c))
      return `${m[1].trim()} ${{ "==": "!=", "!=": "==", "<=": ">", ">=": "<", "<": ">=", ">": "<=" }[m[2]]} ${m[3].trim()}`;
    const k = /^not\s+\((.*)\)$/.exec(c);
    return k ? k[1] : `not (${c})`;
  };
  const lines = (n) =>
    (n.tx || "")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => (n.t == "gIO" ? normIO(l) : l));
  const out = [],
    done = new Set();
  function seq(id, stop, ind, L, first) {
    while (id) {
      if (!first && stop.has(id)) return;
      first = false;
      if (L && id == L.exit) {
        out.push(ind + "break");
        return;
      }
      if (done.has(id)) {
        out.push(ind + "# (an arrow jumps back here in a way Python can't show)");
        return;
      }
      if (HD.has(id) && !(L && L.h == id)) {
        id = loop(id, stop, ind, L);
        continue;
      }
      const n = by(id);
      if (!n) return;
      done.add(id);
      if (n.t == "gT") {
        if (n.e) {
          const t = (n.tx || "").trim();
          if (isFn && /^return\b/i.test(t)) out.push(ind + t.replace(/^return/i, "return"));
          return;
        }
        id = nx(id, "next");
        continue;
      }
      if (n.t == "gD") {
        id = ifs(n, stop, ind, L);
        continue;
      }
      lines(n).forEach((l) => out.push(ind + l));
      id = nx(id, "next");
    }
  }
  function body(id, stop, ind, L) {
    const k = out.length;
    seq(id, stop, ind, L, false);
    if (out.length == k) out.push(ind + "pass");
  }
  function ifs(n, stop, ind, L) {
    const y = nx(n.id, "yes"),
      no = nx(n.id, "no"),
      c = cond(n);
    if (L && (y == L.exit) != (no == L.exit)) {
      const tx = y == L.exit;
      out.push(ind + "if " + (tx ? c : neg(c)) + ":", ind + "    break");
      return tx ? no : y;
    }
    const m = merge(y, no, stop),
      st2 = new Set([...stop, ...(m ? [m] : [])]),
      emp = (x) => !x || x == m || stop.has(x);
    if (emp(y) && emp(no)) return m;
    if (emp(y)) {
      out.push(ind + "if " + neg(c) + ":");
      body(no, st2, ind + "    ", L);
      return m;
    }
    out.push(ind + "if " + c + ":");
    body(y, st2, ind + "    ", L);
    let d = no;
    while (d && !emp(d)) {
      const dn = by(d);
      if (
        dn &&
        dn.t == "gD" &&
        !HD.has(d) &&
        !done.has(d) &&
        !(L && (nx(d, "yes") == L.exit || nx(d, "no") == L.exit)) &&
        merge(nx(d, "yes"), nx(d, "no"), stop) == m
      ) {
        done.add(d);
        out.push(ind + "elif " + cond(dn) + ":");
        body(nx(d, "yes"), st2, ind + "    ", L);
        d = nx(d, "no");
        continue;
      }
      out.push(ind + "else:");
      body(d, st2, ind + "    ", L);
      break;
    }
    return m;
  }
  function loop(h, stop, ind, L) {
    const set = loopSet(h),
      n = by(h),
      ex = [];
    set.forEach((x) => C.e.filter((e) => e.f == x && !set.has(e.t)).forEach((e) => ex.push(e)));
    const hx = ex.find((e) => e.f == h);
    if (n.t == "gD" && hx) {
      const inP = hx.p == "yes" ? "no" : "yes",
        c = cond(n);
      done.add(h);
      out.push(ind + "while " + (inP == "yes" ? c : neg(c)) + ":");
      body(nx(h, inP), new Set([h]), ind + "    ", { h, exit: hx.t });
      return hx.t;
    }
    const exitT = ex.length ? ex[0].t : null;
    out.push(ind + "while True:");
    const k = out.length;
    seq(h, new Set([h]), ind + "    ", { h, exit: exitT }, true);
    if (out.length == k) out.push(ind + "    pass");
    return exitT;
  }
  seq(st.id, new Set(), base, null, false);
  return out;
}
const allCharts = () => {
  const o = {};
  chartList().forEach((c) => {
    if (!o[c.name]) o[c.name] = { n: S.n, e: S.e, st: c.st };
  });
  return o;
};
function chartToPy() {
  const ch = allCharts(),
    L = [];
  for (const f of Object.keys(ch).filter((k) => k != "Main")) {
    const C = ch[f];
    L.push(`def ${f}(${fnParams(C.st.tx).join(", ")}):`);
    const b = emitChart(C, true, "    ");
    L.push(...(b.length ? b : ["    pass"]), "", "");
  }
  if (ch.Main) L.push(...emitChart(ch.Main, false, ""));
  let code = L.join("\n").replace(/\n+$/, "") + "\n";
  if (/\bmath\./.test(code)) code = "import math\n" + code;
  if (/\brandom\./.test(code)) code = "import random\n" + code;
  {
    const fr = {},
      cands = [...Object.entries(BARE), ["random", "random"]];
    for (const [nm, md] of cands) {
      const used =
        nm == "pi"
          ? /(^|[^.\w"'])pi\b/m.test(code)
          : new RegExp("(^|[^.\\w])" + nm + "\\s*\\(", "m").test(code);
      if (
        used &&
        !new RegExp("\\bdef\\s+" + nm + "\\b").test(code) &&
        !new RegExp("(^|\\n)\\s*" + nm + "\\s*=[^=]").test(code)
      )
        (fr[md] = fr[md] || []).push(nm);
    }
    const fl = Object.entries(fr)
      .map(([m, ns]) => `from ${m} import ${ns.join(", ")}\n`)
      .join("");
    code = code.replace(/^((?:import \w+\n)*)/, "$1" + fl);
  }
  if (/^(import|from) /.test(code))
    code = code.replace(/^((?:(?:import \w+|from \w+ import [\w, ]+)\n)+)/, "$1\n");
  return code;
}

/* ---- trace + console ---- */
let TR = { cols: [], rows: [] };
function trAdd(c, v) {
  if (c != "OUTPUT" && !TR.cols.includes(c)) TR.cols.push(c);
  const ln = grun ? grun.ln : 0;
  let l = TR.rows[TR.rows.length - 1];
  if (!l || c in l.cells) TR.rows.push((l = { ln, cells: {} }));
  l.cells[c] = v;
  if (TR.rows.length > 3000) TR.rows.shift();
}
function trRender() {
  const el = $("#trace");
  if (!TR.rows.length) {
    el.innerHTML = `<p class="mut" style="padding:8px 10px;margin:0">Run the program to fill in the trace table.</p>`;
    return;
  }
  const showLn = ENV && ENV.mode == "code",
    cols = [...TR.cols, "OUTPUT"],
    rows = TR.rows.slice(-300);
  el.innerHTML = `<table><thead><tr>${showLn ? "<th>Line</th>" : ""}${cols.map((c) => `<th>${esc(c == "OUTPUT" ? "Output" : c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${showLn ? `<td>${r.ln || ""}</td>` : ""}${cols.map((c) => `<td>${c in r.cells ? esc(r.cells[c]) : ""}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  el.scrollTop = el.scrollHeight;
}
function conAdd(t, cls) {
  const c = $("#con"),
    s = document.createElement("span");
  if (cls) s.className = cls;
  s.textContent = t;
  c.append(s);
  c.scrollTop = c.scrollHeight;
}
const conNL = () => {
  const t = $("#con").textContent;
  if (t && !t.endsWith("\n")) conAdd("\n");
};
function conAsk(pr) {
  if (pr) conAdd(pr);
  const f = $("#cform");
  f.hidden = false;
  $("#cin").value = "";
  $("#cin").focus();
}
function gEnv(charts, mode) {
  ENV = {
    charts,
    mode,
    G: { __name__: "__main__" },
    depth: 0,
    where: null,
    out: (t) => {
      conAdd(t);
      trAdd("OUTPUT", t.replace(/\n$/, ""));
    },
    set: (F, k, v) =>
      trAdd(F.fn ? `${k} (${F.fn})` : k, v === "" ? '""' : typeof v == "string" ? v : pstr(v)),
  };
  if (mode == "code")
    for (const st of charts._imp || []) {
      if (st.from) {
        for (const [a, al] of st.star ? MODS[st.from].map((a) => [a, a]) : st.names)
          ENV.G[al] = modAttr(st.from, a);
      } else for (const [m, al] of st.mods) ENV.G[al] = new PyMod(m);
    }
}

/* ---- running ---- */
function hlLine(ln, err) {
  const h = $("#hl");
  if (!ln) {
    h.hidden = true;
    return;
  }
  h.hidden = false;
  h.classList.toggle("err", !!err);
  const y = 8 + (ln - 1) * 20;
  h.style.top = y + "px";
  const ed = $(".ed");
  if (y < ed.scrollTop + 10 || y > ed.scrollTop + ed.clientHeight - 40)
    ed.scrollTop = Math.max(0, y - 60);
}
function gStop(msg) {
  if (grun) clearTimeout(grun.timer);
  grun = null;
  $("#cform").hidden = true;
  hlLine(0);
  if (GC) {
    draw();
    if (msg) st(msg);
  }
}
const codeSrc = () => $("#code").value.replace(/\r\n?/g, "\n");
function gStart(mode, stepping) {
  gStop();
  $("#con").textContent = "";
  TR = { cols: [], rows: [] };
  let charts;
  try {
    if (mode == "code") {
      const src = codeSrc(),
        P = pyParse(src);
      charts = genCharts(P, src).charts;
    } else charts = allCharts();
  } catch (e) {
    ENV = { mode };
    gErr(e, mode);
    trRender();
    return false;
  }
  if (!charts.Main) {
    conAdd("The main program needs a Start block.\n", "ce");
    return false;
  }
  gEnv(charts, mode);
  grun = {
    mode,
    it: runChart("Main", []),
    ch: "Main",
    cur: null,
    ln: 0,
    pend: undefined,
    wait: false,
    timer: null,
    steps: 0,
    fin: false,
    err: false,
    single: !!stepping,
  };
  trRender();
  st(mode == "code" ? "Running the code…" : "Running the flowchart…");
  if (!stepping) gPump(false);
  return true;
}
function gStep(mode) {
  if (!grun || grun.fin || grun.mode != mode) {
    if (!gStart(mode, true)) return;
  }
  if (!grun.wait) gPump(true);
}
function gPump(single) {
  if (!grun || grun.wait || grun.fin) return;
  grun.single = single;
  clearTimeout(grun.timer);
  let n = 0;
  try {
    for (;;) {
      const r = grun.it.next(grun.pend);
      grun.pend = undefined;
      if (r.done) {
        gDone();
        return;
      }
      const v = r.value;
      if (v.input !== undefined) {
        grun.wait = true;
        gShow();
        conAsk(v.input);
        return;
      }
      grun.ch = v.ch;
      grun.cur = v.id;
      grun.ln = v.ln || 0;
      if (++grun.steps > 300000)
        throw new PyErr(
          "Stopped",
          "the program ran for a very long time - is there a loop that never ends?",
        );
      n++;
      const fast = spd() >= 4;
      if (single || !fast || n >= 400) {
        gShow();
        if (!single)
          grun.timer = setTimeout(() => gPump(false), fast ? 0 : Math.round(650 / spd()));
        return;
      }
    }
  } catch (e) {
    gErr(e, grun.mode);
  }
}
function gShow() {
  if (!grun) return;
  draw();
  hlLine(grun.mode == "code" ? grun.ln : 0);
  trRender();
  if (grun.mode == "chart") {
    const el = document.querySelector("#svg .nd.cur"),
      cv = $("#cv");
    if (el) {
      const b = el.getBoundingClientRect(),
        c = cv.getBoundingClientRect();
      if (b.top < c.top || b.bottom > c.bottom || b.left < c.left || b.right > c.right) {
        cv.scrollTop += b.top - c.top - c.height / 3;
        cv.scrollLeft += b.left - c.left - c.width / 3;
      }
    }
  }
}
function gDone() {
  grun.fin = true;
  clearTimeout(grun.timer);
  conNL();
  conAdd("Program finished.\n", "cn");
  hlLine(0);
  draw();
  trRender();
  st("Finished.");
}
const ERRN = { NotSupported: "Not supported yet", FlowchartError: "Flowchart problem" };
function gErr(e, mode) {
  if (grun) {
    grun.fin = true;
    grun.err = true;
    clearTimeout(grun.timer);
  }
  $("#cform").hidden = true;
  const t = e instanceof PyErr ? e.t : "Error";
  let where = "";
  if (mode == "chart" && ENV && ENV.where) {
    where = ` (in the block “${gLines(ENV.where.n).join(" ")}”${ENV.where.ch != "Main" ? " of " + ENV.where.ch : ""})`;
  }
  const pe =
    e instanceof PyErr && ["SyntaxError", "IndentationError", "NotSupported"].includes(e.t);
  const ln = mode == "code" ? (pe ? e.ln : (grun && grun.ln) || e.ln) : 0;
  if (mode == "code" && ln) where = ` on line ${ln}`;
  conNL();
  conAdd(`${ERRN[t] || t}${where}: ${e.message}\n`, "ce");
  hlLine(ln, true);
  if (GC) draw();
  trRender();
  st(t == "Stopped" ? "Stopped." : "There's a problem - see the console.");
}

/* ---- block text ---- */
function wrapOne(t, max) {
  const out = [];
  let line = "";
  for (let w of t.split(" ")) {
    while (w.length > max) {
      if (line) {
        out.push(line);
        line = "";
      }
      out.push(w.slice(0, max));
      w = w.slice(max);
    }
    if (!line) line = w;
    else if ((line + " " + w).length <= max) line += " " + w;
    else {
      out.push(line);
      line = w;
    }
  }
  if (line || !out.length) out.push(line);
  return out;
}
function wrapL(arr, max, maxL) {
  let r = arr.flatMap((l) => wrapOne(l, max));
  if (r.length > maxL) {
    r = r.slice(0, maxL);
    r[maxL - 1] = r[maxL - 1].slice(0, max - 1) + "…";
  }
  return r;
}
function gLines(n) {
  const t = (n.tx || "").trim();
  if (n.t == "gT") return wrapL([t || (n.e ? "End" : "Start")], 22, 3);
  if (n.t == "gD") return wrapL([(t.replace(/\?\s*$/, "") || "…") + "?"], 15, 4);
  const ls = t
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
  return wrapL(ls.length ? ls : ["…"], 22, 8);
}
function gAdd(k) {
  const t = { term: "gT", out: "gIO", dec: "gD", wait: "gP", sub: "gS", file: "gF" }[k],
    cv = $("#cv"),
    hasStart = chartList().some((c) => c.name == "Main");
  const fn = (chartList().find((c) => c.name != "Main") || { name: "myFunction" }).name;
  const tx = {
    gT: hasStart ? "End" : "Start",
    gIO: 'print("Hello")',
    gP: "x = 0",
    gD: "x > 0",
    gS: fn + "()",
    gF: 'f = open("data.txt", "r")',
  }[t];
  const id = "n" + Date.now().toString(36),
    n = {
      id,
      t,
      tx,
      x: Math.round((cv.scrollLeft + 20 + (S.n.length % 5) * 20) / 10) * 10,
      y: Math.round((cv.scrollTop + 40 + (S.n.length % 5) * 20) / 10) * 10,
    };
  if (t == "gT" && hasStart) n.e = 1;
  S.n.push(n);
  sel = id;
  ms = new Set([id]);
  draw();
  insp();
}
function gInsp(n, el) {
  const ph = {
      gP: "e.g. total = total + x",
      gIO: 'e.g. print("Hi") or name = input("Name? ")',
      gS: "e.g. result = add(a, b)",
      gD: "e.g. x > 5",
      gF: 'e.g. f = open("scores.txt", "r") or line = f.readline() or f.close()',
      gT: n.e ? "End, or return x" : "Start, or name(params) for a subroutine",
    }[n.t],
    ta = n.t == "gP" || n.t == "gIO" || n.t == "gS" || n.t == "gF";
  el.innerHTML =
    `<span class="mut">${KN[n.t]}</span>` +
    (n.t == "gT"
      ? `<select id="gte" aria-label="Start or End"><option value="0"${n.e ? "" : " selected"}>Start</option><option value="1"${n.e ? " selected" : ""}>End</option></select>`
      : "") +
    (ta
      ? `<textarea id="gtx" rows="${Math.min(6, Math.max(1, (n.tx || "").split("\n").length))}" spellcheck="false" placeholder="${esc(ph)}" aria-label="Block text">${esc(n.tx || "")}</textarea>`
      : `<input type="text" id="gtx" value="${esc(n.tx || "")}" placeholder="${esc(ph)}" spellcheck="false" aria-label="Block text" class="gtxi">${n.t == "gD" ? "?" : ""}`) +
    (n.t == "gD"
      ? `<span class="nl"></span><span class="mut">Yes arrow leaves from the</span> <select id="ifl" aria-label="Side the Yes arrow leaves from"><option value="0"${n.fl ? "" : " selected"}>bottom</option><option value="1"${n.fl ? " selected" : ""}>right</option></select>`
      : "") +
    `<button id="idel">Delete block</button>`;
  const t = $("#gtx");
  t.oninput = () => {
    n.tx = t.value;
    if (t.tagName == "TEXTAREA") t.rows = Math.min(6, Math.max(1, t.value.split("\n").length));
    draw();
  };
  const e = $("#gte");
  if (e)
    e.onchange = () => {
      if (e.value == "1") n.e = 1;
      else delete n.e;
      if (n.e && /^start$/i.test(n.tx || "")) n.tx = "End";
      if (!n.e && /^end$/i.test(n.tx || "")) n.tx = "Start";
      if (n.e) S.e = S.e.filter((x) => x.f != n.id);
      draw();
      gInsp(n, el);
    };
  const f = $("#ifl");
  if (f)
    f.onchange = () => {
      n.fl = f.value == "1";
      draw();
    };
  $("#idel").onclick = () => delNode(n.id);
}

/* ---- syntax highlighting ---- */
const HKW =
    /^(and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)$/,
  HCONST = /^(True|False|None)$/,
  HBI = new Set([
    "print",
    "input",
    "int",
    "float",
    "str",
    "len",
    "range",
    "round",
    "abs",
    "min",
    "max",
    "sum",
    "list",
    "bool",
    "type",
    "enumerate",
    "zip",
    "sorted",
    "reversed",
    "ord",
    "chr",
    "tuple",
    "dict",
    "pow",
    "open",
    "set",
    "isinstance",
    "divmod",
  ]);
function pyHi(src) {
  const re =
    /(#[^\n]*)|((?:[rRbBfFuU]{1,2})?(?:"""[\s\S]*?(?:"""|$(?![\s\S]))|'''[\s\S]*?(?:'''|$(?![\s\S]))|"(?:\\.|[^"\\\n])*(?:"|$)|'(?:\\.|[^'\\\n])*(?:'|$)))|(\b\d[\d_]*(?:\.\d*)?(?:[eE][-+]?\d+)?\b)|([A-Za-z_][\w]*)|([\s\S])/gm;
  let out = "",
    prev = "",
    m;
  while ((m = re.exec(src))) {
    if (m[1]) out += `<span class="hc">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span class="hs">${esc(m[2])}</span>`;
    else if (m[3]) out += `<span class="hn">${esc(m[3])}</span>`;
    else if (m[4]) {
      const w = m[4];
      out += HKW.test(w)
        ? `<span class="hk">${w}</span>`
        : HCONST.test(w)
          ? `<span class="hb">${w}</span>`
          : prev == "def"
            ? `<span class="hf">${w}</span>`
            : HBI.has(w) && /^\s*\(/.test(src.slice(re.lastIndex, re.lastIndex + 20))
              ? `<span class="hb">${w}</span>`
              : w;
      prev = w;
    } else {
      out += esc(m[5]);
      if (!/\s/.test(m[5])) prev = "";
    }
  }
  return out + "\n";
}

/* ---- mode switching, editor, saving ---- */
const gBlank = () => ({
  m: "blank",
  act: "Main",
  cs: {},
  vars: [],
  mm: mmOf("blank"),
  n: [{ id: "s", t: "gT", tx: "Start", x: 30, y: 40 }],
  e: [],
  g: 1,
});
function setMode(g) {
  if (g == GC) return;
  if (typeof pracClose == "function" && PI >= 0) pracClose();
  $("#chk").hidden = true;
  chkBad = new Set();
  halt();
  gStop();
  if (GC) GS = S;
  else KS = S;
  GC = g;
  document.body.classList.toggle("gcse", g);
  [
    ["#mk3", !g],
    ["#mgc", g],
  ].forEach(([q, on]) => {
    $(q).classList.toggle("on", on);
    $(q).setAttribute("aria-pressed", on);
  });
  S = g ? GS || (GS = gBlank()) : KS || build("cross");
  W = g ? 180 : 140;
  G = g ? 220 : 180;
  rc.k = "";
  sel = null;
  ms = new Set();
  pend = null;
  box = null;
  document.querySelector("[data-add=out] span").textContent = g ? "Input / Output" : "Output";
  document.querySelector("[data-add=sub] span").textContent = g
    ? "Subroutine call"
    : "Subprogram call";
  $("#nsp span").textContent = g ? "New subroutine" : "New subprogram";
  $("main").style.setProperty("--aw", g ? "460px" : "320px");
  layoutAside();
  if (!g) {
    out = {};
    mimicSetup();
  } else {
    edSync();
    trRender();
  }
  draw();
  insp();
  st(
    g
      ? "GCSE mode: write Python on the right or build a flowchart here, then convert either way."
      : "",
  );
}
$("#mk3").onclick = () => setMode(false);
$("#mgc").onclick = () => setMode(true);
$("#nsp").onclick = newSub;
{
  const g = $("#edgrip");
  let d = null;
  const setH = (h) => {
    h = Math.round(Math.max(120, Math.min(innerHeight * 0.85, h)));
    const e = $(".ed");
    e.style.height = h + "px";
    e.style.maxHeight = "none";
    e.style.minHeight = "0";
    const v = $("#erlv");
    v.style.height = h + "px";
    v.style.maxHeight = "none";
    v.style.boxSizing = "border-box";
  };
  const curH = () => {
    const v = $("#erlv");
    return v.offsetParent ? v.offsetHeight : $(".ed").offsetHeight;
  };
  g.addEventListener("pointerdown", (ev) => {
    d = { y: ev.clientY, h: curH() };
    g.classList.add("on");
    g.setPointerCapture(ev.pointerId);
    ev.preventDefault();
  });
  g.addEventListener("pointermove", (ev) => {
    if (d) setH(d.h + ev.clientY - d.y);
  });
  const end = () => {
    d = null;
    g.classList.remove("on");
  };
  g.addEventListener("pointerup", end);
  g.addEventListener("pointercancel", end);
  g.addEventListener("keydown", (ev) => {
    if (ev.key == "ArrowDown" || ev.key == "ArrowUp") {
      setH(curH() + (ev.key == "ArrowDown" ? 20 : -20));
      ev.preventDefault();
    }
  });
  g.addEventListener("dblclick", () => {
    const e = $(".ed");
    e.style.height = e.style.maxHeight = e.style.minHeight = "";
    $("#erlv").style.height = $("#erlv").style.maxHeight = "";
  });
}
function edSync() {
  histSched();
  if (typeof erlUpd == "function")
    try {
      erlUpd();
    } catch (e) {}
  const ta = $("#code"),
    ls = ta.value.split("\n"),
    n = Math.max(1, ls.length);
  $("#gut2").textContent = Array.from({ length: n }, (_, i) => i + 1).join("\n");
  ta.style.height = n * 20 + 16 + "px";
  ta.style.width = Math.max(0, Math.max(...ls.map((l) => l.length)) * 7.9 + 24) + "px";
  ta.style.minWidth = "100%";
  $("#hlp").innerHTML = pyHi(ta.value);
  if (GC && S) S.code = ta.value;
}
{
  const ta = $("#code");
  ta.addEventListener("input", () => {
    edSync();
    $("#hl").hidden = true;
  });
  ta.addEventListener("keydown", (e) => {
    if (e.key == "Tab" && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      const s = ta.selectionStart,
        en = ta.selectionEnd;
      if (e.shiftKey) {
        const ls = ta.value.lastIndexOf("\n", s - 1) + 1;
        const sp = /^ {1,4}/.exec(ta.value.slice(ls));
        if (sp) ta.setRangeText("", ls, ls + sp[0].length, "end");
      } else ta.setRangeText("    ", s, en, "end");
      edSync();
    } else if (e.key == "Enter" && !e.shiftKey) {
      const s = ta.selectionStart,
        ls = ta.value.lastIndexOf("\n", s - 1) + 1,
        line = ta.value.slice(ls, s);
      const ind = /^\s*/.exec(line)[0] + (/:\s*(#.*)?$/.test(line) ? "    " : "");
      e.preventDefault();
      ta.setRangeText("\n" + ind, s, ta.selectionEnd, "end");
      edSync();
    } else if (e.key == "Escape") ta.blur();
  });
}
$("#cform").addEventListener("submit", (e) => {
  e.preventDefault();
  const v = $("#cin").value;
  $("#cform").hidden = true;
  conAdd(v + "\n", "ci");
  if (grun && grun.wait) {
    grun.wait = false;
    grun.pend = v;
    gPump(grun.single);
  }
});
$("#cclr").onclick = () => {
  $("#con").textContent = "";
};
$("#rc").onclick = () => gStart("code", false);
$("#sc").onclick = () => gStep("code");
function codeToCanvas(src, P) {
  const g = genCharts(P, src);
  placeCharts(g.charts);
  rc.k = "";
  sel = null;
  ms = new Set();
  draw();
  insp();
  $("#cv").scrollLeft = 0;
  $("#cv").scrollTop = 0;
  return g;
}
$("#c2f").onclick = () => {
  const src = codeSrc();
  if (!src.trim()) {
    st("Write some Python first.");
    return;
  }
  let P;
  try {
    P = pyParse(src);
  } catch (e) {
    gStop();
    $("#con").textContent = "";
    ENV = { mode: "code" };
    gErr(e, "code");
    return;
  }

  gStop();
  const g = codeToCanvas(src, P);
  st("Flowchart drawn from the code." + (g.notes.length ? " " + g.notes.join(" ") : ""));
};
$("#f2c").onclick = () => {
  const code = chartToPy(),
    ta = $("#code");
  ta.value = code;
  edSync();
  hlLine(0);
  st("Code written from the flowchart.");
};
{
  const r0 = $("#run").onclick,
    s0 = $("#step").onclick,
    t0 = $("#stop").onclick;
  $("#run").onclick = () => (GC ? gStart("chart", false) : r0());
  $("#step").onclick = () => (GC ? gStep("chart") : s0());
  $("#stop").onclick = () => (GC ? gStop("Stopped.") : t0());
}
const GEX = `def average(total, count):
    """Work out the mean of the numbers."""
    return total / count

total = 0
count = int(input("How many numbers? "))
for i in range(count):
    number = int(input("Enter a number: "))
    total = total + number
if count > 0:
    print("The average is", average(total, count))
else:
    print("No numbers were entered")
`;
function gExample() {
  const ta = $("#code");
  gStop();
  ta.value = GEX;
  edSync();
  codeToCanvas(GEX, pyParse(GEX));
  st("Example loaded. Try Run code, or the top Run button for the flowchart.");
}
const GTY = new Set(["gT", "gP", "gIO", "gD", "gS", "gF"]);
const gClean = (c) => ({
  n: (Array.isArray(c && c.n) ? c.n : [])
    .filter((x) => x && GTY.has(x.t))
    .slice(0, 800)
    .map((x) => ({
      id: String(x.id).slice(0, 60),
      t: x.t,
      tx: String(x.tx ?? "").slice(0, 800),
      x: num(x.x, 30),
      y: num(x.y, 40),
      ...(x.e ? { e: 1 } : {}),
      ...(x.fl ? { fl: true } : {}),
      ...(+x.ln > 0 ? { ln: +x.ln } : {}),
    })),
  e: (Array.isArray(c && c.e) ? c.e : [])
    .filter((x) => x && ["next", "yes", "no"].includes(x.p))
    .slice(0, 2000)
    .map((x) => ({ f: String(x.f), p: x.p, t: String(x.t) })),
});
function gLoad(o) {
  const cs = {};
  if (o.cs && typeof o.cs == "object")
    for (const k in o.cs) {
      const nk = String(k).replace(/\W/g, "").slice(0, 30);
      if (nk) cs[nk] = gClean(o.cs[k]);
    }
  let act = String(o.act || "Main").replace(/\W/g, "") || "Main";
  if (act != "Main" && !cs.Main) act = "Main";
  delete cs[act];
  const mc = gClean(o);
  const g = { ...gBlank(), act, n: mc.n, e: mc.e, cs };
  const w0 = W;
  W = 180;
  mergeCS(g);
  W = w0;
  if (GC) {
    S = g;
    GS = g;
    gStop();
    rc.k = "";
    draw();
    insp();
  } else {
    GS = g;
    setMode(true);
  }
  $("#code").value = String(o.code || "").slice(0, 50000);
  edSync();
  if (o.files && typeof o.files == "object") {
    FILES = {};
    for (const k in o.files) {
      const n = String(k).slice(0, 60);
      if (n) FILES[n] = String(o.files[k]).slice(0, 20000);
    }
    filesUI();
  }
}

/* ---- placing shapes: click-to-place or drag from the toolbar ---- */
let placing = null;
const ghost = document.createElement("div");
ghost.id = "ghost";
ghost.setAttribute("aria-hidden", "true");
document.body.append(ghost);
const MK = {};
document.querySelectorAll("[data-add]").forEach((b) => {
  MK[b.dataset.add] = b.onclick;
  b.onclick = (e) => {
    if (e && e.detail === 0) {
      const n0 = S.n.length;
      MK[b.dataset.add]();
      if (S.n.length > n0) st("Added. Drag it where you want it.");
    }
  };
});
function ghostSvg(k) {
  const w = W,
    h = k == "dec" ? 60 : H,
    lbl = document.querySelector(`[data-add=${k}] span`).textContent;
  let sh;
  if (k == "term") sh = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h / 2}"/>`;
  else if (k == "out") sh = `<polygon points="15,1 ${w - 1},1 ${w - 15},${h - 1} 1,${h - 1}"/>`;
  else if (k == "dec")
    sh = `<polygon points="${w / 2},1 ${w - 1},${h / 2} ${w / 2},${h - 1} 1,${h / 2}"/>`;
  else if (k == "sub")
    sh = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="2"/><path d="M12 1V${h - 1}M${w - 12} 1V${h - 1}"/>`;
  else sh = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="3"/>`;
  return `<svg width="${w * Z}" height="${h * Z}" viewBox="0 0 ${w} ${h}"><g fill="rgba(42,98,214,.18)" stroke="#2a62d6" stroke-width="2" stroke-dasharray="5 3">${sh}</g><text x="${w / 2}" y="${h / 2 + 4}" text-anchor="middle" style="font:600 12px system-ui,sans-serif;fill:#2a62d6">${esc(lbl)}</text></svg>`;
}
function ghostAt(x, y) {
  ghost.style.left = x + "px";
  ghost.style.top = y + "px";
}
const overCanvas = (x, y) => {
  const r = $("#cv").getBoundingClientRect();
  return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
};
function stopPlacing(msg) {
  if (!placing) return;
  placing.btn.classList.remove("pri");
  placing = null;
  ghost.style.display = "none";
  document.body.classList.remove("placing");
  if (msg !== undefined) st(msg);
}
function placeAt(k, cx, cy) {
  const r = svg.getBoundingClientRect(),
    px = (cx - r.left) / Z,
    py = (cy - r.top) / Z,
    n0 = S.n.length;
  MK[k]();
  if (S.n.length <= n0) return false;
  const n = S.n[S.n.length - 1];
  n.x = Math.max(0, Math.round((px - W / 2) / 10) * 10);
  n.y = Math.max(0, Math.round((py - hh(n) / 2) / 10) * 10);
  rc.k = "";
  draw();
  insp();
  return true;
}
document.querySelectorAll("[data-add]").forEach((b) => {
  b.style.touchAction = "none";
  b.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const k = b.dataset.add;
    if (placing && placing.k == k && !placing.down) {
      stopPlacing("");
      return;
    }
    stopPlacing();
    placing = { k, btn: b, down: true, moved: false, sx: e.clientX, sy: e.clientY };
    b.classList.add("pri");
    ghost.innerHTML = ghostSvg(k);
    ghost.style.display = "block";
    ghostAt(e.clientX, e.clientY);
    document.body.classList.add("placing");
  });
});
addEventListener("pointermove", (e) => {
  if (!placing) return;
  ghostAt(e.clientX, e.clientY);
  if (placing.down && Math.hypot(e.clientX - placing.sx, e.clientY - placing.sy) > 6)
    placing.moved = true;
});
addEventListener("pointerup", (e) => {
  if (!placing || !placing.down) return;
  placing.down = false;
  if (placing.moved) {
    const k = placing.k;
    stopPlacing();
    if (overCanvas(e.clientX, e.clientY)) {
      if (placeAt(k, e.clientX, e.clientY) && !/^(Make|Add) /.test($("#st").textContent)) st("");
    } else st("Drop it on the flowchart area to add it.");
  } else st("Click on the flowchart where you want it. Press Esc to cancel.");
});
$("#cv").addEventListener(
  "pointerdown",
  (e) => {
    if (!placing || placing.down) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const k = placing.k;
    stopPlacing("");
    placeAt(k, e.clientX, e.clientY);
  },
  { capture: true },
);
addEventListener("keydown", (e) => {
  if (e.key == "Escape" && placing) stopPlacing("Cancelled.");
});

/* ---- advanced shapes (KS3) ---- */
function advOpen(o) {
  $("#adv").hidden = !o;
  $("#vbox").hidden = !o;
  layoutAside();
  $("#advt").setAttribute("aria-expanded", o);
}
$("#advt").onclick = () => advOpen($("#adv").hidden);

/* ---- line jumps where arrows cross ---- */
function hops(RT) {
  const P = RT.map((d) =>
      d && d[0] == "M" && !d.includes("A")
        ? d
            .slice(1)
            .split("L")
            .map((q) => q.split(",").map(Number))
        : null,
    ),
    V = [],
    r = 6;
  P.forEach((pts, i) => {
    if (!pts) return;
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1],
        b = pts[k];
      if (a[0] == b[0] && a[1] != b[1])
        V.push({ i, x: a[0], y0: Math.min(a[1], b[1]), y1: Math.max(a[1], b[1]) });
    }
  });
  return P.map((pts, i) => {
    if (!pts) return RT[i] || "";
    let d = "M" + pts[0].join(",");
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1],
        b = pts[k];
      if (a[1] == b[1] && a[0] != b[0]) {
        const dir = b[0] > a[0] ? 1 : -1,
          y = a[1];
        const xs = V.filter(
          (v) =>
            v.i != i &&
            v.y0 < y - 1 &&
            v.y1 > y + 1 &&
            (v.x - a[0]) * dir > r + 2 &&
            (b[0] - v.x) * dir > r + 2,
        )
          .map((v) => v.x)
          .sort((p, q) => (p - q) * dir)
          .filter((x, j, arr) => j == 0 || Math.abs(x - arr[j - 1]) > 2 * r + 2);
        for (const x of xs)
          d += `L${x - r * dir},${y}A${r},${r} 0 0 ${dir > 0 ? 1 : 0} ${x + r * dir},${y}`;
      }
      d += "L" + b.join(",");
    }
    return d;
  });
}

/* ---- light / dark mode ---- */
const curTheme = () =>
  document.documentElement.dataset.theme ||
  (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
function themeBtns() {
  const t = curTheme();
  document.querySelectorAll(".thb").forEach((b) => {
    b.textContent = t == "dark" ? "☀" : "☾";
    b.title = t == "dark" ? "Switch to light mode" : "Switch to dark mode";
    b.setAttribute("aria-label", b.title);
  });
}
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  themeBtns();
  if (S && !document.body.classList.contains("home")) draw();
}
document.documentElement.dataset.theme = "dark";
themeBtns();
document
  .querySelectorAll(".thb")
  .forEach((b) => (b.onclick = () => setTheme(curTheme() == "dark" ? "light" : "dark")));
try {
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", themeBtns);
} catch (e) {}

const CH = {
  cross: [
    {
      t: "Green for go",
      d: "Make the car lights show green and the pedestrian light show the red man.",
      h: "One Output block can switch on more than one thing. Switch GreenLight and RedMan ON.",
    },
    {
      t: "Change the lights",
      d: "Change the car lights from green to amber to red, waiting 2 seconds between each, then back to green. Repeat forever.",
      h: "Use a Process block to wait. In each Output block, switch the old colour OFF and the new colour ON. Join the last block back to the first Output block.",
    },
    {
      t: "Wait for the button",
      d: "Keep the car lights on green until someone presses the crossing button.",
      h: "Add a Decision: Is CrossButton ON? Join the No arrow back into the same Decision so that it keeps checking.",
    },
    {
      t: "Let people cross",
      d: "When the car lights are red, show the green man for 5 seconds, then the red man again. Real UK lights show red and amber together just before green.",
      h: "Order: cars red → green man → wait → red man → red and amber → green.",
    },
    {
      t: "Flashing green man",
      d: "Before the red man comes back, make the green man flash on and off 4 times.",
      h: "Green man ON, wait 0.5 seconds, green man OFF, wait 0.5 seconds. Repeat those four blocks 4 times.",
    },
  ],
  light: [
    {
      t: "Let there be light",
      d: "Switch the Lamp ON, then end the flowchart.",
      h: "Start → Output (Lamp ON) → End.",
    },
    {
      t: "Flash",
      d: "Make the lamp flash: on for 1 second, off for 1 second, forever.",
      h: "Use two Process blocks to wait. Join the last block back to the first Output block.",
    },
    {
      t: "Only at night",
      d: "Flash the lamp only when it is night. During the day, keep it off.",
      h: "Add a Decision: Is NightSensor ON? Use the Night time button to test it.",
    },
    {
      t: "Foggy night",
      d: "After every 3 flashes, switch the Foghorn ON for 2 seconds.",
      h: "Repeat the flash blocks 3 times, then add Foghorn ON, wait 2 seconds, Foghorn OFF.",
    },
    {
      t: "Your own pattern",
      d: "Every real lighthouse has its own flash pattern, so ships know which one it is. Make yours: 2 quick flashes, then a 3 second gap, then the foghorn.",
      h: "Quick flashes could be 0.3 seconds on and 0.3 seconds off. Check Is NightSensor ON? once each time round.",
    },
  ],
  green: [
    {
      t: "Too cold",
      d: "If the temperature is below 18 °C, switch the Heater ON. Otherwise, switch it OFF. Keep checking.",
      h: "Decision: Is Temperature < 18? Join both arrows back so that it checks again. Drag the Temperature slider to test it.",
    },
    {
      t: "Too hot",
      d: "Also switch the Fan ON when it is above 26 °C, and OFF when it cools down.",
      h: "Add a second Decision on the No side of the first one: Is Temperature > 26?",
    },
    {
      t: "Thirsty plants",
      d: "Switch the Sprinkler ON when the soil moisture is below 40%, and OFF when it is not.",
      h: "Check the moisture after you have checked the temperature, then join back to the start.",
    },
    {
      t: "Don't flood them",
      d: "Water for 3 seconds, then switch the Sprinkler OFF and wait 5 seconds so the water soaks in before you check again.",
      h: "Sprinkler ON → wait 3 → Sprinkler OFF → wait 5.",
    },
    {
      t: "Heatwave",
      d: "On very hot days (above 30 °C) the soil dries out quickly. Switch the Fan ON and water the plants for 2 seconds as well.",
      h: "Add Is Temperature > 30? before your other checks. If Yes, switch the Fan and Sprinkler ON, wait 2, then switch the Sprinkler OFF.",
    },
  ],
  carpark: [
    {
      t: "Stop!",
      d: "Switch the RedLight ON, keep the barrier down and keep the FULL sign off.",
      h: "One Output block: RedLight ON, GreenLight OFF, BarrierUp OFF, FullSign OFF.",
    },
    {
      t: "Car arrives",
      d: "Wait for a car. Then lift the barrier and show green for 4 seconds, then lower the barrier and go back to red.",
      h: "Decision: Is CarSensor ON? Join the No arrow back so that it keeps checking. Press Car arrives to bring a car.",
    },
    {
      t: "Ticket, please",
      d: "Only lift the barrier once the driver has pressed the ticket button.",
      h: "After the car arrives, add a second Decision: Is TicketButton ON?",
    },
    {
      t: "Don't hit the car",
      d: "Keep the barrier up while the car is still there. Only lower it 1 second after the car has gone.",
      h: "Decision: Is CarSensor ON? If Yes, keep checking. If No, wait 1 second, then lower the barrier.",
    },
    {
      t: "Car park full",
      d: "When the car park is full, switch the FULL sign ON and don't let any more cars in. When there is space again, switch the sign OFF.",
      h: "Check Is FullSensor ON? before you check for a car. Use the Car park full button to test it.",
    },
  ],
  doors: [
    {
      t: "Open sesame",
      d: "When someone is outside, open the doors, wait 3 seconds, then close them.",
      h: "Decision: Is OutsideSensor ON? Press Person outside to make someone arrive.",
    },
    {
      t: "Way out",
      d: "Open the doors for people inside the shop as well.",
      h: "Add a Decision for InsideSensor on the No side of the first one.",
    },
    {
      t: "Warning light",
      d: "Switch the WarningLight ON whenever the doors are open, and OFF when they close.",
      h: "Switch WarningLight in the same Output blocks as DoorMotor.",
    },
    {
      t: "Wait for them",
      d: "Keep the doors open while anyone is still at a sensor. Only close them 2 seconds after both sensors are OFF.",
      h: "After opening, keep checking both sensors before you start the 2 second wait.",
    },
    {
      t: "Flashing warning",
      d: "Make the WarningLight flash every half a second while the doors are open, but still close the doors 2 seconds after everyone has gone.",
      h: "Inside your checking loop: WarningLight ON, wait 0.5, WarningLight OFF, wait 0.5, then check the sensors again.",
    },
  ],
  alarm: [
    {
      t: "Armed light",
      d: "Switch the ArmedLight ON when the alarm is set, and OFF when it is not.",
      h: "Decision: Is AlarmSet ON? Join both arrows back so that it checks again. Use the Set the alarm button.",
    },
    {
      t: "Door alarm",
      d: "When the alarm is set and the door opens, switch the Siren ON.",
      h: "After Is AlarmSet ON?, add a Decision: Is DoorSensor ON?",
    },
    {
      t: "Intruder!",
      d: "Switch the Siren ON if someone moves inside as well.",
      h: "Add a Decision for MotionSensor on the No side of the door check.",
    },
    {
      t: "Flash until stopped",
      d: "Make the Siren flash ON and OFF every second and switch the Lights ON, until someone unsets the alarm.",
      h: "After each flash, check Is AlarmSet ON? again. If No, switch everything OFF.",
    },
    {
      t: "Entry delay",
      d: "Real alarms give you time to type in your code. When the door opens, wait 10 seconds and only switch the Siren ON if the alarm is still set.",
      h: "For an extra challenge, flash the ArmedLight during the 10 seconds as a countdown.",
    },
  ],
  wash: [
    {
      t: "Safety first",
      d: "Only lock the door when the door is shut and the Start button has been pressed.",
      h: "Two Decisions: Is DoorClosed ON? then Is StartButton ON? Then an Output block: DoorLock ON.",
    },
    {
      t: "Fill up",
      d: "Switch the WaterValve ON until the water level reaches 80%, then switch it OFF.",
      h: "Decision: Is WaterLevel ≥ 80? Join the No arrow back into the same Decision.",
    },
    {
      t: "Warm wash",
      d: "Heat the water to 40 °C, then switch the Heater OFF.",
      h: "Same idea: Is Temperature ≥ 40? The heater only works when there is water in the drum.",
    },
    {
      t: "Spin and drain",
      d: "Spin the drum for 5 seconds, then pump the water out until the level is 5% or less, then unlock the door.",
      h: "DrumMotor ON → wait 5 → DrumMotor OFF and DrainPump ON → Is WaterLevel ≤ 5? → DrainPump OFF and DoorLock OFF.",
    },
    {
      t: "Rinse cycle",
      d: "After draining, fill with cold water, spin and drain again before unlocking the door.",
      h: "Add the fill, spin and drain blocks a second time, but leave the heater out.",
    },
  ],
  lift: [
    {
      t: "Doors",
      d: "Open the lift doors for 2 seconds, then close them.",
      h: "Output Doors ON → wait 2 → Doors OFF.",
    },
    {
      t: "Going up",
      d: "When someone calls from floor 2, go up until the lift reaches floor 2, then stop and open the doors.",
      h: "Decision: Is Call2 ON? → MotorUp ON → Is LiftAt2 ON? (join No back to itself) → MotorUp OFF → Doors ON.",
    },
    {
      t: "Coming down",
      d: "Do the same for someone calling from the ground floor (G).",
      h: "Use MotorDown and the LiftAtG sensor.",
    },
    {
      t: "The middle floor",
      d: "Answer calls from floor 1. The lift must work out whether to go up or down.",
      h: "If the lift is at G (Is LiftAtG ON?), it needs to go up. Otherwise, it needs to go down. Stop when LiftAt1 is ON.",
    },
    {
      t: "Ready for anything",
      d: "Make the lift answer a call from any floor, wherever it is. It must close the doors before moving and open them when it arrives.",
      h: "Check each call button in turn. For each one, work out whether the lift needs to go up, go down or just open the doors.",
    },
  ],
  rail: [
    {
      t: "All clear",
      d: "With no train coming, keep the barrier up and all the lights off.",
      h: "One Output block: Amber, RedLeft, RedRight and BarrierDown all OFF.",
    },
    {
      t: "Train coming!",
      d: "When a train is on the line, lower the barrier. Raise it again once the train has gone.",
      h: "Decision: Is TrainSensor ON? Join the No arrow back so it keeps checking. Press Send a train to test it.",
    },
    {
      t: "Amber warning",
      d: "Show the Amber light for 3 seconds before the barrier comes down. Every train must still cross safely.",
      h: "Amber ON → wait 3 → Amber OFF and BarrierDown ON.",
    },
    {
      t: "Flashing reds",
      d: "While the barrier is down, flash RedLeft and RedRight one after the other, every half a second.",
      h: "RedLeft ON and RedRight OFF → wait 0.5 → RedLeft OFF and RedRight ON → wait 0.5. Keep doing this while TrainSensor is ON.",
    },
    {
      t: "Train after train",
      d: "Make the crossing work for train after train. After each train, switch the red lights off and raise the barrier, ready for the next one.",
      h: "When TrainSensor goes OFF, switch everything OFF and join back to the start, ready to check for the next train.",
    },
  ],
};
const CHB = {
  cross: [
    {
      t: "FlashGreenMan",
      d: "Make a subprogram called FlashGreenMan that flashes the green man on and off once. Use it 4 times in your main flowchart.",
      h: "Open Advanced and click New subprogram. Click its Start block to rename it. Then add a Subprogram block to your main flowchart and choose your subprogram.",
    },
    {
      t: "Sequences",
      d: "Make two subprograms, StopCars and StartCars, and use them to make your main flowchart short and easy to read.",
      h: "StopCars: green → amber → red. StartCars: red and amber → green.",
    },
  ],
  light: [
    {
      t: "Flash",
      d: "Make a subprogram called Flash (lamp on 0.3 seconds, off 0.3 seconds). Use it to build your lighthouse's pattern.",
      h: "Open Advanced and click New subprogram. Click its Start block to rename it. Then add a Subprogram block to your main flowchart and choose your subprogram.",
    },
    {
      t: "SoundFoghorn",
      d: "Add a second subprogram called SoundFoghorn and use both subprograms in your main flowchart.",
      h: "Each subprogram needs its own Start and End blocks.",
    },
  ],
  green: [
    {
      t: "Heating",
      d: "Move all the temperature checks into a subprogram called Heating.",
      h: "Open Advanced and click New subprogram. Click its Start block to rename it. Then add a Subprogram block to your main flowchart and choose your subprogram.",
    },
    {
      t: "Watering",
      d: "Move the moisture checks into a subprogram called Watering. Your main flowchart should just use Heating, then Watering, forever.",
      h: "Main flowchart: Start → Heating → Watering → join back to Heating.",
    },
  ],
  carpark: [
    {
      t: "LetCarIn",
      d: "Make a subprogram called LetCarIn that lifts the barrier, waits for the car to go, then lowers it.",
      h: "Open Advanced and click New subprogram. Click its Start block to rename it. Then add a Subprogram block to your main flowchart and choose your subprogram.",
    },
    {
      t: "FlashGreen",
      d: "Make a subprogram called FlashGreen that flashes the GreenLight 3 times to tell the driver to go. Use it inside LetCarIn.",
      h: "A subprogram can use another subprogram.",
    },
  ],
  doors: [
    {
      t: "OpenDoors",
      d: "Make a subprogram called OpenDoors that opens the doors, waits until both sensors are OFF, then closes them. Use it for both sensors.",
      h: "Open Advanced and click New subprogram. Click its Start block to rename it. Then add a Subprogram block to your main flowchart and choose your subprogram.",
    },
  ],
  alarm: [
    {
      t: "SoundAlarm",
      d: "Make a subprogram called SoundAlarm that flashes the Siren until the alarm is unset.",
      h: "Open Advanced and click New subprogram. Click its Start block to rename it. Then add a Subprogram block to your main flowchart and choose your subprogram.",
    },
    {
      t: "EntryDelay",
      d: "Make a subprogram called EntryDelay for the 10 second countdown, and use it before SoundAlarm.",
      h: "Flash the ArmedLight inside EntryDelay as a warning.",
    },
  ],
  wash: [
    {
      t: "Fill, Spin, Drain",
      d: "Make three subprograms called Fill, Spin and Drain.",
      h: "Open Advanced and click New subprogram. Click its Start block to rename it. Then add a Subprogram block to your main flowchart and choose your subprogram.",
    },
    {
      t: "Wash and rinse",
      d: "Use your subprograms to do a full wash and a rinse without repeating any blocks.",
      h: "Main flowchart: Fill → heat → Spin → Drain → Fill → Spin → Drain.",
    },
  ],
  lift: [
    {
      t: "GoToG and GoTo2",
      d: "Make subprograms called GoToG and GoTo2 that move the lift to that floor and open the doors.",
      h: "Open Advanced and click New subprogram. Click its Start block to rename it. Then add a Subprogram block to your main flowchart and choose your subprogram.",
    },
    {
      t: "GoTo1",
      d: "Add a GoTo1 subprogram that works out whether to go up or down, then answer calls from all three floors.",
      h: "Main flowchart: check each call button and use the matching subprogram.",
    },
  ],
  rail: [
    {
      t: "FlashReds",
      d: "Make a subprogram called FlashReds that flashes the left light and then the right light once. Use it while the barrier is down.",
      h: "Open Advanced and click New subprogram. Click its Start block to rename it. Then add a Subprogram block to your main flowchart and choose your subprogram.",
    },
    {
      t: "CloseCrossing and OpenCrossing",
      d: "Make two subprograms: CloseCrossing (amber, then barrier down) and OpenCrossing (lights off, barrier up). Use them so your main flowchart is short and clear.",
      h: "Main flowchart: wait for a train → CloseCrossing → flash until the train has gone → OpenCrossing.",
    },
  ],
};
const chKey = () => "flowlab-ch-" + S.m,
  CHD = {},
  chGet = () => (CHD[chKey()] || []).slice(),
  chSet = (a) => {
    CHD[chKey()] = a.slice();
  };
let chFor = null,
  chTab = 0,
  chSel = null,
  chRes = {};
function chRender() {
  const L = CH[S.m],
    B = CHB[S.m] || [],
    G = BUGS[S.m] || [],
    b = $("#chbox");
  b.hidden = !L;
  layoutAside();
  if (!L) return;
  const dn = chGet(),
    n = L.length,
    nb = B.length;
  taskLoad(S.m);
  if (chFor !== S.m) {
    chFor = S.m;
    chTab = L.every((_, i) => dn[i]) && nb ? 1 : 0;
    chSel = null;
  }
  const list = [L, B, G][chTab] || L,
    off = [0, n, n + nb][chTab] || 0;
  if (chSel == null || chSel >= list.length) {
    const c = list.findIndex((_, i) => !dn[off + i]);
    chSel = c < 0 ? list.length - 1 : c;
  }
  const cnt = (a, o) => a.filter((_, i) => dn[o + i]).length,
    c = list[chSel],
    gi = off + chSel,
    pre = ["", "B", "F"][chTab],
    isBug = chTab == 2;
  const tab = (t, l, k) =>
    `<button role="tab" aria-selected="${chTab == t}" class="${chTab == t ? "on" : ""}" data-ct="${t}">${l} <span>${k}</span></button>`;
  $("#chtabs").innerHTML =
    tab(0, "Main", cnt(L, 0) ? cnt(L, 0) + "✓" : "") +
    (nb ? tab(1, "Bonus", cnt(B, n) ? cnt(B, n) + "✓" : "") : "") +
    (G.length ? tab(2, "Bugs", cnt(G, n + nb) ? cnt(G, n + nb) + "✓" : "") : "");
  const tname = (gi) =>
      gi >= n + nb
        ? "Fix the bug " + (gi - n - nb + 1)
        : gi >= n
          ? "Challenge B" + (gi - n + 1)
          : "Challenge " + (gi + 1),
    tt = (gi) => ((gi >= n + nb ? G[gi - n - nb] : gi >= n ? B[gi - n] : L[gi]) || {}).t || "";
  const hasNext =
    chSel < list.length - 1 || (chTab == 0 && (nb || G.length)) || (chTab == 1 && G.length);
  $("#chl").innerHTML =
    (TASK && (TASK.msg || TASK.gi >= 0)
      ? `<p class="tskm"><button class="tskx" title="Remove this task" aria-label="Remove this task">✕</button><b>📌 Task from your teacher</b>${TASK.msg ? esc(TASK.msg) : ""}${TASK.gi >= 0 ? (TASK.msg ? " " : "") + tname(TASK.gi) + ": " + esc(tt(TASK.gi)) : ""}</p>`
      : "") +
    `<div class="chs">${list.map((_, i) => `<button class="chc${dn[off + i] ? " dn" : ""}${i == chSel ? " sel" : ""}${TASK && TASK.gi == off + i ? " tk" : ""}" data-cs="${i}" aria-label="${["Challenge", "Bonus challenge", "Fix the bug"][chTab]} ${i + 1}${dn[off + i] ? ", done" : ""}" aria-current="${i == chSel}">${dn[off + i] ? "✓" : pre + (i + 1)}</button>`).join("")}${chTab == 1 ? `<span class="chx">Subprograms are in the Advanced menu.</span>` : isBug ? `<span class="chx">Load a broken flowchart and fix it.</span>` : ""}</div>` +
    `<div class="chcard${chTab == 1 ? " bon" : isBug ? " bug" : ""}${dn[gi] ? " dn" : ""}"><div class="cth"><b>${pre}${chSel + 1}. ${esc(c.t)}</b>${chTab == 1 ? `<span class="bt">Bonus</span>` : isBug ? `<span class="bt bgt">Bug</span>` : `<span class="lv" aria-label="Level ${chSel + 1} of ${n}">${"★".repeat(chSel + 1)}</span>`}</div><p>${esc(c.d)}</p>${isBug ? `<button class="chlb">Load the broken flowchart</button>` : ""}<p class="chh" hidden>💡 ${esc(c.h)}</p>${chRes[S.m + gi] ? `<p class="chr ${chRes[S.m + gi].ok ? "ok" : "no"}" role="status">${chRes[S.m + gi].ok ? (isBug ? "✅ Fixed! The flowchart works now." : "✅ Well done! Your flowchart passes this challenge.") + (hasNext ? ` <button class="chn">Next →</button>` : "") : "❌ Not yet: " + esc(chRes[S.m + gi].m)}</p>` : ""}<div class="chf"><button class="chhb" aria-expanded="false">Show hint</button><button class="chta" title="For teachers: load a working answer">Teacher answer</button><span class="sp"></span><button class="chd${dn[gi] ? " on" : ""}" title="Test your flowchart on this challenge">${dn[gi] ? "✓ Passed · check again" : isBug ? "Check my fix" : "Check my answer"}</button></div></div>`;
  const el = $("#chl");
  $("#chtabs")
    .querySelectorAll("[data-ct]")
    .forEach(
      (x) =>
        (x.onclick = () => {
          chTab = +x.dataset.ct;
          chSel = null;
          chRender();
        }),
    );
  el.querySelectorAll("[data-cs]").forEach(
    (x) =>
      (x.onclick = () => {
        chSel = +x.dataset.cs;
        chRender();
      }),
  );
  el.querySelector(".chhb").onclick = (e) => {
    const h = el.querySelector(".chh"),
      o = h.hidden;
    h.hidden = !o;
    e.target.textContent = o ? "Hide hint" : "Show hint";
    e.target.setAttribute("aria-expanded", o);
    fitAside();
  };
  {
    const lb = el.querySelector(".chlb");
    if (lb)
      lb.onclick = () => {
        loadSol(c.b);
        st("Broken flowchart loaded. Run it to see what goes wrong, then fix it.");
      };
  }
  {
    const ta = el.querySelector(".chta");
    if (ta)
      ta.onclick = () => {
        if (teachOK) return loadAnswer(gi);
        if (el.querySelector(".tcode")) return;
        const f = document.createElement("form");
        f.className = "tcode";
        f.innerHTML = `<input type="password" placeholder="Teacher code" aria-label="Teacher code" autocomplete="off"><button class="pri">Show answer</button>`;
        el.querySelector(".chcard").append(f);
        const i = f.querySelector("input");
        i.focus();
        f.onsubmit = (e) => {
          e.preventDefault();
          if (tHash(i.value) == TCODE) {
            teachOK = true;
            f.remove();
            loadAnswer(gi);
          } else {
            i.value = "";
            i.placeholder = "Wrong code, try again";
            st("That teacher code isn’t right.");
          }
        };
      };
  }
  {
    const tx = el.querySelector(".tskx");
    if (tx)
      tx.onclick = () => {
        delete TASKS[S.m];
        TASK = null;
        chRender();
      };
  }
  {
    const nbt = el.querySelector(".chn");
    if (nbt)
      nbt.onclick = () => {
        if (chSel < list.length - 1) chSel++;
        else {
          chTab = chTab == 0 && nb ? 1 : 2;
          chSel = null;
        }
        chRender();
      };
  }
  el.querySelector(".chd").onclick = () => {
    halt();
    out = {};
    paint();
    const r = checkChallenge(gi);
    chRes[S.m + gi] = r;
    const a = chGet();
    if (r.ok && !a[gi]) {
      a[gi] = true;
      chSet(a);
    }
    st(
      r.ok
        ? isBug
          ? "Bug fixed!"
          : "Challenge passed!"
        : "Not quite yet. Read the message in the challenge box.",
    );
    chRender();
  };
  fitAside();
}
$("#cht").onclick = () => {
  const l = $("#chl"),
    h = !l.hidden;
  l.hidden = h;
  $("#cht").textContent = h ? "+" : "–";
  $("#cht").title = h ? "Show the challenges" : "Hide the challenges";
  $("#cht").setAttribute("aria-expanded", !h);
  fitAside();
};

function fitAside() {
  try {
    fitAside0();
  } catch (e) {}
}
function fitAside0() {
  const a = document.querySelector("aside"),
    v = $("#mimic svg");
  if (!a || !v) return;
  v.style.maxHeight = "";
  if (fl || GC || innerWidth <= 860 || document.body.classList.contains("home")) return;
  const o = a.scrollHeight - a.clientHeight;
  if (o > 0) v.style.maxHeight = Math.max(150, v.getBoundingClientRect().height - o - 1) + "px";
}
addEventListener("resize", () => fitAside());
function layoutAside() {
  document.body.classList.toggle(
    "asideEmpty",
    !!fl && !GC && $("#vbox").hidden && $("#chbox").hidden,
  );
}
/* ---- canvas zoom ---- */
function setZoom(z, cx, cy) {
  const cv = $("#cv"),
    old = Z;
  z = Math.max(0.3, Math.min(2.5, Math.round(z * 100) / 100));
  if (z == old) return;
  const r = cv.getBoundingClientRect(),
    px = cx ?? r.width / 2,
    py = cy ?? r.height / 2,
    wx = (cv.scrollLeft + px) / old,
    wy = (cv.scrollTop + py) / old;
  Z = z;
  draw();
  cv.style.backgroundSize = `${20 * Z}px ${20 * Z}px`;
  cv.scrollLeft = wx * Z - px;
  cv.scrollTop = wy * Z - py;
  $("#zr").textContent = Math.round(Z * 100) + "%";
}
$("#zi").onclick = () => setZoom(Z * 1.2);
$("#zo").onclick = () => setZoom(Z / 1.2);
$("#zr").onclick = () => setZoom(1);
$("#zf").onclick = () => {
  const cv = $("#cv");
  if (!S.n.length) return setZoom(1);
  const x0 = Math.min(...S.n.map((n) => n.x)) - 20,
    y0 = Math.min(...S.n.map((n) => n.y)) - 40,
    x1 = Math.max(...S.n.map((n) => n.x + W)) + 20,
    y1 = Math.max(...S.n.map((n) => n.y + hh(n))) + 30;
  const z = Math.max(
    0.3,
    Math.min(1.5, Math.min(cv.clientWidth / (x1 - x0), cv.clientHeight / (y1 - y0))),
  );
  if (Math.abs(z - Z) > 0.001) {
    Z = Math.round(z * 100) / 100;
    draw();
    cv.style.backgroundSize = `${20 * Z}px ${20 * Z}px`;
    $("#zr").textContent = Math.round(Z * 100) + "%";
  }
  cv.scrollLeft = x0 * Z;
  cv.scrollTop = y0 * Z;
};
$("#cv").addEventListener(
  "wheel",
  (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    const r = $("#cv").getBoundingClientRect();
    setZoom(Z * (e.deltaY < 0 ? 1.1 : 1 / 1.1), e.clientX - r.left, e.clientY - r.top);
  },
  { passive: false },
);

/* ---- undo / redo ---- */
const HIST = { k: { u: [], r: [], cur: null }, g: { u: [], r: [], cur: null } };
let histT = null;
let dirty = false;
addEventListener("beforeunload", (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = "";
  }
});
try {
  Object.keys(localStorage)
    .filter((k) => /^flow(byte|lab)-/.test(k))
    .forEach((k) => localStorage.removeItem(k));
} catch (e) {}

const histH = () => HIST[GC ? "g" : "k"],
  snapKey = () =>
    JSON.stringify(
      GC ? { n: S.n, e: S.e, c: $("#code").value } : { n: S.n, e: S.e, v: S.vars, mm: S.mm },
    );
function histSched() {
  clearTimeout(histT);
  histT = setTimeout(histNow, 450);
}
function histNow() {
  if (!S) return;
  if (drag || box || ld || sdrag || di != null) return histSched();
  const H = histH(),
    k = snapKey();
  if (k !== chkK && !$("#chk").hidden) {
    chkK = k;
    showCheck();
  }
  if (H.cur === null) {
    H.cur = k;
    histBtns();
    return;
  }
  if (k === H.cur) return;
  H.u.push(H.cur);
  if (H.u.length > 100) H.u.shift();
  H.r = [];
  H.cur = k;
  histBtns();
  dirty = true;
}
function histReset() {
  const H = histH();
  H.u = [];
  H.r = [];
  H.cur = null;
  histNow();
}
function histBtns() {
  const H = histH();
  $("#undo").disabled = !H.u.length;
  $("#redo").disabled = !H.r.length;
}
function histApply(k) {
  const o = JSON.parse(k);
  halt();
  gStop();
  S.n = o.n;
  S.e = o.e;
  if (GC) {
    $("#code").value = o.c;
    edSync();
  } else {
    S.vars = o.v;
    const ch = JSON.stringify(S.mm) !== JSON.stringify(o.mm);
    S.mm = o.mm;
    if (ch) mimicSetup();
    varsUI();
  }
  rc.k = "";
  sel = null;
  ms = new Set();
  pend = null;
  draw();
  insp();
  clearTimeout(histT);
  histH().cur = snapKey();
  histBtns();
}
function undo() {
  clearTimeout(histT);
  histNow();
  const H = histH();
  if (!H.u.length) {
    st("Nothing to undo.");
    return;
  }
  H.r.push(H.cur);
  H.cur = H.u.pop();
  histApply(H.cur);
  st("Undone.");
}
function redo() {
  clearTimeout(histT);
  histNow();
  const H = histH();
  if (!H.r.length) {
    st("Nothing to redo.");
    return;
  }
  H.u.push(H.cur);
  H.cur = H.r.pop();
  histApply(H.cur);
  st("Redone.");
}
$("#undo").onclick = undo;
$("#redo").onclick = redo;
addEventListener("keydown", (e) => {
  if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || document.body.classList.contains("home"))
    return;
  const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k == "z") {
    e.preventDefault();
    e.shiftKey ? redo() : undo();
  } else if ((e.ctrlKey || e.metaKey) && k == "y") {
    e.preventDefault();
    redo();
  }
});
/* ---- home screen ---- */
function goHome() {
  hidePicker();
  halt();
  gStop();
  document.body.classList.add("home");
  setTimeout(() => $("#goK3").focus(), 0);
}
function enterMode(g) {
  document.body.classList.remove("home");
  if (!g && KS && (KS.n.some((n) => n.t == "sub" || n.nm) || (KS.vars || []).length)) advOpen(true);
  if (g !== GC) setMode(g);
  else {
    rc.k = "";
    draw();
    insp();
    if (g) edSync();
  }
  histBtns();
}
$("#hm").onclick = goHome;
const MORDER = ["light", "cross", "green", "carpark", "doors", "alarm", "wash", "lift", "rail"];
const MDESC = {
  cross: "Traffic lights and a push-button crossing.",
  light: "Flash the light at night and sound the foghorn.",
  green: "Keep the plants alive with a heater, fan and sprinkler.",
  carpark: "Lift the barrier when a car has a ticket.",
  doors: "Open the doors when someone comes up to them.",
  alarm: "Sound the alarm if someone breaks in while it is set.",
  wash: "Run a wash: fill, heat, spin, then drain.",
  lift: "Take people to the floor they called from.",
  rail: "Stop the traffic safely when a train is coming.",
};
function showPicker() {
  const ks = GC ? KS : S,
    cont = ks && ks.n && ks.n.length > 1;
  const mc = $("#mcont");
  mc.hidden = !cont;
  if (cont) {
    mc.textContent = "↩ Carry on with " + ((ks.mm && ks.mm.name) || "your mimic");
    mc.onclick = () => pickMimic("__cont");
  }
  $("#mgrid").innerHTML = MORDER.filter((k) => D[k])
    .map(
      (k) =>
        `<button class="mcard" data-mk="${k}"><svg class="mth" viewBox="0 0 260 210" aria-hidden="true">${D[k].svg}</svg><span class="mtx"><b>${esc(D[k].name)}</b><span class="cd">${esc(MDESC[k] || "")}</span></span></button>`,
    )
    .join("");
  $("#hmain").hidden = true;
  $("#mpick").hidden = false;
  document
    .querySelectorAll("#mgrid [data-mk]")
    .forEach((b) => (b.onclick = () => pickMimic(b.dataset.mk)));
  const f = $("#mgrid button");
  if (f) f.focus();
}
function hidePicker() {
  $("#mpick").hidden = true;
  $("#hmain").hidden = false;
  $("#mgrid").innerHTML = "";
}
function pickMimic(k) {
  hidePicker();
  if (k == "__cont") {
    enterMode(false);
    return;
  }
  document.body.classList.remove("home");
  if (GC) setMode(false);
  $("#mm").value = k;
  $("#mm").onchange();
  advOpen(S.n.some((n) => n.t == "sub" || n.nm) || S.vars.length > 0);
  histBtns();
  st("Mimic ready. Build a flowchart to control it, then try the challenges.");
}
$("#goK3").onclick = showPicker;
$("#mpb").onclick = () => {
  hidePicker();
  $("#goK3").focus();
};
$("#goGC").onclick = () => enterMode(true);

$("#mm").innerHTML = MORDER.filter((k) => D[k])
  .map((k) => [k, D[k]])
  .map(([k, v]) => `<option value="${k}">${v.name}</option>`)
  .join("");
$("#mm").onchange = () => {
  const k = $("#mm").value;
  try {
    history.replaceState(null, "", location.href.split("#")[0]);
  } catch (e) {}
  S = build(k);
  reset();
};
S = build("cross");
reset();
{
  const h0 = location.hash.slice(1);
  let opened = false;
  if (h0.length > 20) {
    opened = loadCode(h0);
    if (opened) histReset();
  }
  if (!opened) goHome();
}
