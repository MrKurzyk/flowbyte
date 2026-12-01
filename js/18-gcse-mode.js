/* FlowByte: GCSE mode: switching modes, the code editor and its resize handle, loading and saving. */

/* ---- mode switching, editor, saving ---- */
const blankGcseFlow = () => ({
  m: "blank",
  act: "Main",
  cs: {},
  vars: [],
  mm: mimicModel("blank"),
  n: [{ id: "s", t: "gT", tx: "Start", x: 30, y: 40 }],
  e: [],
  g: 1,
});
function setMode(g) {
  if (g == isGcse) return;
  if (typeof pracClose == "function" && practiceIndex >= 0) pracClose();
  $("#chk").hidden = true;
  checkBadIds = new Set();
  halt();
  gcseStop();
  if (isGcse) gcseFlow = flow;
  else ks3Flow = flow;
  isGcse = g;
  document.body.classList.toggle("gcse", g);
  [
    ["#mk3", !g],
    ["#mgc", g],
  ].forEach(([q, on]) => {
    $(q).classList.toggle("on", on);
    $(q).setAttribute("aria-pressed", on);
  });
  flow = g ? gcseFlow || (gcseFlow = blankGcseFlow()) : ks3Flow || buildExample("cross");
  blockWidth = g ? 180 : 140;
  colSpacing = g ? 220 : 180;
  routeCache.k = "";
  selectedId = null;
  selectedIds = new Set();
  pendingArrow = null;
  selectBox = null;
  document.querySelector("[data-add=out] span").textContent = g ? "Input / Output" : "Output";
  document.querySelector("[data-add=sub] span").textContent = g
    ? "Subroutine call"
    : "Subprogram call";
  $("#nsp span").textContent = g ? "New subroutine" : "New subprogram";
  $("main").style.setProperty("--aw", g ? "460px" : "320px");
  layoutAside();
  if (!g) {
    liveOutputs = {};
    mimicSetup();
  } else {
    editorSync();
    traceRender();
  }
  draw();
  showInspector();
  setStatus(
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
function editorSync() {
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
  $("#hlp").innerHTML = highlightPython(ta.value);
  if (isGcse && flow) flow.code = ta.value;
}
{
  const ta = $("#code");
  ta.addEventListener("input", () => {
    editorSync();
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
      editorSync();
    } else if (e.key == "Enter" && !e.shiftKey) {
      const s = ta.selectionStart,
        ls = ta.value.lastIndexOf("\n", s - 1) + 1,
        line = ta.value.slice(ls, s);
      const ind = /^\s*/.exec(line)[0] + (/:\s*(#.*)?$/.test(line) ? "    " : "");
      e.preventDefault();
      ta.setRangeText("\n" + ind, s, ta.selectionEnd, "end");
      editorSync();
    } else if (e.key == "Escape") ta.blur();
  });
}
$("#cform").addEventListener("submit", (e) => {
  e.preventDefault();
  const v = $("#cin").value;
  $("#cform").hidden = true;
  consoleAdd(v + "\n", "ci");
  if (gcseRun && gcseRun.wait) {
    gcseRun.wait = false;
    gcseRun.pend = v;
    gcsePump(gcseRun.single);
  }
});
$("#cclr").onclick = () => {
  $("#con").textContent = "";
};
$("#rc").onclick = () => gcseStart("code", false);
$("#sc").onclick = () => gcseStep("code");
function codeToCanvas(src, P) {
  const g = codeToCharts(P, src);
  placeCharts(g.charts);
  routeCache.k = "";
  selectedId = null;
  selectedIds = new Set();
  draw();
  showInspector();
  $("#cv").scrollLeft = 0;
  $("#cv").scrollTop = 0;
  return g;
}
$("#c2f").onclick = () => {
  const src = codeSrc();
  if (!src.trim()) {
    setStatus("Write some Python first.");
    return;
  }
  let P;
  try {
    P = parsePython(src);
  } catch (e) {
    gcseStop();
    $("#con").textContent = "";
    pyEnv = { mode: "code" };
    gcseError(e, "code");
    return;
  }

  gcseStop();
  const g = codeToCanvas(src, P);
  setStatus("Flowchart drawn from the code." + (g.notes.length ? " " + g.notes.join(" ") : ""));
};
$("#f2c").onclick = () => {
  const code = chartToPy(),
    ta = $("#code");
  ta.value = code;
  editorSync();
  highlightLine(0);
  setStatus("Code written from the flowchart.");
};
{
  const r0 = $("#run").onclick,
    s0 = $("#step").onclick,
    t0 = $("#stop").onclick;
  $("#run").onclick = () => (isGcse ? gcseStart("chart", false) : r0());
  $("#step").onclick = () => (isGcse ? gcseStep("chart") : s0());
  $("#stop").onclick = () => (isGcse ? gcseStop("Stopped.") : t0());
}
const GCSE_EXAMPLE = `def average(total, count):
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
function loadGcseExample() {
  const ta = $("#code");
  gcseStop();
  ta.value = GCSE_EXAMPLE;
  editorSync();
  codeToCanvas(GCSE_EXAMPLE, parsePython(GCSE_EXAMPLE));
  setStatus("Example loaded. Try Run code, or the top Run button for the flowchart.");
}
const GCSE_BLOCK_TYPES = new Set(["gT", "gP", "gIO", "gD", "gS", "gF"]);
const cleanGcseFlow = (c) => ({
  n: (Array.isArray(c && c.n) ? c.n : [])
    .filter((x) => x && GCSE_BLOCK_TYPES.has(x.t))
    .slice(0, 800)
    .map((x) => ({
      id: String(x.id).slice(0, 60),
      t: x.t,
      tx: String(x.tx ?? "").slice(0, 800),
      x: safeNumber(x.x, 30),
      y: safeNumber(x.y, 40),
      ...(x.e ? { e: 1 } : {}),
      ...(x.fl ? { fl: true } : {}),
      ...(+x.ln > 0 ? { ln: +x.ln } : {}),
    })),
  e: (Array.isArray(c && c.e) ? c.e : [])
    .filter((x) => x && ["next", "yes", "no"].includes(x.p))
    .slice(0, 2000)
    .map((x) => ({ f: String(x.f), p: x.p, t: String(x.t) })),
});
function loadGcseFlow(o) {
  const cs = {};
  if (o.cs && typeof o.cs == "object")
    for (const k in o.cs) {
      const nk = String(k).replace(/\W/g, "").slice(0, 30);
      if (nk) cs[nk] = cleanGcseFlow(o.cs[k]);
    }
  let act = String(o.act || "Main").replace(/\W/g, "") || "Main";
  if (act != "Main" && !cs.Main) act = "Main";
  delete cs[act];
  const mc = cleanGcseFlow(o);
  const g = { ...blankGcseFlow(), act, n: mc.n, e: mc.e, cs };
  const w0 = blockWidth;
  blockWidth = 180;
  mergeCharts(g);
  blockWidth = w0;
  if (isGcse) {
    flow = g;
    gcseFlow = g;
    gcseStop();
    routeCache.k = "";
    draw();
    showInspector();
  } else {
    gcseFlow = g;
    setMode(true);
  }
  $("#code").value = String(o.code || "").slice(0, 50000);
  editorSync();
  if (o.files && typeof o.files == "object") {
    FILES = {};
    for (const k in o.files) {
      const n = String(k).slice(0, 60);
      if (n) FILES[n] = String(o.files[k]).slice(0, 20000);
    }
    filesUI();
  }
}
