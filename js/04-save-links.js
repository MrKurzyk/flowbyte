/* FlowByte: Save links: compress the flowchart into a link and load it back, plus migrating old names. */

/* python */
/* save link */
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
function loadFromLink(hash, fromAddressBar) {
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
        }
      })
      .catch(() => setStatus("That link couldn’t be opened."));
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
    flow = { m: MIMICS[decoded.m] ? decoded.m : "cross", n: decoded.n, e: decoded.e };
    /* The mimic itself always comes from the app, never from the link. */
    flow.mm = mimicModel(flow.m);
    flow.cs = decoded.cs && typeof decoded.cs == "object" ? decoded.cs : {};
    flow.act = decoded.act || "Main";
    flow.vars = Array.isArray(decoded.vars) ? decoded.vars : [];
    try {
      migrateOldNames(flow);
    } catch {}
    delete flow.cs[flow.act];
    flow.n.forEach((node) => {
      node.x = Math.round(node.x / 10) * 10;
      node.y = Math.round(node.y / 10) * 10;
      if (node.t == "out" && !node.o) node.o = [{ a: node.a, v: node.v }];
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
