/* FlowByte: Touch support: one finger scrolls the canvas, two fingers pinch to zoom. */

/* touch: one finger on empty canvas scrolls, two fingers pinch to zoom */
let touchPan = null;
const touchPoints = new Map();
let pinch = null;
$("#cv").addEventListener(
  "pointerdown",
  (e) => {
    if (e.pointerType != "touch") return;
    touchPoints.set(e.pointerId, [e.clientX, e.clientY]);
    if (touchPoints.size == 2) {
      const [a, b] = [...touchPoints.values()];
      pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z: zoom };
      touchPan = null;
      blockDrag = null;
      selectBox = null;
    }
  },
  true,
);
addEventListener("pointermove", (e) => {
  if (e.pointerType != "touch") return;
  if (touchPoints.has(e.pointerId)) touchPoints.set(e.pointerId, [e.clientX, e.clientY]);
  const cv = $("#cv");
  if (pinch && touchPoints.size >= 2) {
    const [a, b] = [...touchPoints.values()],
      r = cv.getBoundingClientRect();
    setZoom(
      (pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1])) / pinch.d,
      (a[0] + b[0]) / 2 - r.left,
      (a[1] + b[1]) / 2 - r.top,
    );
    return;
  }
  if (touchPan && e.pointerId == touchPan.id) {
    cv.scrollLeft = touchPan.l - (e.clientX - touchPan.x);
    cv.scrollTop = touchPan.t - (e.clientY - touchPan.y);
  }
});
["pointerup", "pointercancel"].forEach((t) =>
  addEventListener(t, (e) => {
    if (e.pointerType != "touch") return;
    touchPoints.delete(e.pointerId);
    if (touchPoints.size < 2) pinch = null;
    if (touchPan && touchPan.id == e.pointerId) touchPan = null;
  }),
);
