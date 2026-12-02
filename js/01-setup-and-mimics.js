/* FlowByte: Shared setup and the mimic definitions (MIMICS): each mimic's outputs, inputs, example flowchart, simulation and picture. */

/*
  HOW A FLOWCHART IS STORED
  The property names are kept short because the whole flowchart goes into save links.

  flow (the current flowchart)
    m      the mimic's key, e.g. "cross" (KS3)
    mm     the mimic's model: lamps, inputs and latches (always built by mimicModel, never saved)
    n      the blocks (see below)
    e      the arrows: { f: from block id, t: to block id, p: port }
           p is "next", or "yes" / "no" for a decision
    vars   KS3 variables: { k: name, v: starting value }
    cs     subprograms from very old save links (merged onto the canvas when they load)
    act    the chart that was showing in very old save links

  a block
    id     unique id          t      kind (see below)        x, y   position on the canvas
    nm     subprogram name (on a Start block that begins a subprogram)
    KS3 kinds of t:
      start / end           Terminator
      out                   Output: o = [{ a: output name, v: true for ON }]
      wait                  Process: s = seconds to wait, calc = [{ v: variable, x: expression }]
      dec                   Decision. m chooses the mode:
                              (none)  is input i ON?        (off = true asks "is it OFF?")
                              "k"     compare: cv operator co value cx, e.g. Temperature < 15
                              "c"     a condition typed as text in q
                            fl = true swaps the Yes and No sides
      sub                   Subprogram call: c = the subprogram's name
    GCSE kinds of t (tx holds the block's text):
      gT  Terminator (e = true for an end)     gP  Process       gIO  Input / Output
      gD  Decision                             gS  Subprogram    gF   File
*/
/** The files a GCSE program can open (kept in memory only). Declared here because several files use it. */
var FILES = {};
/** Blocks highlighted after a failed challenge check, and the flowchart they were found in. */
var mistakeIds = new Set(),
  /** The flowchart (ignoring block positions) when the highlight was made. */
  mistakeKey = "";
/** The flowchart (ignoring block positions) when a challenge check last failed, or "" if none is showing. */
var failedKey = "";
/** Which mode is showing, the running GCSE program, each mode's saved flowchart, and the canvas zoom. */
var isGcse = false,
  /** The GCSE program that is running, or null. */
  gcseRun = null,
  /** The KS3 flowchart, kept while GCSE mode is showing. */
  ks3Flow = null,
  /** The GCSE flowchart, kept while KS3 mode is showing. */
  gcseFlow = null,
  /** The canvas zoom (1 = 100%). */
  zoom = 1;
/** Block size and the spacing used when blocks are laid out automatically. */
let blockWidth = 140,
  /** Horizontal distance between columns when blocks are laid out automatically. */
  colSpacing = 180;
/** Height of a normal block. */
const BLOCK_HEIGHT = 40,
  /** Vertical distance between rows when blocks are laid out automatically. */
  rowSpacing = 90,
  /** Shorthand for finding one element on the page, e.g. $("#run"). */
  $ = (selector) => document.querySelector(selector),
  /** The SVG element the flowchart is drawn in. */
  canvasSvg = $("#svg");
/**
 * Every KS3 mimic. Each one has:
 * name: the title shown to students
 * out: its outputs (lamps, motors...) and inp: its inputs, with the label on the input button
 * mom: inputs that are push buttons (on until something uses them)
 * latch: an output that resets an input when it switches on (e.g. GreenMan resets CrossButton)
 * auto: inputs the simulation sets itself (sensors) and ana: inputs that are numbers, with min, max, start value and unit
 * icons, lside, iside: how the lamps and labels are drawn
 * n, e: the example flowchart, as "id kind settings @column,row" blocks and "from.port>to" arrows
 * sim(seconds): moves the simulation on by this many flowchart seconds (faster when the run speed is up)
 * paint(): extra drawing for moving parts
 * svg: the picture
 */
const MIMICS = {
  cross: {
    name: "Pedestrian crossing",
    out: ["RedLight", "AmberLight", "GreenLight", "RedMan", "GreenMan"],
    inp: { CrossButton: "Press crossing button" },
    iside: { CrossButton: "r" },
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
    svg: `<defs><pattern id="zz" width="8" height="6" patternUnits="userSpaceOnUse"><path d="M0 5L4 1L8 5" stroke="#fff" stroke-width="1.2" fill="none"/></pattern><pattern id="tp" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#d9a28f"/><circle cx="2" cy="2" r=".9" fill="#b9786a"/></pattern><linearGradient id="skc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#e2f4ff"/></linearGradient><g id="fcar"><path d="M9 7l5-6h14l6 6z" fill="currentColor"/><rect x="0" y="6" width="44" height="11" rx="4" fill="currentColor"/><path d="M13.5 7l3.5-4.5h4.5v4.5zM23.5 7v-4.5h4l3.8 4.5z" fill="#cfe8ff"/><circle cx="10" cy="17" r="4" fill="#222"/><circle cx="34" cy="17" r="4" fill="#222"/><circle cx="10" cy="17" r="1.5" fill="#bbb"/><circle cx="34" cy="17" r="1.5" fill="#bbb"/><rect x="41" y="9" width="3" height="3" rx="1" fill="#ffe27a"/></g><g id="kid"><path d="M-2.5-3v8M2.5-3v8" stroke="#2b3a67" stroke-width="3" stroke-linecap="round"/><path d="M-4.5-11l-2 7M4.5-11l2 7" stroke="#f2c49b" stroke-width="2" stroke-linecap="round"/><rect x="-5" y="-13" width="10" height="11" rx="3" fill="#ff8a1f"/><circle cy="-17" r="4.2" fill="#f2c49b"/><path d="M-4.3-17.5a4.3 4.3 0 0 1 8.6 0q-4-2-8.6 0z" fill="#5a3a2a"/></g></defs><rect width="260" height="82" fill="url(#skc)"/><circle cx="236" cy="16" r="9" fill="#ffe27a"/><g fill="#fff" opacity=".9"><ellipse cx="150" cy="16" rx="15" ry="5"/><ellipse cx="160" cy="12" rx="9" ry="5"/></g><rect x="0" y="38" width="60" height="44" fill="#d98c5f"/><polygon points="-4,38 30,18 64,38" fill="#8a4b3a"/><g fill="#cfe8ff" stroke="#fff" stroke-width="1.5"><rect x="7" y="47" width="14" height="12"/><rect x="39" y="47" width="14" height="12"/></g><rect x="24" y="62" width="12" height="20" fill="#5a3a2a"/><rect x="196" y="42" width="64" height="40" fill="#e8d6a8"/><polygon points="192,42 228,24 264,42" fill="#6b6b78"/><g fill="#cfe8ff" stroke="#fff" stroke-width="1.5"><rect x="203" y="52" width="14" height="12"/><rect x="237" y="52" width="14" height="12"/></g><rect x="128" y="58" width="5" height="24" fill="#7a5230"/><circle cx="130" cy="50" r="13" fill="#3e9e4f"/><circle cx="121" cy="58" r="8" fill="#4fb35f"/><circle cx="139" cy="57" r="8" fill="#4fb35f"/><rect y="82" width="260" height="17" fill="#cfcfca"/><rect y="98" width="260" height="3" fill="#a3a39d"/><rect y="101" width="260" height="68" fill="#4a4f57"/><rect y="169" width="260" height="3" fill="#a3a39d"/><rect y="172" width="260" height="38" fill="#cfcfca"/><rect x="110" y="86" width="40" height="12" fill="url(#tp)"/><rect x="110" y="172" width="40" height="12" fill="url(#tp)"/><path d="M0 135H98M162 135H260" stroke="#fff" stroke-width="2" stroke-dasharray="12 9"/><rect x="16" y="102" width="80" height="6" fill="url(#zz)"/><rect x="164" y="102" width="80" height="6" fill="url(#zz)"/><rect x="16" y="162" width="80" height="6" fill="url(#zz)"/><rect x="164" y="162" width="80" height="6" fill="url(#zz)"/><path d="M110 102V168M150 102V168" stroke="#e8e8e8" stroke-width="3" stroke-dasharray="3 4"/><path d="M100 102V134M160 136V168" stroke="#fff" stroke-width="3"/><g class="vis neg" data-o="GreenLight"><use href="#fcar" x="54" y="110" style="color:#e5484d"/><use href="#fcar" transform="translate(206 142) scale(-1 1)" style="color:#2a62d6"/></g><g class="vis" data-o="GreenLight"><g class="drive"><use href="#fcar" x="0" y="110" style="color:#e5484d"/></g><g class="drive2"><use href="#fcar" transform="translate(206 142) scale(-1 1)" style="color:#2a62d6"/></g></g><g class="vis neg" data-o="GreenMan"><use href="#kid" x="124" y="198"/></g><g class="vis" data-o="GreenMan"><g class="walkup"><use href="#kid" x="130" y="196"/></g></g><rect x="85" y="62" width="3" height="36" fill="#3a3a3a"/><rect x="73" y="4" width="27" height="60" rx="3" fill="#fff"/><rect x="76" y="7" width="21" height="54" rx="3" fill="#20242b"/><g fill="#0c0e12"><circle cx="86.5" cy="18" r="8"/><circle cx="86.5" cy="34" r="8"/><circle cx="86.5" cy="50" r="8"/></g><rect x="167" y="78" width="3" height="20" fill="#3a3a3a"/><rect x="155" y="26" width="27" height="54" rx="3" fill="#fff"/><rect x="158" y="29" width="21" height="48" rx="3" fill="#20242b"/><rect x="166" y="194" width="3" height="16" fill="#3a3a3a"/><rect x="157" y="174" width="21" height="22" rx="3" fill="#ffcc1a" stroke="#c99a00"/><rect x="160" y="177" width="15" height="7" rx="1.5" fill="#222"/><text class="wt" data-i="CrossButton" x="167.5" y="182.6" text-anchor="middle">WAIT</text><circle class="inp" data-i="CrossButton" cx="167.5" cy="190" r="4"/><circle class="ls" data-o="RedLight" cx="86.5" cy="18" r="6.5" fill="#e5484d"/><circle class="ls" data-o="AmberLight" cx="86.5" cy="34" r="6.5" fill="#ffb020"/><circle class="ls" data-o="GreenLight" cx="86.5" cy="50" r="6.5" fill="#30c46b"/><circle class="ls" data-o="RedMan" cx="168.5" cy="41" r="9" fill="#e5484d"/><circle class="ls" data-o="GreenMan" cx="168.5" cy="65" r="9" fill="#30c46b"/>`,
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
    svg: `<rect class="sky" data-i="NightSensor" width="260" height="210"/><g class="nv" data-i="NightSensor" fill="#fff"><circle cx="80" cy="20" r="1.2"/><circle cx="200" cy="14" r="1"/><circle cx="232" cy="44" r="1.3"/><circle cx="170" cy="28" r=".9"/><circle cx="18" cy="76" r="1"/><circle cx="105" cy="12" r="1"/><circle cx="246" cy="96" r=".9"/><circle cx="64" cy="58" r=".8"/><circle cx="190" cy="70" r="1"/></g><circle class="sun" data-i="NightSensor" cx="40" cy="34" r="14"/><circle class="nv" cx="47" cy="29" r="12" data-i="NightSensor" fill="#0b1b3a"/><g class="dv" data-i="NightSensor" fill="#fff"><ellipse cx="200" cy="34" rx="18" ry="7"/><ellipse cx="213" cy="28" rx="11" ry="7"/><ellipse cx="88" cy="22" rx="14" ry="5"/><ellipse cx="97" cy="18" rx="8" ry="5"/></g><g class="dv" data-i="NightSensor" fill="none" stroke="#2b3a67" stroke-width="1.2" stroke-linecap="round"><path d="M180 60q3-3 6 0q3-3 6 0"/><path d="M60 80q3-3 6 0q3-3 6 0"/></g><g class="vis" data-o="Lamp"><polygon points="130,61 262,30 262,92" fill="#ffe27a" opacity=".45"/><polygon points="130,61 -2,40 -2,82" fill="#ffe27a" opacity=".3"/><circle cx="130" cy="61" r="22" fill="#ffe27a" opacity=".35"/></g><rect class="sea" data-i="NightSensor" y="150" width="260" height="60"/><g stroke="#fff" stroke-width="1.5" fill="none" opacity=".5" stroke-linecap="round"><path d="M10 170q6-4 12 0t12 0"/><path d="M206 178q6-4 12 0t12 0"/><path d="M60 198q6-4 12 0t12 0"/><path d="M226 200q6-4 12 0t12 0"/><path d="M140 190q6-4 12 0t12 0"/></g><path d="M80 162q16-28 50-26q34-2 56 26z" fill="#6b6256"/><path d="M92 160q14-15 34-14M150 150q14 2 22 10" stroke="#857a6b" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="157" y="134" width="26" height="20" fill="#efe6d2"/><polygon points="154,135 170,124 186,135" fill="#8a4b3a"/><polygon points="114,152 146,152 140,76 120,76" fill="#f7f7f7"/><polygon points="115.9,128 144.1,128 142.5,108 117.5,108" fill="#d94b4b"/><polygon points="118.9,90 141.1,90 140,76 120,76" fill="#d94b4b"/><path d="M125 152v-10a5 5 0 0 1 10 0v10z" fill="#5a3a2a"/><rect x="127.5" y="94" width="5" height="9" rx="2.5" fill="#2b3a67"/><rect x="120" y="50" width="20" height="22" fill="#bfe3ff" stroke="#2b2b33" stroke-width="1.5"/><path d="M126.7 50v22M133.3 50v22" stroke="#2b2b33"/><path d="M117 51a13 11 0 0 1 26 0z" fill="#c0392b"/><path d="M130 40v-7" stroke="#2b2b33" stroke-width="1.5"/><circle cx="130" cy="32" r="1.8" fill="#2b2b33"/><rect x="113" y="72" width="34" height="5" fill="#2b2b33"/><path d="M114 72v-6M120 72v-6M140 72v-6M146 72v-6M113 66h34" stroke="#2b2b33" stroke-width="1.2"/><g class="sail"><path d="M0 186h32l-6 8h-20z" fill="#7a4b2a"/><path d="M16 185v-24l12 22z" fill="#fff"/><path d="M15 185v-19l-10 19z" fill="#f2f2f2"/></g><circle class="ls" data-o="Lamp" cx="130" cy="61" r="6" fill="#ffd54a"/><g class="vis" data-o="Foghorn" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path class="wave" d="M186 136q6 8 0 16"/><path class="wave w2" d="M192 130q10 14 0 28"/><path class="wave w3" d="M198 124q14 20 0 40"/></g><circle class="ls" data-o="Foghorn" cx="170" cy="144" r="8" fill="#ff8a1f"/>`,
  },
};
/** The current flowchart and the editor state. */
let flow,
  /** The id of the block being edited. */
  selectedId = null,
  /** The ids of every selected block (one or more). */
  selectedIds = new Set(),
  /** The rectangle being dragged to select several blocks, or null. */
  selectBox = null,
  /** An arrow that has been started but not yet joined to a block: { f: from id, p: port }. */
  pendingArrow = null,
  /** Information about the block(s) being dragged, or null. */
  blockDrag = null,
  /** The KS3 flowchart that is running: current block, subprogram stack and timer. */
  ks3Run = null,
  /** Which mimic outputs are on, e.g. { Lamp: true }. */
  liveOutputs = {},
  /** The value of each mimic input (true/false, or a number for sliders). */
  liveInputs = {},
  /** True when "Show labels" is ticked on the mimic. */
  showLabels = false;
/** The SVG for a flower pot in the greenhouse picture, at x position "left". */
const greenhousePots = (left) =>
  `<path d="M${left - 12} 150l3-18h18l3 18z" fill="#c8693c"/><rect x="${left - 9}" y="131" width="18" height="4" fill="#8a6a45"/><rect x="${left - 9}" y="131" width="18" height="4" fill="#2e1a0c" data-op="SoilMoisture"/><g class="vis" data-ex="SoilMoisture>=30 and Temperature>=8 and Temperature<=32"><path d="M${left} 131v-20" stroke="#2f8a3b" stroke-width="2.5"/><ellipse cx="${left - 7}" cy="120" rx="8" ry="3.6" fill="#3fae4f" transform="rotate(-25 ${left - 7} 120)"/><ellipse cx="${left + 7}" cy="114" rx="8" ry="3.6" fill="#3fae4f" transform="rotate(25 ${left + 7} 114)"/><circle cx="${left}" cy="107" r="4.5" fill="#ff7aa8"/><circle cx="${left}" cy="107" r="1.8" fill="#ffe27a"/></g><g class="vis" data-ex="not (SoilMoisture>=30 and Temperature>=8 and Temperature<=32)"><path d="M${left} 131q0-12 7-16" stroke="#8a7a3b" stroke-width="2.5" fill="none"/><ellipse cx="${left + 9}" cy="121" rx="7" ry="3" fill="#a89a4a" transform="rotate(70 ${left + 9} 121)"/><ellipse cx="${left - 4}" cy="124" rx="7" ry="3" fill="#b2a14f" transform="rotate(-70 ${left - 4} 124)"/><circle cx="${left + 9}" cy="117" r="3.2" fill="#9c6b4a"/></g><path d="M${left - 6} 72v3M${left} 72v3M${left + 6} 72v3" stroke="#7b8a99" stroke-width="2"/><g class="vis" data-o="Sprinkler"><g class="rain" fill="#4aa3ff"><circle cx="${left - 6}" cy="80" r="1.6"/><circle cx="${left}" cy="84" r="1.6"/><circle cx="${left + 6}" cy="80" r="1.6"/><circle cx="${left - 4}" cy="96" r="1.6"/><circle cx="${left + 4}" cy="98" r="1.6"/></g></g>`;
/* Greenhouse: keep the plants alive with a heater, fan and sprinkler. */
MIMICS.green = {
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
  /** Greenhouse: the heater warms the air, the fan cools it, the sprinkler wets the soil, and the soil slowly dries out. */
  sim(seconds) {
    let temperature = +liveInputs.Temperature,
      moisture = +liveInputs.SoilMoisture;
    if (!isFinite(temperature) || !isFinite(moisture)) return;
    temperature +=
      seconds *
      ((liveOutputs.Heater ? 1.5 : 0) - (liveOutputs.Fan ? 1.2 : 0) + 0.04 * (12 - temperature));
    moisture += seconds * ((liveOutputs.Sprinkler ? 6 : 0) - 0.8);
    liveInputs.Temperature = Math.round(Math.max(0, Math.min(40, temperature)) * 10) / 10;
    liveInputs.SoilMoisture = Math.round(Math.max(0, Math.min(100, moisture)) * 10) / 10;
  },
  svg: `<defs><linearGradient id="gsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8ff"/><stop offset="1" stop-color="#e6f6ff"/></linearGradient></defs><rect width="260" height="210" fill="url(#gsk)"/><circle cx="236" cy="20" r="10" fill="#ffe27a"/><rect y="186" width="260" height="24" fill="#6fbf5a"/><polygon points="16,72 130,20 244,72" fill="#d3eefc" opacity=".8"/><rect x="16" y="72" width="228" height="114" fill="#e4f5ff" opacity=".75"/><g fill="none" stroke="#fff" stroke-width="3"><path d="M16 186V72L130 20L244 72V186M16 72H244"/><path d="M73 186V72M187 186V72M130 72V20" stroke-width="2"/></g><path d="M16 186V72L130 20L244 72V186" fill="none" stroke="#9bb0c4"/><path d="M40 72H220" stroke="#7b8a99" stroke-width="3"/><rect x="62" y="150" width="136" height="6" fill="#8a5a33"/><path d="M68 156v30M192 156v30" stroke="#8a5a33" stroke-width="4"/>${[85, 130, 175].map(greenhousePots).join("")}<g class="vis" data-o="Heater" fill="none" stroke="#ff7a3d" stroke-width="2" stroke-linecap="round"><path class="wave" d="M32 148q-3-5 0-10q3-5 0-10"/><path class="wave w2" d="M42 148q-3-5 0-10q3-5 0-10"/><path class="wave w3" d="M52 148q-3-5 0-10q3-5 0-10"/></g><rect x="26" y="152" width="32" height="28" rx="3" fill="#e9edf2" stroke="#9aa6b2"/><path d="M32 155v22M38 155v22M44 155v22M50 155v22" stroke="#b9c3cc" stroke-width="2"/><rect class="vis" data-o="Heater" x="26" y="152" width="32" height="28" rx="3" fill="#ff7a3d" fill-opacity=".35"/><circle cx="222" cy="95" r="14" fill="#dfe6ec" stroke="#8a9bb0" stroke-width="2"/><g class="spinf" data-o="Fan" style="transform-origin:222px 95px" fill="#5d6f80"><ellipse cx="222" cy="87.5" rx="3.6" ry="7.5"/><ellipse cx="222" cy="87.5" rx="3.6" ry="7.5" transform="rotate(120 222 95)"/><ellipse cx="222" cy="87.5" rx="3.6" ry="7.5" transform="rotate(240 222 95)"/></g><circle cx="222" cy="95" r="2.5" fill="#2b3340"/><g class="vis" data-o="Fan" fill="none" stroke="#7d93a8" stroke-width="1.6" stroke-linecap="round"><path class="wave" d="M204 89h-14"/><path class="wave w2" d="M204 96h-18"/><path class="wave w3" d="M204 103h-14"/></g><rect x="24" y="80" width="12" height="52" rx="6" fill="#fff" stroke="#9aa6b2"/><rect x="27.5" y="86" width="5" height="44" fill="#f2d6d6"/><rect data-lv="Temperature" data-b="130" data-t="86" x="27.5" y="110" width="5" height="20" fill="#e5484d"/><circle cx="30" cy="133" r="6.5" fill="#e5484d"/><rect x="40" y="112" width="34" height="14" rx="3" fill="#17202c"/><text class="ro" data-rd="Temperature" x="57" y="122" text-anchor="middle">14°C</text><circle data-i="Temperature" cx="30" cy="86" r="5" fill="none"/><path d="M200 140q-12 0-20-8" stroke="#2b3340" stroke-width="1.5" fill="none"/><rect x="200" y="124" width="40" height="24" rx="4" fill="#2b3340"/><rect x="204" y="127" width="6" height="18" fill="#44505e"/><rect data-lv="SoilMoisture" data-b="145" data-t="127" x="204" y="135" width="6" height="10" fill="#4aa3ff"/><text class="ro" data-rd="SoilMoisture" x="226" y="139.5" text-anchor="middle">55%</text><circle data-i="SoilMoisture" cx="236" cy="158" r="3" fill="none"/><circle class="ls" data-o="Heater" cx="52" cy="158" r="3.5" fill="#ff7a3d"/><circle class="ls" data-o="Fan" cx="222" cy="114" r="3.5" fill="#4aa3ff"/><circle class="ls" data-o="Sprinkler" cx="130" cy="64" r="3.5" fill="#4aa3ff"/>`,
};
/* Car park: lift the barrier when a car has a ticket. */
MIMICS.carpark = {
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
  /** Car park: a car waiting at a raised barrier drives through after a couple of seconds. */
  sim(seconds) {
    if (liveOutputs.BarrierUp && liveInputs.CarSensor) {
      mimicTimers.c = (mimicTimers.c || 0) + seconds;
      if (mimicTimers.c > 2.6) {
        liveInputs.CarSensor = false;
        mimicTimers.c = 0;
      }
    } else mimicTimers.c = 0;
  },
  svg: `<defs><linearGradient id="csk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#e2f4ff"/></linearGradient><g id="fcar"><path d="M9 7l5-6h14l6 6z" fill="currentColor"/><rect x="0" y="6" width="44" height="11" rx="4" fill="currentColor"/><path d="M13.5 7l3.5-4.5h4.5v4.5zM23.5 7v-4.5h4l3.8 4.5z" fill="#cfe8ff"/><circle cx="10" cy="17" r="4" fill="#222"/><circle cx="34" cy="17" r="4" fill="#222"/><circle cx="10" cy="17" r="1.5" fill="#bbb"/><circle cx="34" cy="17" r="1.5" fill="#bbb"/><rect x="41" y="9" width="3" height="3" rx="1" fill="#ffe27a"/></g></defs><rect width="260" height="140" fill="url(#csk)"/><g fill="#fff" opacity=".9"><ellipse cx="70" cy="22" rx="16" ry="6"/><ellipse cx="82" cy="17" rx="10" ry="6"/></g><rect x="172" y="30" width="88" height="110" fill="#b8bec6"/><g fill="#9aa2ad"><rect x="172" y="58" width="88" height="5"/><rect x="172" y="86" width="88" height="5"/><rect x="172" y="114" width="88" height="5"/></g><g fill="#2b3340" opacity=".3"><rect x="178" y="66" width="76" height="18"/><rect x="178" y="94" width="76" height="18"/><rect x="178" y="122" width="76" height="18"/></g><rect x="186" y="36" width="56" height="20" rx="3" fill="#20242b"/><text class="fs" data-o="FullSign" x="214" y="50.5" text-anchor="middle">FULL</text><g class="vis" data-ex="FullSensor"><use href="#fcar" transform="translate(181 70) scale(.68)" style="color:#e5484d"/><use href="#fcar" transform="translate(220 70) scale(.68)" style="color:#2a62d6"/><use href="#fcar" transform="translate(181 98) scale(.68)" style="color:#30c46b"/><use href="#fcar" transform="translate(220 98) scale(.68)" style="color:#ffb020"/><use href="#fcar" transform="translate(181 126) scale(.68)" style="color:#8a5cf6"/><use href="#fcar" transform="translate(220 126) scale(.68)" style="color:#e5484d"/></g><rect x="173" y="41" width="12" height="10" rx="2" fill="#2b3340"/><circle class="inp" data-i="FullSensor" cx="179" cy="46" r="3"/><rect x="29.5" y="62" width="3" height="78" fill="#6b7c8c"/><rect x="20" y="40" width="22" height="22" rx="4" fill="#2a62d6"/><text x="31" y="57" text-anchor="middle" style="font:700 16px 'Trebuchet MS',system-ui,sans-serif;fill:#fff">P</text><rect y="140" width="260" height="43" fill="#4a4f57"/><rect y="183" width="260" height="3" fill="#a3a39d"/><rect y="186" width="260" height="24" fill="#cfcfca"/><rect x="34" y="154" width="54" height="28" rx="3" fill="none" stroke="#e8e8e8" stroke-width="1.5" stroke-dasharray="4 3"/><rect x="56" y="188" width="12" height="9" rx="2" fill="#2b3340"/><circle class="inp" data-i="CarSensor" cx="62" cy="192.5" r="3"/><g class="vis" data-ex="CarSensor and not BarrierUp"><use href="#fcar" x="40" y="158" style="color:#2a62d6"/></g><g class="vis" data-ex="CarSensor and BarrierUp"><g class="cpgo"><use href="#fcar" x="40" y="158" style="color:#2a62d6"/></g></g><rect x="90" y="132" width="16" height="48" rx="3" fill="#2a62d6"/><rect x="93" y="136" width="10" height="6" rx="1" fill="#bfe3ff"/><rect x="93" y="155" width="10" height="2" fill="#20242b"/><circle class="inp" data-i="TicketButton" cx="98" cy="148" r="3"/><rect x="110" y="122" width="10" height="60" fill="#ffcc1a" stroke="#c99a00"/><rect x="108" y="95" width="14" height="28" rx="3" fill="#20242b"/><g class="arm" data-o="BarrierUp" style="transform-origin:115px 153px"><rect x="112" y="150" width="122" height="6" rx="3" fill="#fff" stroke="#c33" stroke-width=".8"/><g fill="#e5484d"><rect x="132" y="150" width="9" height="6"/><rect x="154" y="150" width="9" height="6"/><rect x="176" y="150" width="9" height="6"/><rect x="198" y="150" width="9" height="6"/><rect x="220" y="150" width="9" height="6"/></g></g><circle class="ls" data-o="RedLight" cx="115" cy="102" r="4.5" fill="#e5484d"/><circle class="ls" data-o="GreenLight" cx="115" cy="115" r="4.5" fill="#30c46b"/><circle class="ls" data-o="BarrierUp" cx="115" cy="170" r="6" fill="#4aa3ff"/><circle class="ls" data-o="FullSign" cx="214" cy="64" r="3.5" fill="#e5484d"/>`,
};
/* Automatic doors: open when someone comes up to them. */
MIMICS.doors = {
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
  /** Automatic doors: a person waiting at an open door walks through after a couple of seconds. */
  sim(seconds) {
    for (const sensor of ["OutsideSensor", "InsideSensor"]) {
      if (liveOutputs.DoorMotor && liveInputs[sensor]) {
        mimicTimers[sensor] = (mimicTimers[sensor] || 0) + seconds;
        if (mimicTimers[sensor] > 2.4) {
          liveInputs[sensor] = false;
          mimicTimers[sensor] = 0;
        }
      } else mimicTimers[sensor] = 0;
    }
  },
  svg: `<defs><g id="kid"><path d="M-2.5-3v8M2.5-3v8" stroke="#2b3a67" stroke-width="3" stroke-linecap="round"/><path d="M-4.5-11l-2 7M4.5-11l2 7" stroke="#f2c49b" stroke-width="2" stroke-linecap="round"/><rect x="-5" y="-13" width="10" height="11" rx="3" fill="#ff8a1f"/><circle cy="-17" r="4.2" fill="#f2c49b"/><path d="M-4.3-17.5a4.3 4.3 0 0 1 8.6 0q-4-2-8.6 0z" fill="#5a3a2a"/></g></defs><rect width="260" height="210" fill="#e9dcc5"/><rect width="260" height="7" fill="#b9a585"/><rect x="56" y="10" width="148" height="24" rx="4" fill="#2a62d6"/><text x="130" y="27" text-anchor="middle" style="font:700 12px 'Trebuchet MS',system-ui,sans-serif;fill:#fff;letter-spacing:1px">CORNER SHOP</text><rect x="8" y="72" width="40" height="78" fill="#bfe3ff" stroke="#8a9bb0" stroke-width="2"/><rect x="212" y="72" width="40" height="78" fill="#bfe3ff" stroke="#8a9bb0" stroke-width="2"/><circle cx="20" cy="141" r="5" fill="#e5484d"/><circle cx="31" cy="142" r="5" fill="#ff8a1f"/><circle cx="25" cy="134" r="5" fill="#30c46b"/><rect x="222" y="120" width="8" height="26" fill="#ffcc1a"/><rect x="234" y="114" width="8" height="32" fill="#e5484d"/><rect x="90" y="54" width="80" height="116" fill="#f7f0dd"/><g fill="#c9b48a"><rect x="96" y="80" width="68" height="4"/><rect x="96" y="108" width="68" height="4"/><rect x="96" y="136" width="68" height="4"/></g><rect x="100" y="70" width="8" height="10" fill="#e5484d"/><rect x="112" y="72" width="8" height="8" fill="#30c46b"/><rect x="140" y="98" width="10" height="10" fill="#2a62d6"/><rect x="152" y="126" width="8" height="10" fill="#ffcc1a"/><g class="vis" data-ex="InsideSensor and not DoorMotor"><use href="#kid" transform="translate(130 166) scale(1.2)"/></g><g class="dl" data-o="DoorMotor"><rect x="90" y="54" width="40" height="116" fill="#bfe3ff" fill-opacity=".55" stroke="#7d8fa3" stroke-width="2"/><path d="M125 102v22" stroke="#7d8fa3" stroke-width="3" stroke-linecap="round"/></g><g class="dr" data-o="DoorMotor"><rect x="130" y="54" width="40" height="116" fill="#bfe3ff" fill-opacity=".55" stroke="#7d8fa3" stroke-width="2"/><path d="M135 102v22" stroke="#7d8fa3" stroke-width="3" stroke-linecap="round"/></g><rect x="50" y="50" width="38" height="120" fill="#e9dcc5"/><rect x="172" y="50" width="38" height="120" fill="#e9dcc5"/><path d="M88 170V52H172V170" fill="none" stroke="#6b7c8c" stroke-width="4"/><rect x="88" y="38" width="84" height="14" fill="#6b7c8c"/><rect x="80" y="55" width="16" height="10" rx="3" fill="#2b3340"/><circle class="inp" data-i="OutsideSensor" cx="88" cy="60" r="3"/><rect x="164" y="55" width="16" height="10" rx="3" fill="#2b3340"/><circle class="inp" data-i="InsideSensor" cx="172" cy="60" r="3"/><rect y="170" width="260" height="40" fill="#cfcfca"/><rect x="94" y="170" width="72" height="7" fill="#4a4f57"/><g class="vis" data-ex="InsideSensor and DoorMotor"><g class="dout"><use href="#kid" transform="translate(130 166) scale(1.2)"/></g></g><g class="vis" data-ex="OutsideSensor and not DoorMotor"><use href="#kid" transform="translate(62 202) scale(1.5)"/></g><g class="vis" data-ex="OutsideSensor and DoorMotor"><g class="din"><use href="#kid" transform="translate(62 202) scale(1.5)"/></g></g><circle class="ls" data-o="DoorMotor" cx="130" cy="45" r="6" fill="#4aa3ff"/><rect x="104" y="38" width="16" height="14" rx="3" fill="#2b3440"/><circle class="ls" data-o="WarningLight" cx="112" cy="45" r="5" fill="#ffb020"/>`,
};
/* Burglar alarm: sound the siren if someone breaks in while it is set. */
MIMICS.alarm = {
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
/* Washing machine: fill, heat, spin, then drain. */
MIMICS.wash = {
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
  iside: { StartButton: "r", DoorClosed: "r", Temperature: "l", WaterLevel: "l" },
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
  /** Washing machine: the door cannot be opened while it is locked. Returns a message if an input cannot change. */
  blocked(name) {
    if (name == "DoorClosed" && liveInputs.DoorClosed && liveOutputs.DoorLock)
      return "The door is locked, so it can’t be opened until DoorLock is switched OFF.";
    return "";
  },
  /** Washing machine: the valve fills the drum, the pump drains it, and the heater warms the water if there is enough of it. */
  sim(seconds) {
    let level = +liveInputs.WaterLevel,
      temperature = +liveInputs.Temperature;
    if (!isFinite(level)) level = 0;
    if (!isFinite(temperature)) temperature = 15;
    level += seconds * ((liveOutputs.WaterValve ? 12 : 0) - (liveOutputs.DrainPump ? 15 : 0));
    level = Math.max(0, Math.min(100, level));
    temperature +=
      seconds * ((liveOutputs.Heater && level > 20 ? 4 : 0) + 0.03 * (15 - temperature));
    liveInputs.WaterLevel = Math.round(level * 10) / 10;
    liveInputs.Temperature = Math.round(Math.max(0, Math.min(95, temperature)) * 10) / 10;
  },
  svg: `<defs><pattern id="wtl" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#e8f1f4"/><path d="M0 .5H20M.5 0V20" stroke="#c9d8de"/></pattern><clipPath id="wmc"><circle cx="130" cy="124" r="32"/></clipPath></defs><rect width="260" height="210" fill="url(#wtl)"/><rect y="196" width="260" height="14" fill="#b98b5e"/><rect y="18" width="260" height="8" fill="#a8774a"/><rect x="22" y="56" width="16" height="8" rx="2" fill="#9aa6b2"/><rect x="27" y="50" width="6" height="8" fill="#7b8a99"/><path d="M38 60H72" stroke="#6b7c8c" stroke-width="5" fill="none"/><path class="flow" data-o="WaterValve" d="M38 60H72" stroke="#4aa3ff" stroke-width="2.5" stroke-dasharray="4 5" fill="none"/><rect x="228" y="112" width="10" height="84" fill="#9aa6b2"/><path d="M188 178q30 0 34-40q2-24 10-26" stroke="#6b7c8c" stroke-width="5" fill="none"/><path class="flow" data-o="DrainPump" d="M188 178q30 0 34-40q2-24 10-26" stroke="#4aa3ff" stroke-width="2.5" stroke-dasharray="4 5" fill="none"/><rect x="70" y="30" width="120" height="166" rx="8" fill="#f6f8fa" stroke="#aab6c2" stroke-width="2"/><path d="M72 66H188" stroke="#d3dbe3" stroke-width="2"/><rect x="78" y="38" width="26" height="12" rx="2" fill="#e3e9ef" stroke="#aab6c2"/><path d="M84 44h14" stroke="#aab6c2" stroke-width="2" stroke-linecap="round"/><rect x="110" y="36" width="44" height="24" rx="3" fill="#17202c"/><text class="ro" data-rd="Temperature" x="132" y="46" text-anchor="middle">15°C</text><text class="ro" data-rd="WaterLevel" x="132" y="57" text-anchor="middle">0%</text><circle data-i="Temperature" cx="110" cy="44" r="2" fill="none"/><circle data-i="WaterLevel" cx="98" cy="150" r="2" fill="none"/><circle cx="91" cy="58" r="5" fill="#e3e9ef" stroke="#aab6c2" stroke-width="1.5"/><path d="M91 58l0-4" stroke="#6b7c8c" stroke-width="1.5" stroke-linecap="round"/><rect x="160" y="44" width="22" height="9" rx="4.5" fill="#30c46b"/><text x="171" y="51" text-anchor="middle" style="font:700 6px 'Trebuchet MS',system-ui,sans-serif;fill:#fff">START</text><circle class="inp" data-i="StartButton" cx="181.5" cy="48.5" r="1"/><circle cx="130" cy="124" r="42" fill="#dfe5eb" stroke="#aab6c2" stroke-width="2"/><circle cx="130" cy="124" r="32" fill="#cfe3f1"/><g clip-path="url(#wmc)"><rect data-lv="WaterLevel" data-b="156" data-t="94" x="96" y="156" width="68" height="0" fill="#4aa3ff" opacity=".7"/><g class="vis" data-o="Heater"><rect x="98" y="150" width="64" height="6" fill="#ff7a3d"/><path class="wave" d="M114 146q-3-5 0-10M130 146q-3-5 0-10M146 146q-3-5 0-10" stroke="#ff7a3d" stroke-width="2" fill="none" stroke-linecap="round"/></g><g class="spinf" data-o="DrumMotor" style="transform-origin:130px 124px"><ellipse cx="120" cy="140" rx="12" ry="7" fill="#e5484d"/><ellipse cx="142" cy="138" rx="10" ry="6" fill="#ffcc1a"/><ellipse cx="131" cy="146" rx="11" ry="5" fill="#2a62d6"/><rect x="112" y="108" width="12" height="7" rx="3" fill="#30c46b" transform="rotate(-30 118 111)"/></g><g class="vis" data-o="WaterValve"><g class="rain" fill="#2a8ff0"><circle cx="122" cy="96" r="1.8"/><circle cx="130" cy="100" r="1.8"/><circle cx="138" cy="96" r="1.8"/></g></g></g><g class="vis" data-ex="DoorClosed"><circle cx="130" cy="124" r="35" fill="none" stroke="#8a97a5" stroke-width="6"/><path d="M130 92a32 32 0 0 1 24 10" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/></g><g class="vis neg" data-ex="DoorClosed"><circle cx="130" cy="124" r="32" fill="#3a4250"/><g fill="#5a6474"><circle cx="118" cy="114" r="2"/><circle cx="130" cy="108" r="2"/><circle cx="142" cy="114" r="2"/><circle cx="146" cy="128" r="2"/><circle cx="114" cy="128" r="2"/></g><ellipse cx="120" cy="140" rx="12" ry="7" fill="#e5484d"/><ellipse cx="141" cy="140" rx="10" ry="6" fill="#ffcc1a"/><ellipse cx="78" cy="124" rx="14" ry="38" fill="#dfe5eb" stroke="#8a97a5" stroke-width="4"/><ellipse cx="78" cy="124" rx="9" ry="30" fill="#cfe3f1"/></g><rect x="164" y="118" width="6" height="12" rx="2" fill="#8a97a5"/><circle class="inp" data-i="DoorClosed" cx="167" cy="124" r="2.5"/><rect x="80" y="172" width="100" height="18" rx="3" fill="#e9eef2" stroke="#c3ccd5"/><circle class="ls" data-o="DoorLock" cx="167" cy="106" r="3.5" fill="#ffb020"/><circle class="ls" data-o="WaterValve" cx="30" cy="76" r="4" fill="#4aa3ff"/><circle class="ls" data-o="Heater" cx="86" cy="181" r="4" fill="#ff7a3d"/><circle class="ls" data-o="DrumMotor" cx="106" cy="181" r="6" fill="#4aa3ff"/><circle class="ls" data-o="DrainPump" cx="174" cy="181" r="4" fill="#30c46b"/>`,
};
/* Lift: go to the floor someone called from. */
MIMICS.lift = {
  name: "Lift",
  out: ["MotorUp", "MotorDown", "Doors"],
  inp: {
    CallG: "Call from G",
    Call1: "Call from floor 1",
    Call2: "Call from floor 2",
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
  /** Lift: starts at the ground floor. */
  init() {
    MIMICS.lift.pos = 0;
    liveInputs.LiftAtG = true;
    liveInputs.LiftAt1 = false;
    liveInputs.LiftAt2 = false;
  },
  /** Lift: moves the car up or down, snaps it to a floor when it stops, and updates the floor sensors. */
  sim(seconds) {
    const lift = MIMICS.lift,
      direction = (liveOutputs.MotorUp ? 1 : 0) - (liveOutputs.MotorDown ? 1 : 0);
    let position = lift.pos + direction * 0.3 * seconds;
    position = Math.max(0, Math.min(2, position));
    if (!direction) {
      const nearestFloor = Math.round(position);
      if (Math.abs(position - nearestFloor) < 0.15) position = nearestFloor;
    }
    lift.pos = position;
    for (let floor = 0; floor < 3; floor++) {
      const atFloor = Math.abs(position - floor) < 0.1;
      liveInputs[["LiftAtG", "LiftAt1", "LiftAt2"][floor]] = atFloor;
      if (atFloor && liveOutputs.Doors) liveInputs[["CallG", "Call1", "Call2"][floor]] = false;
    }
  },
  /** Lift: moves the car in the picture and shows the floor number. */
  paint() {
    const position = MIMICS.lift.pos || 0,
      car = document.querySelector("#mimic [data-car]"),
      floorDisplay = document.querySelector("#mimic [data-floor]");
    if (car) car.style.transform = "translateY(" + (-position * 55).toFixed(1) + "px)";
    if (floorDisplay)
      floorDisplay.textContent =
        (liveOutputs.MotorUp ? "▲ " : liveOutputs.MotorDown ? "▼ " : "") +
        ["G", "1", "2"][Math.round(position)];
  },
  svg: `<defs><linearGradient id="lsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#e2f4ff"/></linearGradient><clipPath id="lcc"><rect x="112" y="150" width="46" height="46"/></clipPath><g id="kid"><path d="M-2.5-3v8M2.5-3v8" stroke="#2b3a67" stroke-width="3" stroke-linecap="round"/><path d="M-4.5-11l-2 7M4.5-11l2 7" stroke="#f2c49b" stroke-width="2" stroke-linecap="round"/><rect x="-5" y="-13" width="10" height="11" rx="3" fill="#ff8a1f"/><circle cy="-17" r="4.2" fill="#f2c49b"/><path d="M-4.3-17.5a4.3 4.3 0 0 1 8.6 0q-4-2-8.6 0z" fill="#5a3a2a"/></g></defs><rect width="260" height="210" fill="url(#lsk)"/><rect x="14" y="20" width="232" height="190" fill="#e9dcc5"/><rect x="10" y="16" width="240" height="8" fill="#8a7a66"/><rect x="14" y="198" width="232" height="4" fill="#b9a585"/><rect x="14" y="143" width="232" height="4" fill="#b9a585"/><rect x="14" y="88" width="232" height="4" fill="#b9a585"/><rect x="108" y="30" width="54" height="170" fill="#4a4f57"/><path d="M135 30V200" stroke="#5c626b" stroke-width="1" stroke-dasharray="2 3"/><rect x="165" y="148" width="15" height="15" rx="3" fill="#2a62d6"/><text x="172.5" y="159" text-anchor="middle" style="font:700 11px 'Trebuchet MS',system-ui,sans-serif;fill:#fff">G</text><rect x="100" y="170" width="8" height="10" rx="2" fill="#2b3340"/><circle class="inp" data-i="LiftAtG" cx="104" cy="175" r="2.5"/><rect x="166" y="166" width="13" height="18" rx="3" fill="#c9ced6" stroke="#8a97a5"/><circle class="inp" data-i="CallG" cx="172.5" cy="175" r="3.5"/><g class="vis" data-ex="CallG"><use href="#kid" transform="translate(228 198) scale(1.6)"/></g><rect x="165" y="93" width="15" height="15" rx="3" fill="#2a62d6"/><text x="172.5" y="104" text-anchor="middle" style="font:700 11px 'Trebuchet MS',system-ui,sans-serif;fill:#fff">1</text><rect x="100" y="115" width="8" height="10" rx="2" fill="#2b3340"/><circle class="inp" data-i="LiftAt1" cx="104" cy="120" r="2.5"/><rect x="166" y="111" width="13" height="18" rx="3" fill="#c9ced6" stroke="#8a97a5"/><circle class="inp" data-i="Call1" cx="172.5" cy="120" r="3.5"/><g class="vis" data-ex="Call1"><use href="#kid" transform="translate(228 143) scale(1.6)"/></g><rect x="165" y="38" width="15" height="15" rx="3" fill="#2a62d6"/><text x="172.5" y="49" text-anchor="middle" style="font:700 11px 'Trebuchet MS',system-ui,sans-serif;fill:#fff">2</text><rect x="100" y="60" width="8" height="10" rx="2" fill="#2b3340"/><circle class="inp" data-i="LiftAt2" cx="104" cy="65" r="2.5"/><rect x="166" y="56" width="13" height="18" rx="3" fill="#c9ced6" stroke="#8a97a5"/><circle class="inp" data-i="Call2" cx="172.5" cy="65" r="3.5"/><g class="vis" data-ex="Call2"><use href="#kid" transform="translate(228 88) scale(1.6)"/></g><g data-car="1"><rect x="110" y="148" width="50" height="50" rx="2" fill="#c9ced6" stroke="#8a97a5" stroke-width="2"/><rect x="112" y="150" width="46" height="46" fill="#fff4c9"/><g clip-path="url(#lcc)"><g class="ldl" data-o="Doors"><rect x="112" y="150" width="23" height="46" fill="#9aa6b2" stroke="#7b8a99"/></g><g class="ldr" data-o="Doors"><rect x="135" y="150" width="23" height="46" fill="#9aa6b2" stroke="#7b8a99"/></g></g></g><rect x="12" y="56" width="32" height="62" rx="5" fill="#2b3340"/><text x="28" y="66" text-anchor="middle" style="font:700 6px 'Trebuchet MS',system-ui,sans-serif;fill:#cfd6de">MOTOR</text><path d="M16 81l3.5-6 3.5 6z" fill="#cfd6de"/><path d="M16 91l3.5 6 3.5-6z" fill="#cfd6de"/><path d="M15.5 111h3v-6h-3zM20.5 111h3v-6h-3z" fill="#cfd6de"/><rect x="116" y="2" width="38" height="13" rx="2" fill="#17202c"/><text class="ro" data-floor="1" x="135" y="11.5" text-anchor="middle">G</text><circle class="ls" data-o="MotorUp" cx="34" cy="80" r="5" fill="#30c46b"/><circle class="ls" data-o="MotorDown" cx="34" cy="94" r="5" fill="#ffb020"/><circle class="ls" data-o="Doors" cx="34" cy="108" r="5" fill="#4aa3ff"/>`,
};
/* Level crossing: stop the traffic safely when a train comes. */
MIMICS.rail = {
  name: "Level crossing",
  noCheck: ["SendTrain"],
  out: ["Amber", "RedLeft", "RedRight", "BarrierDown"],
  inp: { SendTrain: "Send a train", TrainSensor: "Train on the line" },
  mom: ["SendTrain"],
  latch: {},
  auto: ["TrainSensor"],
  icons: { BarrierDown: "gear" },
  lside: { RedLeft: "l", RedRight: "r", Amber: "r", BarrierDown: "r" },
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
  /** Level crossing: no train at the start. */
  init() {
    MIMICS.rail.pos = -999;
    MIMICS.rail.unsafe = false;
    liveInputs.TrainSensor = false;
  },
  /** Level crossing: moves the train along the track, sets the train sensor, and notes if it reached the road with the barrier up. */
  sim(seconds) {
    const rail = MIMICS.rail;
    if (liveInputs.SendTrain) {
      if (rail.pos <= -500) {
        rail.pos = -5;
        rail.unsafe = false;
      }
      liveInputs.SendTrain = false;
    }
    if (rail.pos > -500) {
      rail.pos += 15 * seconds;
      if (rail.pos > 430) rail.pos = -999;
    }
    const position = rail.pos;
    liveInputs.TrainSensor = position >= 12 && position <= 310;
    if (position >= 100 && position - 150 <= 160 && !liveOutputs.BarrierDown) rail.unsafe = true;
  },
  /** Level crossing: moves the train in the picture and shows the danger banner if it was unsafe. */
  paint() {
    const rail = MIMICS.rail,
      train = document.querySelector("#mimic [data-train]"),
      unsafeBanner = document.querySelector("#mimic [data-unsafe]");
    if (train)
      train.style.transform =
        "translateX(" + (rail.pos <= -500 ? -300 : rail.pos).toFixed(1) + "px)";
    if (unsafeBanner) unsafeBanner.classList.toggle("on", !!rail.unsafe);
  },
  svg: `<defs><linearGradient id="rsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#e2f4ff"/></linearGradient></defs><rect width="260" height="210" fill="url(#rsk)"/><g fill="#fff" opacity=".9"><ellipse cx="200" cy="22" rx="18" ry="6"/><ellipse cx="214" cy="17" rx="11" ry="6"/></g><path d="M0 62L40 48L80 58L130 44L180 56L220 46L260 58V70H0z" fill="#8cc97a"/><rect y="62" width="260" height="148" fill="#7cc06a"/><rect x="6" y="64" width="34" height="24" fill="#b8553f"/><polygon points="3,66 23,54 43,66" fill="#5b3a30"/><rect x="11" y="70" width="10" height="8" fill="#bfe3ff"/><rect x="25" y="70" width="10" height="8" fill="#bfe3ff"/><circle class="inp" data-i="SendTrain" cx="23" cy="83" r="3"/><rect x="100" y="62" width="60" height="148" fill="#4a4f57"/><path d="M130 66V210" stroke="#f2f2f2" stroke-width="2" stroke-dasharray="8 8"/><rect y="96" width="260" height="32" fill="#b9a585"/><rect x="2" y="98" width="6" height="28" fill="#6b4f35"/><rect x="14" y="98" width="6" height="28" fill="#6b4f35"/><rect x="26" y="98" width="6" height="28" fill="#6b4f35"/><rect x="38" y="98" width="6" height="28" fill="#6b4f35"/><rect x="50" y="98" width="6" height="28" fill="#6b4f35"/><rect x="62" y="98" width="6" height="28" fill="#6b4f35"/><rect x="74" y="98" width="6" height="28" fill="#6b4f35"/><rect x="86" y="98" width="6" height="28" fill="#6b4f35"/><rect x="170" y="98" width="6" height="28" fill="#6b4f35"/><rect x="182" y="98" width="6" height="28" fill="#6b4f35"/><rect x="194" y="98" width="6" height="28" fill="#6b4f35"/><rect x="206" y="98" width="6" height="28" fill="#6b4f35"/><rect x="218" y="98" width="6" height="28" fill="#6b4f35"/><rect x="230" y="98" width="6" height="28" fill="#6b4f35"/><rect x="242" y="98" width="6" height="28" fill="#6b4f35"/><rect x="254" y="98" width="6" height="28" fill="#6b4f35"/><rect x="100" y="96" width="60" height="32" fill="#8a8f98"/><path d="M100 96h60M100 128h60" stroke="#6b7078"/><path d="M0 104H260M0 120H260" stroke="#7b818a" stroke-width="3"/><path d="M0 103H260M0 119H260" stroke="#c9ced6" stroke-width="1"/><rect x="14" y="129" width="12" height="7" rx="2" fill="#2b3340"/><circle class="inp" data-i="TrainSensor" cx="20" cy="132.5" r="2.5"/><g><rect x="113" y="172" width="34" height="30" rx="7" fill="#2a62d6"/><rect x="117" y="176" width="26" height="8" rx="3" fill="#bfe3ff"/><rect x="117" y="193" width="26" height="5" rx="2" fill="#bfe3ff" opacity=".7"/><rect x="110" y="178" width="3" height="7" rx="1" fill="#1b2230"/><rect x="147" y="178" width="3" height="7" rx="1" fill="#1b2230"/><rect x="110" y="192" width="3" height="7" rx="1" fill="#1b2230"/><rect x="147" y="192" width="3" height="7" rx="1" fill="#1b2230"/></g><g data-train="1" style="transform:translateX(150px)"><rect x="-152" y="80" width="74" height="34" rx="4" fill="#f2ead7" stroke="#b3a88f"/><rect x="-146" y="86" width="12" height="10" rx="2" fill="#5f88b5"/><rect x="-130" y="86" width="12" height="10" rx="2" fill="#5f88b5"/><rect x="-114" y="86" width="12" height="10" rx="2" fill="#5f88b5"/><rect x="-98" y="86" width="12" height="10" rx="2" fill="#5f88b5"/><rect x="-152" y="104" width="74" height="4" fill="#2a62d6"/><rect x="-80" y="96" width="6" height="6" fill="#555"/><path d="M-74 80h58q14 0 16 14v20h-74z" fill="#e5484d" stroke="#a83236"/><rect x="-22" y="85" width="14" height="12" rx="2" fill="#bfe3ff"/><rect x="-68" y="86" width="12" height="10" rx="2" fill="#bfe3ff"/><rect x="-74" y="104" width="74" height="4" fill="#ffcc1a"/><circle cx="-2" cy="108" r="2" fill="#fff3b0"/><circle cx="-140" cy="116" r="4" fill="#2b2b2b"/><circle cx="-92" cy="116" r="4" fill="#2b2b2b"/><circle cx="-62" cy="116" r="4" fill="#2b2b2b"/><circle cx="-14" cy="116" r="4" fill="#2b2b2b"/></g><rect x="162" y="140" width="9" height="36" rx="2" fill="#5b6470"/><g class="rbar" data-o="BarrierDown"><rect x="96" y="147" width="72" height="6" rx="3" fill="#fff" stroke="#9aa0a8" stroke-width=".8"/><rect x="102" y="147" width="8" height="6" fill="#e5484d"/><rect x="118" y="147" width="8" height="6" fill="#e5484d"/><rect x="134" y="147" width="8" height="6" fill="#e5484d"/><rect x="150" y="147" width="8" height="6" fill="#e5484d"/></g><circle cx="166.5" cy="150" r="3" fill="#2b3340"/><rect x="196" y="140" width="4" height="56" fill="#5b6470"/><rect x="180" y="132" width="36" height="34" rx="5" fill="#1b2230"/><path d="M186 166l12 8 12-8" stroke="#fff" stroke-width="3" fill="none"/><path d="M186 174l12 -8 12 8" stroke="#e5484d" stroke-width="2" fill="none" opacity=".0"/><g class="uns" data-unsafe="1"><rect x="62" y="6" width="136" height="24" rx="12" fill="#e5484d"/><text x="130" y="23" text-anchor="middle" style="font:800 13px 'Trebuchet MS',system-ui,sans-serif;fill:#fff;letter-spacing:1px">⚠ UNSAFE!</text></g><circle class="ls" data-o="RedLeft" cx="189" cy="142" r="5" fill="#ff3b30"/><circle class="ls" data-o="RedRight" cx="207" cy="142" r="5" fill="#ff3b30"/><circle class="ls" data-o="Amber" cx="198" cy="157" r="4.5" fill="#ffb020"/><circle class="ls" data-o="BarrierDown" cx="176" cy="196" r="5.5" fill="#4aa3ff"/>`,
};
/* An empty mimic, used behind GCSE mode. */
MIMICS.blank = {
  name: "Blank mimic",
  out: [],
  inp: {},
  mom: [],
  latch: {},
  n: ["s start @0,0", "e end @0,1"],
  e: ["s>e"],
  svg: `<rect width="260" height="210" fill="#e3e9f0"/>`,
};
