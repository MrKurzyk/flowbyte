/* FlowByte: Placing shapes from the toolbar, advanced shapes and line jumps where arrows cross. */

/* ---- placing shapes: click-to-place or drag from the toolbar ---- */
let placing = null;
const ghost = document.createElement("div");
ghost.id = "ghost";
ghost.setAttribute("aria-hidden", "true");
document.body.append(ghost);
const addShapeHandlers = {};
document.querySelectorAll("[data-add]").forEach((b) => {
  addShapeHandlers[b.dataset.add] = b.onclick;
  b.onclick = (e) => {
    if (e && e.detail === 0) {
      const n0 = flow.n.length;
      addShapeHandlers[b.dataset.add]();
      if (flow.n.length > n0) setStatus("Added. Drag it where you want it.");
    }
  };
});
function ghostSvg(k) {
  const w = blockWidth,
    h = k == "dec" ? 60 : BLOCK_H,
    lbl = document.querySelector(`[data-add=${k}] span`).textContent;
  let sh;
  if (k == "term") sh = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h / 2}"/>`;
  else if (k == "out") sh = `<polygon points="15,1 ${w - 1},1 ${w - 15},${h - 1} 1,${h - 1}"/>`;
  else if (k == "dec")
    sh = `<polygon points="${w / 2},1 ${w - 1},${h / 2} ${w / 2},${h - 1} 1,${h / 2}"/>`;
  else if (k == "sub")
    sh = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="2"/><path d="M12 1V${h - 1}M${w - 12} 1V${h - 1}"/>`;
  else sh = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="3"/>`;
  return `<svg width="${w * zoom}" height="${h * zoom}" viewBox="0 0 ${w} ${h}"><g fill="rgba(42,98,214,.18)" stroke="#2a62d6" stroke-width="2" stroke-dasharray="5 3">${sh}</g><text x="${w / 2}" y="${h / 2 + 4}" text-anchor="middle" style="font:600 12px system-ui,sans-serif;fill:#2a62d6">${escapeHtml(lbl)}</text></svg>`;
}
function ghostAt(x, y) {
  ghost.style.left = x + "px";
  ghost.style.top = y + "px";
}
const overCanvas = (x, y) => {
  const r = $("#cv").getBoundingClientRect();
  return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
};
function stopPlacing(msg) {
  if (!placing) return;
  placing.btn.classList.remove("pri");
  placing = null;
  ghost.style.display = "none";
  document.body.classList.remove("placing");
  if (msg !== undefined) setStatus(msg);
}
function placeAt(k, cx, cy) {
  const r = canvasSvg.getBoundingClientRect(),
    px = (cx - r.left) / zoom,
    py = (cy - r.top) / zoom,
    n0 = flow.n.length;
  addShapeHandlers[k]();
  if (flow.n.length <= n0) return false;
  const n = flow.n[flow.n.length - 1];
  n.x = Math.max(0, Math.round((px - blockWidth / 2) / 10) * 10);
  n.y = Math.max(0, Math.round((py - blockHeight(n) / 2) / 10) * 10);
  routeCache.k = "";
  draw();
  showInspector();
  return true;
}
document.querySelectorAll("[data-add]").forEach((b) => {
  b.style.touchAction = "none";
  b.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const k = b.dataset.add;
    if (placing && placing.k == k && !placing.down) {
      stopPlacing("");
      return;
    }
    stopPlacing();
    placing = { k, btn: b, down: true, moved: false, sx: e.clientX, sy: e.clientY };
    b.classList.add("pri");
    ghost.innerHTML = ghostSvg(k);
    ghost.style.display = "block";
    ghostAt(e.clientX, e.clientY);
    document.body.classList.add("placing");
  });
});
addEventListener("pointermove", (e) => {
  if (!placing) return;
  ghostAt(e.clientX, e.clientY);
  if (placing.down && Math.hypot(e.clientX - placing.sx, e.clientY - placing.sy) > 6)
    placing.moved = true;
});
addEventListener("pointerup", (e) => {
  if (!placing || !placing.down) return;
  placing.down = false;
  if (placing.moved) {
    const k = placing.k;
    stopPlacing();
    if (overCanvas(e.clientX, e.clientY)) {
      if (placeAt(k, e.clientX, e.clientY) && !/^(Make|Add) /.test($("#st").textContent))
        setStatus("");
    } else setStatus("Drop it on the flowchart area to add it.");
  } else setStatus("Click on the flowchart where you want it. Press Esc to cancel.");
});
$("#cv").addEventListener(
  "pointerdown",
  (e) => {
    if (!placing || placing.down) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const k = placing.k;
    stopPlacing("");
    placeAt(k, e.clientX, e.clientY);
  },
  { capture: true },
);
addEventListener("keydown", (e) => {
  if (e.key == "Escape" && placing) stopPlacing("Cancelled.");
});

/* ---- advanced shapes (KS3) ---- */
function advOpen(o) {
  $("#adv").hidden = !o;
  $("#vbox").hidden = !o;
  layoutAside();
  $("#advt").setAttribute("aria-expanded", o);
}
$("#advt").onclick = () => advOpen($("#adv").hidden);

/* ---- line jumps where arrows cross ---- */
function lineJumps(RT) {
  const P = RT.map((d) =>
      d && d[0] == "M" && !d.includes("A")
        ? d
            .slice(1)
            .split("L")
            .map((q) => q.split(",").map(Number))
        : null,
    ),
    V = [],
    r = 6;
  P.forEach((pts, i) => {
    if (!pts) return;
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1],
        b = pts[k];
      if (a[0] == b[0] && a[1] != b[1])
        V.push({ i, x: a[0], y0: Math.min(a[1], b[1]), y1: Math.max(a[1], b[1]) });
    }
  });
  return P.map((pts, i) => {
    if (!pts) return RT[i] || "";
    let d = "M" + pts[0].join(",");
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1],
        b = pts[k];
      if (a[1] == b[1] && a[0] != b[0]) {
        const dir = b[0] > a[0] ? 1 : -1,
          y = a[1];
        const xs = V.filter(
          (v) =>
            v.i != i &&
            v.y0 < y - 1 &&
            v.y1 > y + 1 &&
            (v.x - a[0]) * dir > r + 2 &&
            (b[0] - v.x) * dir > r + 2,
        )
          .map((v) => v.x)
          .sort((p, q) => (p - q) * dir)
          .filter((x, j, arr) => j == 0 || Math.abs(x - arr[j - 1]) > 2 * r + 2);
        for (const x of xs)
          d += `L${x - r * dir},${y}A${r},${r} 0 0 ${dir > 0 ? 1 : 0} ${x + r * dir},${y}`;
      }
      d += "L" + b.join(",");
    }
    return d;
  });
}
