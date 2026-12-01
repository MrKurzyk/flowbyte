/* FlowByte: Canvas zoom and undo / redo. */

/* ---- canvas zoom ---- */
function setZoom(z, cx, cy) {
  const cv = $("#cv"),
    old = zoom;
  z = Math.max(0.3, Math.min(2.5, Math.round(z * 100) / 100));
  if (z == old) return;
  const r = cv.getBoundingClientRect(),
    px = cx ?? r.width / 2,
    py = cy ?? r.height / 2,
    wx = (cv.scrollLeft + px) / old,
    wy = (cv.scrollTop + py) / old;
  zoom = z;
  draw();
  cv.style.backgroundSize = `${20 * zoom}px ${20 * zoom}px`;
  cv.scrollLeft = wx * zoom - px;
  cv.scrollTop = wy * zoom - py;
  $("#zr").textContent = Math.round(zoom * 100) + "%";
}
$("#zi").onclick = () => setZoom(zoom * 1.2);
$("#zo").onclick = () => setZoom(zoom / 1.2);
$("#zr").onclick = () => setZoom(1);
$("#zf").onclick = () => {
  const cv = $("#cv");
  if (!flow.n.length) return setZoom(1);
  const x0 = Math.min(...flow.n.map((n) => n.x)) - 20,
    y0 = Math.min(...flow.n.map((n) => n.y)) - 40,
    x1 = Math.max(...flow.n.map((n) => n.x + blockWidth)) + 20,
    y1 = Math.max(...flow.n.map((n) => n.y + blockHeight(n))) + 30;
  const z = Math.max(
    0.3,
    Math.min(1.5, Math.min(cv.clientWidth / (x1 - x0), cv.clientHeight / (y1 - y0))),
  );
  if (Math.abs(z - zoom) > 0.001) {
    zoom = Math.round(z * 100) / 100;
    draw();
    cv.style.backgroundSize = `${20 * zoom}px ${20 * zoom}px`;
    $("#zr").textContent = Math.round(zoom * 100) + "%";
  }
  cv.scrollLeft = x0 * zoom;
  cv.scrollTop = y0 * zoom;
};
$("#cv").addEventListener(
  "wheel",
  (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    const r = $("#cv").getBoundingClientRect();
    setZoom(zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1), e.clientX - r.left, e.clientY - r.top);
  },
  { passive: false },
);

/* ---- undo / redo ---- */
const HISTORY = { k: { u: [], r: [], cur: null }, g: { u: [], r: [], cur: null } };
let historyTimer = null;
let dirty = false;
addEventListener("beforeunload", (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = "";
  }
});
try {
  Object.keys(localStorage)
    .filter((k) => /^flow(byte|lab)-/.test(k))
    .forEach((k) => localStorage.removeItem(k));
} catch (e) {}

const currentHistory = () => HISTORY[isGcse ? "g" : "k"],
  snapKey = () =>
    JSON.stringify(
      isGcse
        ? { n: flow.n, e: flow.e, c: $("#code").value }
        : { n: flow.n, e: flow.e, v: flow.vars, mm: flow.mm },
    );
function histSched() {
  clearTimeout(historyTimer);
  historyTimer = setTimeout(histNow, 450);
}
function histNow() {
  if (!flow) return;
  if (blockDrag || selectBox || lampDragging || sensorDrag || dragInputIndex != null)
    return histSched();
  const H = currentHistory(),
    k = snapKey();
  if (k !== checkKey && !$("#chk").hidden) {
    checkKey = k;
    showCheck();
  }
  if (H.cur === null) {
    H.cur = k;
    histBtns();
    return;
  }
  if (k === H.cur) return;
  H.u.push(H.cur);
  if (H.u.length > 100) H.u.shift();
  H.r = [];
  H.cur = k;
  histBtns();
  dirty = true;
}
function histReset() {
  const H = currentHistory();
  H.u = [];
  H.r = [];
  H.cur = null;
  histNow();
}
function histBtns() {
  const H = currentHistory();
  $("#undo").disabled = !H.u.length;
  $("#redo").disabled = !H.r.length;
}
function histApply(k) {
  const o = JSON.parse(k);
  halt();
  gcseStop();
  flow.n = o.n;
  flow.e = o.e;
  if (isGcse) {
    $("#code").value = o.c;
    editorSync();
  } else {
    flow.vars = o.v;
    const ch = JSON.stringify(flow.mm) !== JSON.stringify(o.mm);
    flow.mm = o.mm;
    if (ch) mimicSetup();
    varsUI();
  }
  routeCache.k = "";
  selectedId = null;
  selectedIds = new Set();
  pendingArrow = null;
  draw();
  showInspector();
  clearTimeout(historyTimer);
  currentHistory().cur = snapKey();
  histBtns();
}
function undo() {
  clearTimeout(historyTimer);
  histNow();
  const H = currentHistory();
  if (!H.u.length) {
    setStatus("Nothing to undo.");
    return;
  }
  H.r.push(H.cur);
  H.cur = H.u.pop();
  histApply(H.cur);
  setStatus("Undone.");
}
function redo() {
  clearTimeout(historyTimer);
  histNow();
  const H = currentHistory();
  if (!H.r.length) {
    setStatus("Nothing to redo.");
    return;
  }
  H.u.push(H.cur);
  H.cur = H.r.pop();
  histApply(H.cur);
  setStatus("Redone.");
}
$("#undo").onclick = undo;
$("#redo").onclick = redo;
addEventListener("keydown", (e) => {
  if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || document.body.classList.contains("home"))
    return;
  const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k == "z") {
    e.preventDefault();
    e.shiftKey ? redo() : undo();
  } else if ((e.ctrlKey || e.metaKey) && k == "y") {
    e.preventDefault();
    redo();
  }
});
