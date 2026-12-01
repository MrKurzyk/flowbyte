/* FlowByte: Save links: compress the flowchart into a link and load it back, plus migrating old names. */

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
