/* FlowByte: Copy image: turns the flowchart into a PNG on the clipboard. */

/* ---- export the flowchart as a PNG picture ---- */
async function makePng() {
  const sv = $("#svg"),
    bb = sv.getBBox();
  if (!bb.width) throw Error("empty");
  const P = 24,
    x = bb.x - P,
    y = bb.y - P,
    w = bb.width + 2 * P,
    h = bb.height + 2 * P,
    sc = 2,
    cl = sv.cloneNode(true),
    A = [...sv.querySelectorAll("*")],
    B = [...cl.querySelectorAll("*")];
  const props = [
    "fill",
    "fill-opacity",
    "stroke",
    "stroke-width",
    "stroke-dasharray",
    "stroke-linecap",
    "stroke-linejoin",
    "stroke-opacity",
    "opacity",
    "font-family",
    "font-size",
    "font-weight",
    "font-style",
    "letter-spacing",
    "text-anchor",
    "dominant-baseline",
    "display",
    "visibility",
    "paint-order",
  ];
  A.forEach((e, i) => {
    const c = B[i];
    if (!c) return;
    const cs = getComputedStyle(e);
    c.setAttribute("style", props.map((q) => q + ":" + cs.getPropertyValue(q)).join(";"));
  });
  cl.querySelectorAll("title,.pt").forEach((e) => e.remove());
  cl.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  cl.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
  cl.setAttribute("width", w * sc);
  cl.setAttribute("height", h * sc);
  cl.removeAttribute("style");
  const bg = getComputedStyle(document.body).getPropertyValue("--panel").trim() || "#fff",
    url = URL.createObjectURL(
      new Blob([new XMLSerializer().serializeToString(cl)], { type: "image/svg+xml" }),
    );
  const img = new Image();
  await new Promise((ok, no) => {
    img.onload = ok;
    img.onerror = no;
    img.src = url;
  });
  const cv = document.createElement("canvas");
  cv.width = w * sc;
  cv.height = h * sc;
  const g = cv.getContext("2d");
  g.fillStyle = bg;
  g.fillRect(0, 0, cv.width, cv.height);
  g.drawImage(img, 0, 0);
  URL.revokeObjectURL(url);
  const blob = await new Promise((r) => cv.toBlob(r, "image/png"));
  if (!blob) throw Error("no image");
  return blob;
}
async function exportPng() {
  halt();
  if (isGcse) gcseStop();
  const keep = [selectedId, selectedIds, pendingArrow];
  selectedId = null;
  selectedIds = new Set();
  pendingArrow = null;
  draw();
  if (!$("#svg").getBBox().width) {
    [selectedId, selectedIds, pendingArrow] = keep;
    draw();
    setStatus("There’s nothing to copy yet.");
    return;
  }
  const pr = makePng();
  let copied = false;
  try {
    if (navigator.clipboard && window.ClipboardItem) {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": pr })]);
      copied = true;
    }
  } catch (e) {}
  try {
    if (copied) setStatus("Picture copied. Paste it into your document (Ctrl+V).");
    else imgShow(await pr);
  } catch (e) {
    setStatus("The picture couldn’t be made.");
  } finally {
    [selectedId, selectedIds, pendingArrow] = keep;
    draw();
  }
}
$("#img").onclick = exportPng;
function imgShow(blob) {
  const d = $("#imgd"),
    u = URL.createObjectURL(blob);
  $("#imgi").src = u;
  d.showModal();
  setStatus("Right-click the picture and choose Copy image.");
  d.onclose = () => URL.revokeObjectURL(u);
}
$("#imgx").onclick = () => $("#imgd").close();
