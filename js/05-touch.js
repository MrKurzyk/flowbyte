/* FlowByte: Touch support: one finger scrolls the canvas, two fingers pinch to zoom. */

/* touch: one finger on empty canvas scrolls, two fingers pinch to zoom */
let tpan = null;
const tps = new Map();
let pinch = null;
$("#cv").addEventListener(
  "pointerdown",
  (e) => {
    if (e.pointerType != "touch") return;
    tps.set(e.pointerId, [e.clientX, e.clientY]);
    if (tps.size == 2) {
      const [a, b] = [...tps.values()];
      pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z: Z };
      tpan = null;
      drag = null;
      box = null;
    }
  },
  true,
);
addEventListener("pointermove", (e) => {
  if (e.pointerType != "touch") return;
  if (tps.has(e.pointerId)) tps.set(e.pointerId, [e.clientX, e.clientY]);
  const cv = $("#cv");
  if (pinch && tps.size >= 2) {
    const [a, b] = [...tps.values()],
      r = cv.getBoundingClientRect();
    setZoom(
      (pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1])) / pinch.d,
      (a[0] + b[0]) / 2 - r.left,
      (a[1] + b[1]) / 2 - r.top,
    );
    return;
  }
  if (tpan && e.pointerId == tpan.id) {
    cv.scrollLeft = tpan.l - (e.clientX - tpan.x);
    cv.scrollTop = tpan.t - (e.clientY - tpan.y);
  }
});
["pointerup", "pointercancel"].forEach((t) =>
  addEventListener(t, (e) => {
    if (e.pointerType != "touch") return;
    tps.delete(e.pointerId);
    if (tps.size < 2) pinch = null;
    if (tpan && tpan.id == e.pointerId) tpan = null;
  }),
);
