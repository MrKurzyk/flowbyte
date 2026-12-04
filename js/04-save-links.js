/* FlowByte: Save links: compress the flowchart into a link and load it back, plus migrating old names. */

/* ---- save links ---- */
/** The object that goes into a save link: the mimic and flowchart in KS3, or the code and charts in GCSE. */
const saveObject = () =>
  isGcse
    ? {
        md: "g",
        n: flow.n,
        e: flow.e,
        act: flow.act,
        cs: flow.cs,
        code: $("#code").value,
        ...(Object.keys(FILES).length ? { files: FILES } : {}),
      }
    : { m: flow.m, n: flow.n, e: flow.e, act: flow.act, cs: flow.cs, vars: flow.vars };
/* short links: deflate the JSON (old uncompressed links still open) */
const decompressedLinks = {};
/** Compresses the save object into a short link code (starting with "z"). */
async function compressSave(data) {
  const json = JSON.stringify(data);
  if (!window.CompressionStream)
    return btoa(unescape(encodeURIComponent(json)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  const stream = new Blob([json]).stream().pipeThrough(new CompressionStream("deflate-raw")),
    bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  let bin = "";
  for (let index = 0; index < bytes.length; index += 8192)
    bin += String.fromCharCode.apply(null, bytes.subarray(index, index + 8192));
  return "z" + btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
/** Turns a compressed link code back into the save object. */
async function decompressSave(hash) {
  let base64 = hash.slice(1).replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4) base64 += "=";
  const binary = atob(base64),
    bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0)),
    stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return JSON.parse(await new Response(stream).text());
}
/** Turns an old uncompressed link code back into the save object. */
function decodeSave(hash) {
  if (decompressedLinks[hash]) return decompressedLinks[hash];
  if (hash[0] == "z") throw Error("compressed");
  hash = hash.replace(/-/g, "+").replace(/_/g, "/");
  while (hash.length % 4) hash += "=";
  return JSON.parse(decodeURIComponent(escape(atob(hash))));
}
/** Old input and output names from earlier versions of each mimic, and their current names. */
const NAME_MIGRATIONS = {
  cross: {
    CarRed: "RedLight",
    CarAmber: "AmberLight",
    CarGreen: "GreenLight",
    PedRed: "RedMan",
    PedGreen: "GreenMan",
    Button: "CrossButton",
  },
  light: { Night: "NightSensor", Motor: "Foghorn" },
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
/* ---- checking a flowchart that came from a link ----
   A link can be edited by hand, so everything in it is checked before it is used. */
/** A block id with only safe characters (letters, digits, _, - and the ~ used for subprograms). */
const safeId = (id) =>
  String(id ?? "")
    .replace(/[^\w~-]/g, "_")
    .slice(0, 60);
/** A name (input, output, variable or subprogram) with only letters, digits and _. */
const safeName = (name, maxLength = 40) =>
  String(name ?? "")
    .replace(/\W/g, "")
    .slice(0, maxLength);
const KS3_BLOCK_TYPES = new Set(["start", "end", "out", "wait", "dec", "sub"]);
/** Keeps only valid arrows: known ports, and both ends on blocks that exist. */
function cleanEdges(edges, blocks) {
  const ids = new Set(blocks.map((block) => block.id));
  return (Array.isArray(edges) ? edges : [])
    .filter((edge) => edge && typeof edge == "object" && ["next", "yes", "no"].includes(edge.p))
    .map((edge) => ({ f: safeId(edge.f), p: edge.p, t: safeId(edge.t) }))
    .filter((edge) => ids.has(edge.f) && ids.has(edge.t))
    .slice(0, 2000);
}
/** Checks one KS3 chart from a link and keeps only valid blocks, settings and arrows. */
function cleanKs3Chart(saved) {
  const seen = new Set(),
    blocks = [];
  for (const node of Array.isArray(saved && saved.n) ? saved.n : []) {
    if (!node || typeof node != "object" || !KS3_BLOCK_TYPES.has(node.t)) continue;
    let id = safeId(node.id) || "b" + blocks.length;
    while (seen.has(id)) id += "_";
    seen.add(id);
    const block = {
      id,
      t: node.t,
      x: Math.min(20000, Math.max(0, safeNumber(node.x, 60))),
      y: Math.min(20000, Math.max(0, safeNumber(node.y, 40))),
    };
    if (node.t == "start" && node.nm) block.nm = safeName(node.nm, 30);
    if (node.t == "out") {
      const settings = Array.isArray(node.o) ? node.o : node.a ? [{ a: node.a, v: node.v }] : [];
      block.o = settings
        .filter((setting) => setting && typeof setting == "object")
        .slice(0, 20)
        .map((setting) => ({ a: safeName(setting.a), v: !!setting.v }));
    }
    if (node.t == "wait") {
      block.s = Math.min(3600, Math.max(0, safeNumber(node.s, 1)));
      if (Array.isArray(node.calc))
        block.calc = node.calc
          .filter((calc) => calc && typeof calc == "object")
          .slice(0, 10)
          .map((calc) => ({ v: safeName(calc.v), x: String(calc.x ?? "").slice(0, 200) }));
    }
    if (node.t == "dec") {
      if (node.m == "k") {
        block.m = "k";
        block.cv = safeName(node.cv);
        block.co = Object.hasOwn(COMPARE_OPS, node.co) ? node.co : "<";
        block.cx = safeNumber(node.cx, 0);
      } else if (node.m == "c") {
        block.m = "c";
        block.q = String(node.q ?? "").slice(0, 200);
      } else block.i = safeName(node.i);
      if (node.off) block.off = true;
      if (node.fl) block.fl = true;
    }
    if (node.t == "sub") block.c = safeName(node.c, 30);
    blocks.push(block);
    if (blocks.length >= 800) break;
  }
  return { n: blocks, e: cleanEdges(saved && saved.e, blocks) };
}
/** Updates flowcharts saved with old input and output names (from earlier versions) to the current names. */
function migrateOldNames(saved) {
  const renames = NAME_MIGRATIONS[saved.m],
    currentNames = new Set([...MIMICS[saved.m].out, ...Object.keys(MIMICS[saved.m].inp)]);
  if (!renames) return;
  /** The new name for an old input or output name. */
  const renameOne = (oldName) =>
      currentNames.has(oldName) ? oldName : renames[oldName] || oldName,
    renamePattern = new RegExp("\\b(" + Object.keys(renames).join("|") + ")\\b", "g");
  [saved, ...Object.values(saved.cs || {})].forEach((chart) =>
    (chart.n || []).forEach((node) => {
      if (node.t == "out" && node.o)
        node.o.forEach((setting) => (setting.a = renameOne(setting.a)));
      if (node.t == "dec") {
        if (node.i) node.i = renameOne(node.i);
        if (node.cv) node.cv = renameOne(node.cv);
        if (node.q) node.q = node.q.replace(renamePattern, renameOne);
      }
    }),
  );
}
/** Opens a flowchart from a save link (or a teacher task link). Returns true if it worked. */
function loadFromLink(hash, fromAddressBar, onFail) {
  if (hash[0] == "z" && !decompressedLinks[hash]) {
    if (!window.DecompressionStream) {
      setStatus("This browser is too old to open that link.");
      return false;
    }
    decompressSave(hash)
      .then((data) => {
        decompressedLinks[hash] = data;
        if (loadFromLink(hash, fromAddressBar)) {
          document.body.classList.remove("home");
          resetHistory();
          setStatus(data && data.task ? $("#st").textContent : "Flowchart opened.");
        } else if (onFail) onFail();
      })
      .catch(() => {
        setStatus("That link couldn’t be opened.");
        if (onFail) onFail();
      });
    return true;
  }
  try {
    const decoded = decodeSave(hash);
    if (decoded && decoded.md == "g" && Array.isArray(decoded.n)) {
      loadGcseFlow(decoded);
      return true;
    }
    if (isGcse) setMode(false);
    if (!decoded || !Array.isArray(decoded.n) || !Array.isArray(decoded.e)) throw 0;
    const mainChart = cleanKs3Chart(decoded);
    flow = {
      m: Object.hasOwn(MIMICS, decoded.m) ? decoded.m : "cross",
      n: mainChart.n,
      e: mainChart.e,
    };
    /* The mimic itself always comes from the app, never from the link. */
    flow.mm = mimicModel(flow.m);
    flow.cs = {};
    if (decoded.cs && typeof decoded.cs == "object")
      for (const chartName of Object.keys(decoded.cs).slice(0, 30)) {
        const cleanName = safeName(chartName, 30);
        if (cleanName) flow.cs[cleanName] = cleanKs3Chart(decoded.cs[chartName]);
      }
    flow.act = safeName(decoded.act || "Main", 30) || "Main";
    flow.vars = (Array.isArray(decoded.vars) ? decoded.vars : [])
      .filter((variable) => variable && safeName(variable.k))
      .slice(0, 30)
      .map((variable) => ({ k: safeName(variable.k), v: safeNumber(variable.v, 0) }));
    try {
      migrateOldNames(flow);
    } catch {}
    delete flow.cs[flow.act];
    flow.n.forEach((node) => {
      node.x = Math.round(node.x / 10) * 10;
      node.y = Math.round(node.y / 10) * 10;
    });
    $("#mm").value = flow.m;
    resetFlowchart();
    if (decoded.task && !fromAddressBar) taskApply(decoded.task);
    return true;
  } catch {
    setStatus("That link couldn’t be opened.");
    return false;
  }
}
/** Starts a fresh flowchart for the current mimic. */
function resetFlowchart() {
  $("#chk").hidden = true;
  checkBadIds = new Set();
  mistakeIds = new Set();
  failedKey = "";
  mergeCharts(flow);
  setTimeout(resetHistory, 0);
  stopRun();
  liveOutputs = {};
  liveInputs = {};
  selectedId = null;
  selectedIds = new Set();
  selectBox = null;
  pendingArrow = null;
  setUpMimic();
  varValues = {};
  renderVariables();
  draw();
  showInspector();
}
/* Save link button: puts the flowchart into a link and shows it ready to copy. */
$("#save").onclick = async () => {
  const code = await compressSave(saveObject());
  dirty = false;
  try {
    history.replaceState(null, "", "#" + code);
  } catch {
    try {
      location.hash = code;
    } catch {}
  }
  const pageUrl = location.href.split("#")[0];
  $("#lk").value = pageUrl + "#" + code;
  $("#sv").hidden = false;
  $("#lk").select();
};
/* Copy button next to the save link. */
$("#cp").onclick = () =>
  navigator.clipboard.writeText($("#lk").value).then(
    () => setStatus("Link copied. Anyone with it can open your flowchart."),
    () => {
      $("#lk").select();
      setStatus("Press Ctrl+C (or Cmd+C) to copy the link.");
    },
  );
/* ✕ closes the link bar. */
$("#svx").onclick = () => ($("#sv").hidden = true);
/* Open button: opens a flowchart from a pasted link. */
$("#lb").onclick = () => {
  const text = $("#ld").value.trim(),
    hashAt = text.indexOf("#"),
    code = hashAt >= 0 ? text.slice(hashAt + 1) : text;
  if (code && loadFromLink(code)) {
    setStatus("Flowchart opened.");
    $("#sv").hidden = true;
  }
};
/* Opening a save link in a tab that is already open. */
addEventListener("hashchange", () => {
  const hash = location.hash.slice(1);
  if (hash.length > 20) loadFromLink(hash);
});

/* If the browser cancels a pointer (for example a touch turns into a scroll), stop any drag. */
addEventListener("pointercancel", () => {
  touchPan = null;
  if (selectBox || blockDrag) {
    selectBox = null;
    blockDrag = null;
    draw();
  }
});
