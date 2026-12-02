/* FlowByte: GCSE mode: switching modes, the code editor and its resize handle, loading and saving. */

/* ---- mode switching, editor, saving ---- */
/** A new, empty GCSE program: one Start block and no code. */
const blankGcseProgram = () => ({
  m: "blank",
  act: "Main",
  cs: {},
  vars: [],
  mm: mimicModel("blank"),
  n: [{ id: "s", t: "gT", tx: "Start", x: 30, y: 40 }],
  e: [],
  g: 1,
});
/** Switches between KS3 mode (gcse = false) and GCSE mode (gcse = true), keeping each mode's flowchart. */
function setMode(gcse) {
  if (gcse == isGcse) return;
  if (typeof closePractice == "function" && practiceIndex >= 0) closePractice();
  $("#chk").hidden = true;
  checkBadIds = new Set();
  stopRun();
  gcseStop();
  if (isGcse) gcseFlow = flow;
  else ks3Flow = flow;
  isGcse = gcse;
  document.body.classList.toggle("gcse", gcse);
  [
    ["#mk3", !gcse],
    ["#mgc", gcse],
  ].forEach(([selector, active]) => {
    $(selector).classList.toggle("on", active);
    $(selector).setAttribute("aria-pressed", active);
  });
  flow = gcse ? gcseFlow || (gcseFlow = blankGcseProgram()) : ks3Flow || buildExample("cross");
  blockWidth = gcse ? 180 : 140;
  colSpacing = gcse ? 220 : 180;
  routeCache.k = "";
  selectedId = null;
  selectedIds = new Set();
  pendingArrow = null;
  selectBox = null;
  document.querySelector("[data-add=out] span").textContent = gcse ? "Input / Output" : "Output";
  document.querySelector("[data-add=sub] span").textContent = gcse
    ? "Subroutine call"
    : "Subprogram call";
  $("#nsp span").textContent = gcse ? "New subroutine" : "New subprogram";
  $("main").style.setProperty("--aw", gcse ? "460px" : "320px");
  if (gcse && codeView == "both") setCodeView("both");
  layoutAside();
  if (!gcse) {
    liveOutputs = {};
    setUpMimic();
  } else {
    editorSync();
    traceRender();
  }
  draw();
  showInspector();
  setStatus(
    gcse
      ? "GCSE mode: write Python on the right or build a flowchart here, then convert either way."
      : "",
  );
}
/* The KS3 Mimics / GCSE Python switch, and the New subprogram button. */
$("#mk3").onclick = () => setMode(false);
$("#mgc").onclick = () => setMode(true);
$("#nsp").onclick = addSubprogram;
{
  const grip = $("#edgrip");
  let dragStart = null;
  /** Sets the height of the code window (and the ERL view) when the resize handle is dragged. */
  const setEditorHeight = (height) => {
    height = Math.round(Math.max(120, Math.min(innerHeight * 0.85, height)));
    const editor = $(".ed");
    editor.style.height = height + "px";
    editor.style.maxHeight = "none";
    editor.style.minHeight = "0";
    const erlView = $("#erlv");
    erlView.style.height = height + "px";
    erlView.style.maxHeight = "none";
    erlView.style.boxSizing = "border-box";
  };
  /** The current height of the code window or ERL view, whichever is showing. */
  const currentEditorHeight = () => {
    const erlView = $("#erlv");
    return erlView.offsetParent ? erlView.offsetHeight : $(".ed").offsetHeight;
  };
  grip.addEventListener("pointerdown", (event) => {
    dragStart = { y: event.clientY, h: currentEditorHeight() };
    grip.classList.add("on");
    grip.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  grip.addEventListener("pointermove", (event) => {
    if (dragStart) setEditorHeight(dragStart.h + event.clientY - dragStart.y);
  });
  /** Stops dragging the resize handle. */
  const endDrag = () => {
    dragStart = null;
    grip.classList.remove("on");
  };
  grip.addEventListener("pointerup", endDrag);
  grip.addEventListener("pointercancel", endDrag);
  grip.addEventListener("keydown", (event) => {
    if (event.key == "ArrowDown" || event.key == "ArrowUp") {
      setEditorHeight(currentEditorHeight() + (event.key == "ArrowDown" ? 20 : -20));
      event.preventDefault();
    }
  });
  grip.addEventListener("dblclick", () => {
    const editor = $(".ed");
    editor.style.height = editor.style.maxHeight = editor.style.minHeight = "";
    $("#erlv").style.height = $("#erlv").style.maxHeight = "";
  });
}
/** Updates the line numbers and syntax colours after the code changes. */
function editorSync() {
  scheduleHistory();
  if (typeof updateErl == "function")
    try {
      updateErl();
    } catch {}
  const textarea = $("#code"),
    codeLines = textarea.value.split("\n"),
    lineCount = Math.max(1, codeLines.length);
  $("#gut2").textContent = Array.from({ length: lineCount }, (unused, index) => index + 1).join(
    "\n",
  );
  textarea.style.height = lineCount * 20 + 16 + "px";
  textarea.style.width =
    Math.max(0, Math.max(...codeLines.map((line) => line.length)) * 7.9 + 24) + "px";
  textarea.style.minWidth = "100%";
  $("#hlp").innerHTML = highlightPython(textarea.value);
  if (isGcse && flow) flow.code = textarea.value;
}
{
  const codeBox = $("#code");
  codeBox.addEventListener("input", () => {
    editorSync();
    $("#hl").hidden = true;
  });
  codeBox.addEventListener("keydown", (event) => {
    if (event.key == "Tab" && !event.ctrlKey && !event.altKey && !event.metaKey) {
      event.preventDefault();
      const start = codeBox.selectionStart,
        end = codeBox.selectionEnd;
      if (event.shiftKey) {
        const lineStart = codeBox.value.lastIndexOf("\n", start - 1) + 1;
        const spaces = /^ {1,4}/.exec(codeBox.value.slice(lineStart));
        if (spaces) codeBox.setRangeText("", lineStart, lineStart + spaces[0].length, "end");
      } else codeBox.setRangeText("    ", start, end, "end");
      editorSync();
    } else if (event.key == "Enter" && !event.shiftKey) {
      const caret = codeBox.selectionStart,
        caretLineStart = codeBox.value.lastIndexOf("\n", caret - 1) + 1,
        lineBefore = codeBox.value.slice(caretLineStart, caret);
      const indent = /^\s*/.exec(lineBefore)[0] + (/:\s*(#.*)?$/.test(lineBefore) ? "    " : "");
      event.preventDefault();
      codeBox.setRangeText("\n" + indent, caret, codeBox.selectionEnd, "end");
      editorSync();
    } else if (event.key == "Escape") codeBox.blur();
  });
}
/* Pressing Enter in the console sends the typed input to the program. */
$("#cform").addEventListener("submit", (event) => {
  event.preventDefault();
  const answer = $("#cin").value;
  $("#cform").hidden = true;
  consoleAdd(answer + "\n", "ci");
  if (gcseRun && gcseRun.wait) {
    gcseRun.wait = false;
    gcseRun.pend = answer;
    gcsePump(gcseRun.single);
  }
});
/* Clear console button. */
$("#cclr").onclick = () => {
  $("#con").textContent = "";
};
/* Run code and Step code buttons. */
$("#rc").onclick = () => gcseStart("code", false);
$("#sc").onclick = () => gcseStep("code");
/** Draws the flowchart for some parsed Python code on the canvas. */
function codeToCanvas(src, parsed) {
  const result = codeToCharts(parsed, src);
  placeCharts(result.charts);
  routeCache.k = "";
  selectedId = null;
  selectedIds = new Set();
  draw();
  showInspector();
  $("#cv").scrollLeft = 0;
  $("#cv").scrollTop = 0;
  return result;
}
/* Code → Flowchart button: rebuilds the flowchart from the Python. */
$("#c2f").onclick = () => {
  const code = codeText();
  if (!code.trim()) {
    setStatus("Write some Python first.");
    return;
  }
  let parsed;
  try {
    parsed = parsePython(code);
  } catch (error) {
    gcseStop();
    $("#con").textContent = "";
    pyEnv = { mode: "code" };
    gcseError(error, "code");
    return;
  }

  gcseStop();
  const result = codeToCanvas(code, parsed);
  setStatus(
    "Flowchart drawn from the code." + (result.notes.length ? " " + result.notes.join(" ") : ""),
  );
};
/* Flowchart → Code button: writes the Python for the flowchart. */
$("#f2c").onclick = () => {
  const code = chartToPy(),
    textarea = $("#code");
  textarea.value = code;
  editorSync();
  highlightLine(0);
  setStatus("Code written from the flowchart.");
};
{
  const ks3Run = $("#run").onclick,
    ks3Step = $("#step").onclick,
    ks3Stop = $("#stop").onclick;
  $("#run").onclick = () => (isGcse ? gcseStart("chart", false) : ks3Run());
  $("#step").onclick = () => (isGcse ? gcseStep("chart") : ks3Step());
  $("#stop").onclick = () => (isGcse ? gcseStop("Stopped.") : ks3Stop());
}
/** The example GCSE program (Load example in the test build). */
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
/** Loads the GCSE example program. */
function loadGcseExample() {
  const textarea = $("#code");
  gcseStop();
  textarea.value = GCSE_EXAMPLE;
  editorSync();
  codeToCanvas(GCSE_EXAMPLE, parsePython(GCSE_EXAMPLE));
  setStatus("Example loaded. Try Run code, or the top Run button for the flowchart.");
}
/** The block types allowed in a GCSE flowchart. */
const GCSE_BLOCK_TYPES = new Set(["gT", "gP", "gIO", "gD", "gS", "gF"]);
/** Checks a GCSE flowchart from a save link and keeps only valid blocks and arrows. */
function cleanGcseFlow(saved) {
  const seen = new Set(),
    blocks = (Array.isArray(saved && saved.n) ? saved.n : [])
      .filter((node) => node && GCSE_BLOCK_TYPES.has(node.t))
      .slice(0, 800)
      .map((node, index) => {
        let id = safeId(node.id) || "b" + index;
        while (seen.has(id)) id += "_";
        seen.add(id);
        return { ...node, id };
      });
  return {
    n: blocks.map((node) => ({
      id: node.id,
      t: node.t,
      tx: String(node.tx ?? "").slice(0, 800),
      x: safeNumber(node.x, 30),
      y: safeNumber(node.y, 40),
      ...(node.e ? { e: 1 } : {}),
      ...(node.fl ? { fl: true } : {}),
      ...(+node.ln > 0 ? { ln: +node.ln } : {}),
    })),
    e: cleanEdges(saved && saved.e, blocks),
  };
}
/** Loads a GCSE program from a save link: the code, every chart and the files. */
function loadGcseFlow(saved) {
  const charts = {};
  if (saved.cs && typeof saved.cs == "object")
    for (const chartName in saved.cs) {
      const cleanName = String(chartName).replace(/\W/g, "").slice(0, 30);
      if (cleanName) charts[cleanName] = cleanGcseFlow(saved.cs[chartName]);
    }
  let activeChart = String(saved.act || "Main").replace(/\W/g, "") || "Main";
  if (activeChart != "Main" && !charts.Main) activeChart = "Main";
  delete charts[activeChart];
  const mainChart = cleanGcseFlow(saved);
  const program = {
    ...blankGcseProgram(),
    act: activeChart,
    n: mainChart.n,
    e: mainChart.e,
    cs: charts,
  };
  const oldWidth = blockWidth;
  blockWidth = 180;
  mergeCharts(program);
  blockWidth = oldWidth;
  if (isGcse) {
    flow = program;
    gcseFlow = program;
    gcseStop();
    routeCache.k = "";
    draw();
    showInspector();
  } else {
    gcseFlow = program;
    setMode(true);
  }
  $("#code").value = String(saved.code || "").slice(0, 50000);
  editorSync();
  if (saved.files && typeof saved.files == "object") {
    FILES = {};
    for (const fileName in saved.files) {
      const cleanFileName = String(fileName).slice(0, 60);
      if (cleanFileName) FILES[cleanFileName] = String(saved.files[fileName]).slice(0, 20000);
    }
    renderFilesBox();
  }
}
