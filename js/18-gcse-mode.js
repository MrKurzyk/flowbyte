/* FlowByte: GCSE mode: switching modes, the code editor and its resize handle, loading and saving. */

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
