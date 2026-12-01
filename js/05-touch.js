/* FlowByte: Touch support: one finger scrolls the canvas, two fingers pinch to zoom. */

/* touch: one finger on empty canvas scrolls, two fingers pinch to zoom */
let touchPan = null;
const touchPoints = new Map();
let pinch = null;
$("#cv").addEventListener(
  "pointerdown",
  (event) => {
    if (event.pointerType != "touch") return;
    touchPoints.set(event.pointerId, [event.clientX, event.clientY]);
    if (touchPoints.size == 2) {
      const [firstTouch, secondTouch] = [...touchPoints.values()];
      pinch = {
        d: Math.hypot(firstTouch[0] - secondTouch[0], firstTouch[1] - secondTouch[1]) || 1,
        z: zoom,
      };
      touchPan = null;
      blockDrag = null;
      selectBox = null;
    }
  },
  true,
);
addEventListener("pointermove", (event) => {
  if (event.pointerType != "touch") return;
  if (touchPoints.has(event.pointerId))
    touchPoints.set(event.pointerId, [event.clientX, event.clientY]);
  const canvas = $("#cv");
  if (pinch && touchPoints.size >= 2) {
    const [firstTouch, secondTouch] = [...touchPoints.values()],
      canvasRect = canvas.getBoundingClientRect();
    setZoom(
      (pinch.z * Math.hypot(firstTouch[0] - secondTouch[0], firstTouch[1] - secondTouch[1])) /
        pinch.d,
      (firstTouch[0] + secondTouch[0]) / 2 - canvasRect.left,
      (firstTouch[1] + secondTouch[1]) / 2 - canvasRect.top,
    );
    return;
  }
  if (touchPan && event.pointerId == touchPan.id) {
    canvas.scrollLeft = touchPan.l - (event.clientX - touchPan.x);
    canvas.scrollTop = touchPan.t - (event.clientY - touchPan.y);
  }
});
["pointerup", "pointercancel"].forEach((eventType) =>
  addEventListener(eventType, (event) => {
    if (event.pointerType != "touch") return;
    touchPoints.delete(event.pointerId);
    if (touchPoints.size < 2) pinch = null;
    if (touchPan && touchPan.id == event.pointerId) touchPan = null;
  }),
);
