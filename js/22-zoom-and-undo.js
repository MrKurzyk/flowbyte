/* FlowByte: Canvas zoom and undo / redo. */

/* ---- canvas zoom ---- */
function setZoom(z, cx, cy) {
  const cv = $("#cv"),
    old = Z;
  z = Math.max(0.3, Math.min(2.5, Math.round(z * 100) / 100));
  if (z == old) return;
  const r = cv.getBoundingClientRect(),
    px = cx ?? r.width / 2,
    py = cy ?? r.height / 2,
    wx = (cv.scrollLeft + px) / old,
    wy = (cv.scrollTop + py) / old;
  Z = z;
  draw();
  cv.style.backgroundSize = `${20 * Z}px ${20 * Z}px`;
  cv.scrollLeft = wx * Z - px;
  cv.scrollTop = wy * Z - py;
  $("#zr").textContent = Math.round(Z * 100) + "%";
}
$("#zi").onclick = () => setZoom(Z * 1.2);
$("#zo").onclick = () => setZoom(Z / 1.2);
$("#zr").onclick = () => setZoom(1);
$("#zf").onclick = () => {
  const cv = $("#cv");
  if (!S.n.length) return setZoom(1);
  const x0 = Math.min(...S.n.map((n) => n.x)) - 20,
    y0 = Math.min(...S.n.map((n) => n.y)) - 40,
    x1 = Math.max(...S.n.map((n) => n.x + W)) + 20,
    y1 = Math.max(...S.n.map((n) => n.y + hh(n))) + 30;
  const z = Math.max(
    0.3,
    Math.min(1.5, Math.min(cv.clientWidth / (x1 - x0), cv.clientHeight / (y1 - y0))),
  );
  if (Math.abs(z - Z) > 0.001) {
    Z = Math.round(z * 100) / 100;
    draw();
    cv.style.backgroundSize = `${20 * Z}px ${20 * Z}px`;
    $("#zr").textContent = Math.round(Z * 100) + "%";
  }
  cv.scrollLeft = x0 * Z;
  cv.scrollTop = y0 * Z;
};
$("#cv").addEventListener(
  "wheel",
  (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    const r = $("#cv").getBoundingClientRect();
    setZoom(Z * (e.deltaY < 0 ? 1.1 : 1 / 1.1), e.clientX - r.left, e.clientY - r.top);
  },
  { passive: false },
);

/* ---- undo / redo ---- */
const HIST = { k: { u: [], r: [], cur: null }, g: { u: [], r: [], cur: null } };
let histT = null;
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

const histH = () => HIST[GC ? "g" : "k"],
  snapKey = () =>
    JSON.stringify(
      GC ? { n: S.n, e: S.e, c: $("#code").value } : { n: S.n, e: S.e, v: S.vars, mm: S.mm },
    );
function histSched() {
  clearTimeout(histT);
  histT = setTimeout(histNow, 450);
}
function histNow() {
  if (!S) return;
  if (drag || box || ld || sdrag || di != null) return histSched();
  const H = histH(),
    k = snapKey();
  if (k !== chkK && !$("#chk").hidden) {
    chkK = k;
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
  const H = histH();
  H.u = [];
  H.r = [];
  H.cur = null;
  histNow();
}
function histBtns() {
  const H = histH();
  $("#undo").disabled = !H.u.length;
  $("#redo").disabled = !H.r.length;
}
function histApply(k) {
  const o = JSON.parse(k);
  halt();
  gStop();
  S.n = o.n;
  S.e = o.e;
  if (GC) {
    $("#code").value = o.c;
    edSync();
  } else {
    S.vars = o.v;
    const ch = JSON.stringify(S.mm) !== JSON.stringify(o.mm);
    S.mm = o.mm;
    if (ch) mimicSetup();
    varsUI();
  }
  rc.k = "";
  sel = null;
  ms = new Set();
  pend = null;
  draw();
  insp();
  clearTimeout(histT);
  histH().cur = snapKey();
  histBtns();
}
function undo() {
  clearTimeout(histT);
  histNow();
  const H = histH();
  if (!H.u.length) {
    st("Nothing to undo.");
    return;
  }
  H.r.push(H.cur);
  H.cur = H.u.pop();
  histApply(H.cur);
  st("Undone.");
}
function redo() {
  clearTimeout(histT);
  histNow();
  const H = histH();
  if (!H.r.length) {
    st("Nothing to redo.");
    return;
  }
  H.u.push(H.cur);
  H.cur = H.r.pop();
  histApply(H.cur);
  st("Redone.");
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
