/* FlowByte: Check my flowchart: structure checks, a quick test run, safety rules and GCSE runtime errors. */

/* ---- Check my flowchart ---- */
/* ---- Check: a quick test run that presses every button, to find logic mistakes ---- */
const SAFETY_RULES = {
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
  if (isGcse || !flow.mm || !flow.n.some((n) => n.t != "start")) return;
  const ins = flow.mm.inps.filter((i) => !i.auto),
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
  const dur = Math.max((MIMICS[flow.m] && MIMICS[flow.m].testDur) || 40, t + 24),
    R = virtualRun(ev_, dur),
    TT = `a ${dur}-second test run`;
  if (R.err) {
    add("err", null, "In " + TT + ", your flowchart stopped: " + R.err);
    return;
  }
  const used = new Set();
  flow.n.forEach((n) => {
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
      const nd = flow.n.find((n) => n.t == "out" && (n.o || []).some((x) => x.a == k && !x.v));
      add(
        "warn",
        nd && nd.id,
        `In ${TT}, ${k} came ON after ${Math.round(R.tr[f].t)} s and never went OFF again.` +
          (nd ? " The block that switches it OFF is never reached." : ""),
      );
    }
  });
  (SAFETY_RULES[flow.m] || []).forEach(([f, m, lvl, minDur]) => {
    if (!m) return;
    let d = 0;
    for (let j = 0; j < R.tr.length - 1; j++) if (f(R.tr[j])) d += R.tr[j + 1].t - R.tr[j].t;
    const hit = R.tr.find(f);
    if (hit && d >= (minDur || 0.01))
      add(lvl, null, `In ${TT}: ${m} (first at ${Math.round(hit.t)} s)`);
  });
  const same = (a, b) => Object.keys({ ...a.o, ...b.o }).every((k) => !!a.o[k] == !!b.o[k]);
  ins.forEach((i) => {
    if ((MIMICS[flow.m].noCheck || []).includes(i.k)) return;
    if (!used.has(i.k) && flow.n.some((n) => n.t == "dec"))
      add(
        "tip",
        null,
        `Your flowchart never checks ${i.k}. If the mimic should react to “${i.l}”, add a Decision for it.`,
      );
  });
  if (R.ended && flow.mm.inps.length && !flow.n.some((n) => n.t == "dec") && R.tr.length)
    add(
      "tip",
      null,
      "Your flowchart doesn’t react to any inputs. Control systems usually keep checking their sensors in a loop.",
    );
}

var checkBadIds = new Set(),
  checkKey = "";
function checkIssues() {
  const I = [],
    add = (l, id, m) => I.push({ l, id, m }),
    charts = chartList(),
    q = (n) =>
      "“" +
      ((isGcse ? gcseBlockLines(n).join(" ") : label(n)) || "this block")
        .replace(/\s+/g, " ")
        .slice(0, 40) +
      "”";
  const isEnd = (n) => n.t == "end" || (n.t == "gT" && n.e),
    isDec = (n) => n.t == "dec" || n.t == "gD",
    has = (id, p) => flow.e.some((e) => e.f == id && e.p == p && nodeById(e.t));
  if (!charts.some((c) => c.name == "Main"))
    add(
      "err",
      null,
      isGcse
        ? "There’s no Start block for the main program."
        : "Add a Start block so the flowchart knows where to begin.",
    );
  const reach = new Set();
  charts.forEach((c) => connectedBlocks(c.st.id).forEach((n) => reach.add(n.id)));
  flow.n.forEach((n) => {
    if (!reach.has(n.id) && !isGcse)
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
          tokenizeExpr(n.q);
        } catch (e) {
          add("err", n.id, "The condition in " + q(n) + " can’t be read: " + e.message);
        }
    }
    if (n.t == "out" && !(n.o || []).length)
      add("warn", n.id, "This Output block doesn’t switch anything.");
    if (n.t == "sub" && !charts.some((c) => c.name == n.c))
      add("err", n.id, "There’s no subprogram called “" + (n.c || "?") + "”.");
    if (isGcse && /^g(P|IO|D)$/.test(n.t) && !String(n.tx || "").trim())
      add("err", n.id, "This block is empty.");
  });
  if (!isGcse) {
    /* loops that switch outputs but never wait */
    const ids = flow.n.map((n) => n.id),
      adj = new Map(
        ids.map((i) => [i, flow.e.filter((e) => e.f == i && nodeById(e.t)).map((e) => e.t)]),
      );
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
      const ns = c.map(nodeById);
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
    flow.n.forEach((n) => {
      if (n.t == "out") (n.o || []).forEach((x) => (x.v ? onS : offS).add(x.a));
    });
    [...onS]
      .filter((k) => !offS.has(k))
      .forEach((k) =>
        add(
          "tip",
          (flow.n.find((n) => n.t == "out" && n.o.some((x) => x.a == k && x.v)) || {}).id,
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
  const sENV = pyEnv,
    sTR = traceTable,
    sG = gcseRun,
    sF = FILES;
  FILES = JSON.parse(JSON.stringify(sF || {}));
  traceTable = { cols: [], rows: [] };
  try {
    makePyEnv(allCharts(), "chart");
    pyEnv.out = () => {};
    gcseRun = { ln: 0 };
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
          const w = pyEnv.where;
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
      const w = pyEnv.where,
        t = e instanceof PyError ? e.t : "Error",
        nm = ERROR_NAMES[t] || t;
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
              gcseBlockLines(w.n).join(" ").slice(0, 50) +
              "”" +
              (w.ch != "Main" ? " of " + w.ch : "")
            : "") +
          ": " +
          e.message,
      );
    }
  } finally {
    pyEnv = sENV;
    traceTable = sTR;
    gcseRun = sG;
    FILES = sF;
  }
}
function showCheck() {
  $("#chksk").textContent = isGcse
    ? "Finds anything that would stop your flowchart running, then does a quick test run."
    : "Looks at your blocks, then does a quick test run that presses every button.";
  const I = checkIssues(),
    ic = { err: "⛔", warn: "⚠️", tip: "💡" };
  checkBadIds = new Set(I.filter((i) => i.id && i.l != "tip").map((i) => i.id));
  $("#chkl").innerHTML = I.length
    ? I.map(
        (i) =>
          `<li class="${i.l}"${i.id ? ` data-id="${escapeHtml(i.id)}"` : ""}><i aria-hidden="true">${ic[i.l]}</i><span>${escapeHtml(i.m)}${i.id ? "<small>Show me</small>" : ""}</span></li>`,
      ).join("")
    : `<li class="ok"><i aria-hidden="true">✅</i><span>${isGcse ? "No errors found. Logic is up to you: run it and check the output." : "No problems found. Press Run to test it with the mimic."}</span></li>`;
  $("#chk").hidden = false;
  draw();
  $("#chkl")
    .querySelectorAll("[data-id]")
    .forEach(
      (li) =>
        (li.onclick = () => {
          const n = nodeById(li.dataset.id);
          if (!n) return;
          selectedId = n.id;
          selectedIds = new Set([n.id]);
          draw();
          showInspector();
          const cv = $("#cv");
          cv.scrollTo({
            left: Math.max(0, n.x * zoom - 120),
            top: Math.max(0, n.y * zoom - 120),
            behavior: "smooth",
          });
        }),
    );
  setStatus(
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
  checkBadIds = new Set();
  draw();
}
$("#chkb").onclick = () => ($("#chk").hidden ? showCheck() : hideCheck());
$("#chkx").onclick = hideCheck;
