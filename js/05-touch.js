/* FlowByte: Touch support: one finger scrolls the canvas, two fingers pinch to zoom. */

/** A one-finger scroll in progress, or null. */
let touchPan = null;
/** The fingers currently touching the canvas, by pointer id. */
const touchPoints = new Map();
/** The distance and zoom when a two-finger pinch started, or null. */
let pinchStart = null;
/* A finger goes down on the canvas: start scrolling, or pinching if it is the second finger. */
$("#cv").addEventListener(
  "pointerdown",
  (event) => {
    if (event.pointerType != "touch") return;
    touchPoints.set(event.pointerId, [event.clientX, event.clientY]);
    if (touchPoints.size == 2) {
      const [firstTouch, secondTouch] = [...touchPoints.values()];
      pinchStart = {
        d: Math.hypot(firstTouch[0] - secondTouch[0], firstTouch[1] - secondTouch[1]) || 1,
        z: zoom,
      };
      touchPan = null;
      finishBlockDrag();
      selectBox = null;
    }
  },
  true,
);
/* Fingers move: scroll the canvas, or zoom for a pinch. */
addEventListener("pointermove", (event) => {
  if (event.pointerType != "touch") return;
  if (touchPoints.has(event.pointerId))
    touchPoints.set(event.pointerId, [event.clientX, event.clientY]);
  const canvas = $("#cv");
  if (pinchStart && touchPoints.size >= 2) {
    const [firstTouch, secondTouch] = [...touchPoints.values()],
      canvasRect = canvas.getBoundingClientRect();
    setZoom(
      (pinchStart.z * Math.hypot(firstTouch[0] - secondTouch[0], firstTouch[1] - secondTouch[1])) /
        pinchStart.d,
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
/* A finger lifts: forget it. */
["pointerup", "pointercancel"].forEach((eventType) =>
  addEventListener(eventType, (event) => {
    if (event.pointerType != "touch") return;
    touchPoints.delete(event.pointerId);
    if (touchPoints.size < 2) pinchStart = null;
    if (touchPan && touchPan.id == event.pointerId) touchPan = null;
  }),
);
