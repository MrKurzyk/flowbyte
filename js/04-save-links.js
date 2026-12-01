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
/** The save object as plain (uncompressed) base64 text: the old link format. */
const encodeSave = () =>
  btoa(unescape(encodeURIComponent(JSON.stringify(saveObject()))))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
/* short links: deflate the JSON (old uncompressed links still open) */
const zipCache = {};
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
  if (zipCache[hash]) return zipCache[hash];
  if (hash[0] == "z") throw Error("compressed");
  hash = hash.replace(/-/g, "+").replace(/_/g, "/");
  while (hash.length % 4) hash += "=";
  return JSON.parse(decodeURIComponent(escape(atob(hash))));
}
const NAME_MIGRATIONS = {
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
/** Updates flowcharts saved with old input and output names (from earlier versions) to the current names. */
function migrateOldNames(saved) {
  const renames = NAME_MIGRATIONS[saved.m];
  if (!renames) return;
  /** The new name for an old input or output name. */
  const renameOne = (oldName) => renames[oldName] || oldName,
    renamePattern = new RegExp("\\b(" + Object.keys(renames).join("|") + ")\\b", "g"),
    model = saved.mm;
  if (!model.lamps.some((lamp) => renames[lamp.o]) && !model.inps.some((input) => renames[input.k]))
    return;
  model.lamps.forEach((lamp) => (lamp.o = renameOne(lamp.o)));
  model.inps.forEach((input) => (input.k = renameOne(input.k)));
  model.latch = Object.fromEntries(
    Object.entries(model.latch).map(([output, input]) => [renameOne(output), renameOne(input)]),
  );
  [saved, ...Object.values(saved.cs || {})].forEach((chart) =>
    (chart.n || []).forEach((node) => {
      if (node.t == "out" && node.o)
        node.o.forEach((setting) => (setting.a = renameOne(setting.a)));
      if (node.t == "dec") {
        if (node.i) node.i = renameOne(node.i);
        if (node.cv) node.cv = renameOne(node.cv);
        if (node.q) node.q = node.q.replace(renamePattern, (word) => renames[word]);
      }
    }),
  );
  const fresh = mimicModel(saved.m);
  fresh.lamps.forEach((lamp) => {
    if (!model.lamps.some((existing) => existing.o == lamp.o)) model.lamps.push({ ...lamp });
  });
  fresh.inps.forEach((input) => {
    if (!model.inps.some((existing) => existing.k == input.k)) model.inps.push({ ...input });
  });
  Object.assign(model.latch, fresh.latch);
}
/** Opens a flowchart from a save link (or a teacher task link). Returns true if it worked. */
function loadFromLink(hash, fromAddressBar) {
  if (hash[0] == "z" && !zipCache[hash]) {
    if (!window.DecompressionStream) {
      setStatus("This browser is too old to open that link.");
      return false;
    }
    decompressSave(hash)
      .then((data) => {
        zipCache[hash] = data;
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
    flow.mm = cleanMimicModel(decoded.mm, flow.m);
    flow.cs = decoded.cs && typeof decoded.cs == "object" ? decoded.cs : {};
    flow.act = decoded.act || "Main";
    flow.vars = Array.isArray(decoded.vars) ? decoded.vars : [];
    try {
      migrateOldNames(flow);
    } catch (error) {}
    delete flow.cs[flow.act];
    if (
      flow.m == "light" &&
      !(flow.mm.ver >= 3) &&
      !flow.mm.lamps.some((lamp) => lamp.o == "Foghorn")
    ) {
      flow.mm.lamps.forEach((lamp) => {
        if (lamp.o == "Motor") lamp.o = "Foghorn";
      });
      [flow, ...Object.values(flow.cs)].forEach((chart) =>
        chart.n.forEach((node) => {
          if (node.t == "out" && node.o)
            node.o.forEach((setting) => {
              if (setting.a == "Motor") setting.a = "Foghorn";
            });
        }),
      );
    }
    if (!(flow.mm.ver >= 3) && flow.m != "blank") {
      const fresh = mimicModel(flow.m);
      flow.mm.lamps.forEach((lamp) => {
        const freshLamp = fresh.lamps.find((candidate) => candidate.o == lamp.o);
        if (freshLamp)
          Object.assign(lamp, {
            x: freshLamp.x,
            y: freshLamp.y,
            r: freshLamp.r,
            ic: freshLamp.ic,
            sd: freshLamp.sd,
          });
      });
      fresh.lamps.forEach((freshLamp) => {
        if (!flow.mm.lamps.some((existing) => existing.o == freshLamp.o))
          flow.mm.lamps.push({ ...freshLamp });
      });
      flow.mm.inps.forEach((input) => {
        const freshInput = fresh.inps.find((candidate) => candidate.k == input.k);
        if (freshInput)
          Object.assign(input, {
            x: freshInput.x,
            y: freshInput.y,
            r: freshInput.r,
            bg: freshInput.bg,
          });
      });
      flow.mm.ver = 3;
    }
    flow.mm.lamps.forEach((lamp) => {
      if (lamp.ic == null) lamp.ic = "";
    });
    flow.mm.inps.forEach((input) => {
      if (input.x == null) {
        const freshInput = mimicModel(flow.m).inps.find((candidate) => candidate.k == input.k);
        if (freshInput)
          Object.assign(input, {
            x: freshInput.x,
            y: freshInput.y,
            r: freshInput.r,
            bg: freshInput.bg,
          });
      }
    });
    flow.n.forEach((node) => {
      node.x = Math.round(node.x / 10) * 10;
      node.y = Math.round(node.y / 10) * 10;
      if (node.t == "out" && !node.o) node.o = [{ a: node.a, v: node.v }];
    });
    $("#mm").value = flow.m;
    reset();
    if (decoded.task && !fromAddressBar) taskApply(decoded.task);
    return true;
  } catch (oldLinkError) {
    setStatus("That link couldn’t be opened.");
    return false;
  }
}
/** Starts a fresh flowchart for the current mimic. */
function reset() {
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
  selectedLamp = null;
  selectedIds = new Set();
  selectBox = null;
  pendingArrow = null;
  setUpMimic();
  varValues = {};
  renderVariables();
  draw();
  showInspector();
  tabs();
}
$("#save").onclick = async () => {
  const code = await compressSave(saveObject());
  dirty = false;
  try {
    history.replaceState(null, "", "#" + code);
  } catch (clipboardError) {
    try {
      location.hash = code;
    } catch (promptError) {}
  }
  const pageUrl = location.href.split("#")[0];
  $("#lk").value = pageUrl + "#" + code;
  $("#sv").hidden = false;
  $("#lk").select();
};
$("#cp").onclick = () =>
  navigator.clipboard.writeText($("#lk").value).then(
    () => setStatus("Link copied. Anyone with it can open your flowchart."),
    () => {
      $("#lk").select();
      setStatus("Press Ctrl+C (or Cmd+C) to copy the link.");
    },
  );
$("#lb").onclick = () => {
  const text = $("#ld").value.trim(),
    hashAt = text.indexOf("#"),
    code = hashAt >= 0 ? text.slice(hashAt + 1) : text;
  if (code && loadFromLink(code)) {
    setStatus("Flowchart opened.");
    $("#sv").hidden = true;
  }
};
addEventListener("hashchange", () => {
  const hash = location.hash.slice(1);
  if (hash.length > 20) loadFromLink(hash);
});

addEventListener("pointercancel", () => {
  touchPan = null;
  if (selectBox || blockDrag) {
    selectBox = null;
    blockDrag = null;
    draw();
  }
});
