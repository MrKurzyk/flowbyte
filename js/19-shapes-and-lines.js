/* FlowByte: Placing shapes from the toolbar, advanced shapes and line jumps where arrows cross. */

/* ---- placing shapes: click-to-place or drag from the toolbar ---- */
let placing = null;
/** The faint copy of a shape that follows the pointer while placing a new block. */
const ghost = document.createElement("div");
ghost.id = "ghost";
ghost.setAttribute("aria-hidden", "true");
document.body.append(ghost);
/** The original click handler of each shape button, so a click can still add a block. */
const SHAPE_BUTTON_HANDLERS = {};
/* Keyboard presses on a shape button still add the block straight away. */
document.querySelectorAll("[data-add]").forEach((button) => {
  SHAPE_BUTTON_HANDLERS[button.dataset.add] = button.onclick;
  button.onclick = (event) => {
    if (event && event.detail === 0) {
      const countBefore = flow.n.length;
      SHAPE_BUTTON_HANDLERS[button.dataset.add]();
      if (flow.n.length > countBefore) {
        settleBlocks([flow.n[flow.n.length - 1]]);
        draw();
        setStatus("Added. Drag it where you want it.");
      }
    }
  };
});
/** Builds the SVG for the "ghost" shape that follows the pointer while you place a new block. */
function ghostShapeSvg(kind) {
  const width = blockWidth,
    height = kind == "dec" ? 60 : BLOCK_HEIGHT,
    labelText = document.querySelector(`[data-add=${kind}] span`).textContent;
  let shape;
  if (kind == "term")
    shape = `<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="${height / 2}"/>`;
  else if (kind == "out")
    shape = `<polygon points="15,1 ${width - 1},1 ${width - 15},${height - 1} 1,${height - 1}"/>`;
  else if (kind == "dec")
    shape = `<polygon points="${width / 2},1 ${width - 1},${height / 2} ${width / 2},${height - 1} 1,${height / 2}"/>`;
  else if (kind == "sub")
    shape = `<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="2"/><path d="M12 1V${height - 1}M${width - 12} 1V${height - 1}"/>`;
  else shape = `<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="3"/>`;
  return `<svg width="${width * zoom}" height="${height * zoom}" viewBox="0 0 ${width} ${height}"><g fill="rgba(42,98,214,.18)" stroke="#2a62d6" stroke-width="2" stroke-dasharray="5 3">${shape}</g><text x="${width / 2}" y="${height / 2 + 4}" text-anchor="middle" style="font:600 12px system-ui,sans-serif;fill:#2a62d6">${escapeHtml(labelText)}</text></svg>`;
}
/** Moves the ghost shape to follow the pointer. */
function moveGhost(clientX, clientY) {
  ghost.style.left = clientX + "px";
  ghost.style.top = clientY + "px";
  /* Show when the new shape would land on top of a block (it will be moved to the nearest space). */
  let clash = false;
  if (placing && isOverCanvas(clientX, clientY)) {
    const rect = canvasSvg.getBoundingClientRect(),
      height = placing.k == "dec" ? 60 : BLOCK_HEIGHT;
    clash = blocksClash([
      {
        id: "ghost",
        t: "",
        x: Math.round(((clientX - rect.left) / zoom - blockWidth / 2) / 10) * 10,
        y: Math.round(((clientY - rect.top) / zoom - height / 2) / 10) * 10,
      },
    ]);
  }
  ghost.classList.toggle("clash", clash);
}
/** True if the point (x, y) on the screen is over the flowchart canvas. */
const isOverCanvas = (clientX, clientY) => {
  const rect = $("#cv").getBoundingClientRect();
  return (
    clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom
  );
};
/** Stops placing a shape and shows a message. */
function stopPlacing(message) {
  if (!placing) return;
  placing.btn.classList.remove("pri");
  placing = null;
  ghost.style.display = "none";
  document.body.classList.remove("placing");
  if (message !== undefined) setStatus(message);
}
/** Adds a new block of the given kind where the pointer was released on the canvas. */
function placeShapeAt(kind, clientX, clientY) {
  const rect = canvasSvg.getBoundingClientRect(),
    canvasX = (clientX - rect.left) / zoom,
    canvasY = (clientY - rect.top) / zoom,
    countBefore = flow.n.length;
  SHAPE_BUTTON_HANDLERS[kind]();
  if (flow.n.length <= countBefore) return false;
  const node = flow.n[flow.n.length - 1];
  node.x = Math.max(0, Math.round((canvasX - blockWidth / 2) / 10) * 10);
  node.y = Math.max(0, Math.round((canvasY - blockHeight(node) / 2) / 10) * 10);
  if (settleBlocks([node]))
    setStatus("Blocks can’t go on top of each other, so it was put in the nearest space.");
  routeCache.k = "";
  draw();
  showInspector();
  return true;
}
/* Pressing on a shape button starts placing that shape: drag it onto the canvas, or click then click the canvas. */
document.querySelectorAll("[data-add]").forEach((button) => {
  button.style.touchAction = "none";
  button.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    const kind = button.dataset.add;
    if (placing && placing.k == kind && !placing.down) {
      stopPlacing("");
      return;
    }
    stopPlacing();
    placing = {
      k: kind,
      btn: button,
      down: true,
      moved: false,
      sx: event.clientX,
      sy: event.clientY,
    };
    button.classList.add("pri");
    ghost.innerHTML = ghostShapeSvg(kind);
    ghost.style.display = "block";
    moveGhost(event.clientX, event.clientY);
    document.body.classList.add("placing");
  });
});
/* The ghost shape follows the pointer. */
addEventListener("pointermove", (event) => {
  if (!placing) return;
  moveGhost(event.clientX, event.clientY);
  if (placing.down && Math.hypot(event.clientX - placing.sx, event.clientY - placing.sy) > 6)
    placing.moved = true;
});
/* Releasing after a drag drops the shape where the pointer is; releasing after a click waits for a click on the canvas. */
addEventListener("pointerup", (event) => {
  if (!placing || !placing.down) return;
  placing.down = false;
  if (placing.moved) {
    const kind = placing.k;
    stopPlacing();
    if (isOverCanvas(event.clientX, event.clientY)) {
      if (
        placeShapeAt(kind, event.clientX, event.clientY) &&
        !/^(Make|Add) /.test($("#st").textContent)
      )
        setStatus("");
    } else setStatus("Drop it on the flowchart area to add it.");
  } else setStatus("Click on the flowchart where you want it. Press Esc to cancel.");
});
/* Clicking the canvas places a shape that was picked with a click. */
$("#cv").addEventListener(
  "pointerdown",
  (event) => {
    if (!placing || placing.down) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const kind = placing.k;
    stopPlacing("");
    placeShapeAt(kind, event.clientX, event.clientY);
  },
  { capture: true },
);
/* Esc cancels placing a shape. */
addEventListener("keydown", (event) => {
  if (event.key == "Escape" && placing) stopPlacing("Cancelled.");
});

/* ---- advanced shapes (KS3) ---- */
/** Opens or closes the Advanced shapes section (KS3). */
function setAdvancedOpen(open) {
  $("#adv").hidden = !open;
  layoutAside();
  $("#advt").setAttribute("aria-expanded", open);
}
/* Advanced button in the shapes bar. */
$("#advt").onclick = () => setAdvancedOpen($("#adv").hidden);
