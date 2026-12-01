/* FlowByte: Canvas zoom and undo / redo. */

/* ---- canvas zoom ---- */
/** Zooms the canvas to newZoom, keeping the point under (centreX, centreY) in the same place. */
function setZoom(newZoom, centreX, centreY) {
  const canvas = $("#cv"),
    oldZoom = zoom;
  newZoom = Math.max(0.3, Math.min(2.5, Math.round(newZoom * 100) / 100));
  if (newZoom == oldZoom) return;
  const rect = canvas.getBoundingClientRect(),
    pointX = centreX ?? rect.width / 2,
    pointY = centreY ?? rect.height / 2,
    worldX = (canvas.scrollLeft + pointX) / oldZoom,
    worldY = (canvas.scrollTop + pointY) / oldZoom;
  zoom = newZoom;
  draw();
  canvas.style.backgroundSize = `${20 * zoom}px ${20 * zoom}px`;
  canvas.scrollLeft = worldX * zoom - pointX;
  canvas.scrollTop = worldY * zoom - pointY;
  $("#zr").textContent = Math.round(zoom * 100) + "%";
}
$("#zi").onclick = () => setZoom(zoom * 1.2);
$("#zo").onclick = () => setZoom(zoom / 1.2);
$("#zr").onclick = () => setZoom(1);
$("#zf").onclick = () => {
  const canvas = $("#cv");
  if (!flow.n.length) return setZoom(1);
  const left = Math.min(...flow.n.map((node) => node.x)) - 20,
    top = Math.min(...flow.n.map((node) => node.y)) - 40,
    right = Math.max(...flow.n.map((node) => node.x + blockWidth)) + 20,
    bottom = Math.max(...flow.n.map((node) => node.y + blockHeight(node))) + 30;
  const fitZoom = Math.max(
    0.3,
    Math.min(
      1.5,
      Math.min(canvas.clientWidth / (right - left), canvas.clientHeight / (bottom - top)),
    ),
  );
  if (Math.abs(fitZoom - zoom) > 0.001) {
    zoom = Math.round(fitZoom * 100) / 100;
    draw();
    canvas.style.backgroundSize = `${20 * zoom}px ${20 * zoom}px`;
    $("#zr").textContent = Math.round(zoom * 100) + "%";
  }
  canvas.scrollLeft = left * zoom;
  canvas.scrollTop = top * zoom;
};
$("#cv").addEventListener(
  "wheel",
  (event) => {
    if (!(event.ctrlKey || event.metaKey)) return;
    event.preventDefault();
    const rect = $("#cv").getBoundingClientRect();
    setZoom(
      zoom * (event.deltaY < 0 ? 1.1 : 1 / 1.1),
      event.clientX - rect.left,
      event.clientY - rect.top,
    );
  },
  { passive: false },
);

/* ---- undo / redo ---- */
const HISTORY = { k: { u: [], r: [], cur: null }, g: { u: [], r: [], cur: null } };
let historyTimer = null;
let dirty = false;
addEventListener("beforeunload", (event) => {
  if (dirty) {
    event.preventDefault();
    event.returnValue = "";
  }
});
try {
  Object.keys(localStorage)
    .filter((key) => /^flow(byte|lab)-/.test(key))
    .forEach((key) => localStorage.removeItem(key));
} catch (error) {}

/** The undo history for the current mode (KS3 or GCSE). */
const currentHistory = () => HISTORY[isGcse ? "g" : "k"],
  /** A text snapshot of the current flowchart (and code in GCSE mode), used for undo. */
  snapshot = () =>
    JSON.stringify(
      isGcse
        ? { n: flow.n, e: flow.e, c: $("#code").value }
        : { n: flow.n, e: flow.e, v: flow.vars, mm: flow.mm },
    );
/** Saves an undo snapshot shortly after the last change, so a burst of edits counts as one step. */
function scheduleHistory() {
  clearTimeout(historyTimer);
  historyTimer = setTimeout(saveHistoryNow, 450);
}
/** Saves an undo snapshot now, if anything has changed since the last one. */
function saveHistoryNow() {
  if (!flow) return;
  if (blockDrag || selectBox || lampDragging || sensorDrag || dragInputIndex != null)
    return scheduleHistory();
  const history = currentHistory(),
    snap = snapshot();
  /* Once the student changes the flowchart, the mistake highlight no longer applies. */
  if (mistakeIds.size && logicKey() != mistakeKey) clearMistake();
  if (snap !== checkKey && !$("#chk").hidden) {
    checkKey = snap;
    showCheck();
  }
  if (history.cur === null) {
    history.cur = snap;
    updateUndoButtons();
    return;
  }
  if (snap === history.cur) return;
  history.u.push(history.cur);
  if (history.u.length > 100) history.u.shift();
  history.r = [];
  history.cur = snap;
  updateUndoButtons();
  dirty = true;
}
/** Clears the undo history, for example after loading a new flowchart. */
function resetHistory() {
  const history = currentHistory();
  history.u = [];
  history.r = [];
  history.cur = null;
  saveHistoryNow();
}
/** Enables or disables the Undo and Redo buttons. */
function updateUndoButtons() {
  const history = currentHistory();
  $("#undo").disabled = !history.u.length;
  $("#redo").disabled = !history.r.length;
}
/** Puts the flowchart back to a saved snapshot. */
function restoreSnapshot(snap) {
  const state = JSON.parse(snap);
  stopRun();
  gcseStop();
  flow.n = state.n;
  flow.e = state.e;
  if (isGcse) {
    $("#code").value = state.c;
    editorSync();
  } else {
    flow.vars = state.v;
    const mimicChanged = JSON.stringify(flow.mm) !== JSON.stringify(state.mm);
    flow.mm = state.mm;
    if (mimicChanged) setUpMimic();
    renderVariables();
  }
  routeCache.k = "";
  selectedId = null;
  selectedIds = new Set();
  pendingArrow = null;
  draw();
  showInspector();
  clearTimeout(historyTimer);
  currentHistory().cur = snapshot();
  updateUndoButtons();
}
/** Undoes the last change. */
function undo() {
  clearTimeout(historyTimer);
  saveHistoryNow();
  const history = currentHistory();
  if (!history.u.length) {
    setStatus("Nothing to undo.");
    return;
  }
  history.r.push(history.cur);
  history.cur = history.u.pop();
  restoreSnapshot(history.cur);
  setStatus("Undone.");
}
/** Redoes the last undone change. */
function redo() {
  clearTimeout(historyTimer);
  saveHistoryNow();
  const history = currentHistory();
  if (!history.r.length) {
    setStatus("Nothing to redo.");
    return;
  }
  history.u.push(history.cur);
  history.cur = history.r.pop();
  restoreSnapshot(history.cur);
  setStatus("Redone.");
}
$("#undo").onclick = undo;
$("#redo").onclick = redo;
addEventListener("keydown", (event) => {
  if (
    /INPUT|SELECT|TEXTAREA/.test(event.target.tagName) ||
    document.body.classList.contains("home")
  )
    return;
  const key = event.key.toLowerCase();
  if ((event.ctrlKey || event.metaKey) && key == "z") {
    event.preventDefault();
    event.shiftKey ? redo() : undo();
  } else if ((event.ctrlKey || event.metaKey) && key == "y") {
    event.preventDefault();
    redo();
  }
});
