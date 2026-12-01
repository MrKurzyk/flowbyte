/* FlowByte: Save links: compress the flowchart into a link and load it back, plus migrating old names. */

/* python */
/* save link */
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
const encodeSave = () =>
  btoa(unescape(encodeURIComponent(JSON.stringify(saveObject()))))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
/* short links: deflate the JSON (old uncompressed links still open) */
const zipCache = {};
async function compressSave(o) {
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
async function decompressSave(h) {
  let t = h.slice(1).replace(/-/g, "+").replace(/_/g, "/");
  while (t.length % 4) t += "=";
  const bin = atob(t),
    b = Uint8Array.from(bin, (c) => c.charCodeAt(0)),
    st_ = new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return JSON.parse(await new Response(st_).text());
}
function decodeSave(h) {
  if (zipCache[h]) return zipCache[h];
  if (h[0] == "z") throw Error("compressed");
  h = h.replace(/-/g, "+").replace(/_/g, "/");
  while (h.length % 4) h += "=";
  return JSON.parse(decodeURIComponent(escape(atob(h))));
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
function migNames(S) {
  const mp = NAME_MIGRATIONS[S.m];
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
  const f = mimicModel(S.m);
  f.lamps.forEach((q) => {
    if (!m.lamps.some((z) => z.o == q.o)) m.lamps.push({ ...q });
  });
  f.inps.forEach((q) => {
    if (!m.inps.some((z) => z.k == q.k)) m.inps.push({ ...q });
  });
  Object.assign(m.latch, f.latch);
}
function loadFromLink(h, auto) {
  if (h[0] == "z" && !zipCache[h]) {
    if (!window.DecompressionStream) {
      setStatus("This browser is too old to open that link.");
      return false;
    }
    decompressSave(h)
      .then((o) => {
        zipCache[h] = o;
        if (loadFromLink(h, auto)) {
          document.body.classList.remove("home");
          histReset();
          setStatus(o && o.task ? $("#st").textContent : "Flowchart opened.");
        }
      })
      .catch(() => setStatus("That link couldn’t be opened."));
    return true;
  }
  try {
    const o = decodeSave(h);
    if (o && o.md == "g" && Array.isArray(o.n)) {
      loadGcseFlow(o);
      return true;
    }
    if (isGcse) setMode(false);
    if (!o || !Array.isArray(o.n) || !Array.isArray(o.e)) throw 0;
    flow = { m: MIMICS[o.m] ? o.m : "cross", n: o.n, e: o.e };
    flow.mm = cleanMM(o.mm, flow.m);
    flow.cs = o.cs && typeof o.cs == "object" ? o.cs : {};
    flow.act = o.act || "Main";
    flow.vars = Array.isArray(o.vars) ? o.vars : [];
    try {
      migNames(flow);
    } catch (e) {}
    delete flow.cs[flow.act];
    if (flow.m == "light" && !(flow.mm.ver >= 3) && !flow.mm.lamps.some((l) => l.o == "Foghorn")) {
      flow.mm.lamps.forEach((l) => {
        if (l.o == "Motor") l.o = "Foghorn";
      });
      [flow, ...Object.values(flow.cs)].forEach((C) =>
        C.n.forEach((n) => {
          if (n.t == "out" && n.o)
            n.o.forEach((x) => {
              if (x.a == "Motor") x.a = "Foghorn";
            });
        }),
      );
    }
    if (!(flow.mm.ver >= 3) && flow.m != "blank") {
      const f = mimicModel(flow.m);
      flow.mm.lamps.forEach((l) => {
        const q = f.lamps.find((z) => z.o == l.o);
        if (q) Object.assign(l, { x: q.x, y: q.y, r: q.r, ic: q.ic, sd: q.sd });
      });
      f.lamps.forEach((q) => {
        if (!flow.mm.lamps.some((z) => z.o == q.o)) flow.mm.lamps.push({ ...q });
      });
      flow.mm.inps.forEach((i) => {
        const q = f.inps.find((z) => z.k == i.k);
        if (q) Object.assign(i, { x: q.x, y: q.y, r: q.r, bg: q.bg });
      });
      flow.mm.ver = 3;
    }
    flow.mm.lamps.forEach((l) => {
      if (l.ic == null) l.ic = "";
    });
    flow.mm.inps.forEach((i) => {
      if (i.x == null) {
        const b = mimicModel(flow.m).inps.find((q) => q.k == i.k);
        if (b) Object.assign(i, { x: b.x, y: b.y, r: b.r, bg: b.bg });
      }
    });
    flow.n.forEach((n) => {
      n.x = Math.round(n.x / 10) * 10;
      n.y = Math.round(n.y / 10) * 10;
      if (n.t == "out" && !n.o) n.o = [{ a: n.a, v: n.v }];
    });
    $("#mm").value = flow.m;
    reset();
    if (o.task && !auto) taskApply(o.task);
    return true;
  } catch (e) {
    setStatus("That link couldn’t be opened.");
    return false;
  }
}
function reset() {
  $("#chk").hidden = true;
  checkBadIds = new Set();
  mergeCharts(flow);
  setTimeout(histReset, 0);
  halt();
  liveOutputs = {};
  liveInputs = {};
  selectedId = null;
  selectedLamp = null;
  selectedIds = new Set();
  selectBox = null;
  pendingArrow = null;
  mimicSetup();
  varValues = {};
  varsUI();
  draw();
  showInspector();
  tabs();
}
$("#save").onclick = async () => {
  const c = await compressSave(saveObject());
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
    () => setStatus("Link copied. Anyone with it can open your flowchart."),
    () => {
      $("#lk").select();
      setStatus("Press Ctrl+C (or Cmd+C) to copy the link.");
    },
  );
$("#lb").onclick = () => {
  const v = $("#ld").value.trim(),
    i = v.indexOf("#"),
    c = i >= 0 ? v.slice(i + 1) : v;
  if (c && loadFromLink(c)) {
    setStatus("Flowchart opened.");
    $("#sv").hidden = true;
  }
};
addEventListener("hashchange", () => {
  const h = location.hash.slice(1);
  if (h.length > 20) loadFromLink(h);
});

addEventListener("pointercancel", () => {
  touchPan = null;
  if (selectBox || blockDrag) {
    selectBox = null;
    blockDrag = null;
    draw();
  }
});
